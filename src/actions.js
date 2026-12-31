import { CHANNELS, OFF_ON, RECORD_STATES } from './choices.js'

const PRESET = { type: 'number', id: 'preset', label: 'Preset', default: 1, min: 1, max: 128 }

export function getActions(instance) {
	return {
		recall_ps_input: {
			name: 'Recall a saved input preset',
			options: [PRESET],
			callback: ({ options }) => instance.device?.recallInputPreset(options.preset),
		},
		recall_ps_stream: {
			name: 'Recall a saved stream preset',
			options: [PRESET],
			callback: ({ options }) => instance.device?.recallStreamPreset(options.preset),
		},
		recall_ps_encoder: {
			name: 'Recall a saved encoder preset',
			options: [{ type: 'dropdown', id: 'channel', label: 'Output channel', default: '1', choices: CHANNELS }, PRESET],
			callback: ({ options }) => instance.device?.recallEncoderPreset(options.channel, options.preset),
		},
		record: {
			name: 'Stop/Record/Pause',
			options: [{ type: 'dropdown', id: 'record_action', label: 'Action', default: '0', choices: RECORD_STATES }],
			callback: ({ options }) => instance.device?.record(options.record_action),
		},
		extend_rec: {
			name: 'Extend a scheduled recording',
			options: [{ type: 'number', id: 'duration', label: 'Minutes', default: 5, min: 0, max: 60 }],
			callback: ({ options }) => instance.device?.extendRecording(options.duration),
		},
		mark_rec: {
			name: 'Mark recording',
			options: [],
			callback: () => instance.device?.markRecording(),
		},
		rtmp_stream: {
			name: 'RTMP Push Stream On/Off',
			options: [{ type: 'dropdown', id: 'stream_action', label: 'Action', default: '0', choices: OFF_ON }],
			callback: ({ options }) => instance.device?.pushStream(options.stream_action),
		},
	}
}
