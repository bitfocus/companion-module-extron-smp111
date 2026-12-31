import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { getConfigFields } from './config.js'
import { getFeedbacks } from './feedbacks.js'
import { Recorder } from './recorder.js'
import { UpgradeScripts } from './upgrades.js'

export { UpgradeScripts }

const RECORD_NAMES = { 0: 'Stopped', 1: 'Recording', 2: 'Paused' }

export default class SMP111Instance extends InstanceBase {
	/** @type {Recorder | undefined} */
	device

	async init(config, _isFirstInit, secrets) {
		this.setActionDefinitions(getActions(this))
		this.setFeedbackDefinitions(getFeedbacks(this))
		this.setVariableDefinitions({
			recordStatus: { name: 'Recording state' },
			timeRemain: { name: 'Recording time remaining (hh:mm)' },
		})
		await this.configUpdated(config, secrets)
	}

	async configUpdated(config, secrets) {
		await this.destroy()
		this.device = new Recorder(
			{ host: config.host, password: secrets?.password },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
				onChange: () => this.#showState(),
			},
		)
		this.#showState()
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}

	#showState() {
		this.setVariableValues({
			recordStatus: RECORD_NAMES[this.device?.recording] ?? 'Updating',
			timeRemain: this.device?.timeRemaining ?? '00:00',
		})
		this.checkFeedbacks('record_bg', 'rtmp_push_bg')
	}
}
