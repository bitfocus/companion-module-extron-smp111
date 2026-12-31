import { InstanceStatus, TelnetHelper } from '@companion-module/base'

const POLL_INTERVAL = 5000
const LOGIN_TIMEOUT = 5000

const GET_MODEL = '2I\n'
const VERBOSE_ON = '\x1b3CV\r'
const POLL = [GET_MODEL, '\x1bYRCDR\n', '\x1bE1RTMP\n', '36I\n']

const WONT = 252
const DONT = 254

/** Uses Extron's Simple Instruction Set (SIS) */
export class Recorder {
	/** @type {'0' | '1' | '2' | undefined} stopped, recording or paused */
	recording
	/** @type {'0' | '1' | undefined} */
	streaming
	/** @type {string | undefined} hh:mm */
	timeRemaining

	#telnet
	#events
	#password
	#tail = ''
	#loggedIn = false
	#passwordSent = false
	#answered = true
	#poll
	#loginTimer

	/**
	 * @param {{ host: string, password?: string }} options
	 * @param {{ onStatus: Function, onLog: Function, onChange: Function }} events
	 */
	constructor({ host, password }, events) {
		this.#events = events
		this.#password = password
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the SMP 111')
			return
		}
		events.onStatus(InstanceStatus.Connecting)
		this.#telnet = new TelnetHelper(host, 23)
		this.#telnet.on('status_change', (status, message) => {
			// The SMP 111 may still ask for a password after connecting
			if (status !== InstanceStatus.Ok) events.onStatus(status, message)
		})
		this.#telnet.on('error', (err) => {
			this.#stop()
			events.onStatus(InstanceStatus.ConnectionFailure, err.message)
		})
		this.#telnet.on('end', () => this.#stop())
		this.#telnet.on('connect', () => {
			this.#stop()
			this.#tail = ''
			this.#passwordSent = false
			events.onStatus(InstanceStatus.Connecting, 'Logging in')
		})
		this.#telnet.on('data', (data) => this.#receive(data.toString()))
		this.#telnet.on('iac', (command, option) => {
			if (command === 'DO') this.#write(Buffer.from([255, WONT, option]))
			if (command === 'WILL') this.#write(Buffer.from([255, DONT, option]))
		})
	}

	destroy() {
		this.#stop()
		this.#telnet?.destroy()
	}

	recallInputPreset(preset) {
		this.#send(`2*${preset}.`)
	}

	recallStreamPreset(preset) {
		this.#send(`3*1*${preset}.`)
	}

	recallEncoderPreset(channel, preset) {
		this.#send(`4*${channel}*${preset}.`)
	}

	/** @param {'0' | '1' | '2'} state stop, record or pause */
	record(state) {
		this.#send(`\x1bY${state}RCDR`)
	}

	extendRecording(minutes) {
		this.#send(`\x1bE${minutes}RCDR`)
	}

	markRecording() {
		this.#send('\x1bBRCDR')
	}

	/** @param {'0' | '1'} on */
	pushStream(on) {
		this.#send(`\x1bE1*${on}RTMP`)
	}

	#send(command) {
		if (!this.#telnet?.isConnected || !this.#loggedIn) {
			this.#events.onLog(
				'warn',
				`Not ${this.#telnet?.isConnected ? 'logged in' : 'connected'}, so the command was not sent`,
			)
			return
		}
		this.#write(`${command}\n`)
	}

	#receive(text) {
		this.#answered = true
		if (this.#loggedIn) this.#events.onStatus(InstanceStatus.Ok)
		const lines = (this.#tail + text).split(/[\r\n]+/)
		this.#tail = lines.pop()
		for (const line of lines) this.#handle(line.trim())
		// The prompt doesn't end with a new line
		if (/Password:/.test(this.#tail)) {
			this.#tail = ''
			this.#handle('Password:')
		}
	}

	#handle(line) {
		if (!line) return
		this.#events.onLog('debug', `Received: ${line}`)
		if (!this.#loggedIn) {
			if (/Password:/.test(line)) this.#logIn()
			else if (/Extron Electronics/.test(line)) this.#write(GET_MODEL)
			else if (/Login|Streaming/.test(line)) this.#start()
			return
		}
		const [, recording] = /RcdrY(\d)/.exec(line) ?? []
		const [, streaming] = /RtmpE1\*(\d)/.exec(line) ?? []
		if (recording) this.recording = recording
		else if (streaming) this.streaming = streaming
		// For example Inf36*internal*12:34:56
		else if (line.startsWith('Inf36*'))
			this.timeRemaining = line
				.split('*')
				.pop()
				.replace(/^(\d+:\d+):\d+$/, '$1')
		else {
			if (/^E\d\d$/.test(line)) this.#events.onLog('warn', `The SMP 111 refused a command (${line})`)
			return
		}
		this.#events.onChange()
	}

	#logIn() {
		if (!this.#password) {
			this.#events.onStatus(InstanceStatus.AuthenticationFailure, 'The SMP 111 asks for a password')
			return
		}
		// The empty line sent first can bring up another prompt, so a repeated prompt doesn't mean the password is wrong
		if (this.#passwordSent) return
		this.#passwordSent = true
		this.#write(`\r${this.#password}\r`)
		this.#loginTimer = setTimeout(
			() => this.#events.onStatus(InstanceStatus.AuthenticationFailure, 'The SMP 111 did not accept the password'),
			LOGIN_TIMEOUT,
		)
	}

	#start() {
		this.#stop()
		this.#loggedIn = true
		this.#answered = true
		this.#events.onStatus(InstanceStatus.Ok)
		this.#write(VERBOSE_ON)
		for (const query of POLL) this.#write(query)
		this.#poll = setInterval(() => {
			if (!this.#answered) this.#events.onStatus(InstanceStatus.ConnectionFailure, 'The SMP 111 does not answer')
			this.#answered = false
			for (const query of POLL) this.#write(query)
		}, POLL_INTERVAL)
	}

	#write(data) {
		if (!this.#telnet.isConnected) return
		this.#telnet.sendAsync(data).catch((err) => this.#events.onLog('warn', `Command failed: ${err.message}`))
	}

	#stop() {
		this.#loggedIn = false
		clearInterval(this.#poll)
		clearTimeout(this.#loginTimer)
	}
}
