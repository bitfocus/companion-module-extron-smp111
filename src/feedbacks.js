import { combineRgb } from '@companion-module/base'
import { OFF_ON, RECORD_STATES } from './choices.js'

export const DEFAULT_STYLE = { color: combineRgb(255, 255, 255), bgcolor: combineRgb(0, 255, 0) }

export function getFeedbacks(instance) {
	return {
		record_bg: {
			type: 'boolean',
			name: 'Record state',
			defaultStyle: DEFAULT_STYLE,
			options: [{ type: 'dropdown', id: 'record', label: 'State', default: '1', choices: RECORD_STATES }],
			callback: ({ options }) => instance.device?.recording === options.record,
		},
		rtmp_push_bg: {
			type: 'boolean',
			name: 'RTMP Push Stream state',
			defaultStyle: DEFAULT_STYLE,
			options: [{ type: 'dropdown', id: 'rtmp_push', label: 'State', default: '1', choices: OFF_ON }],
			callback: ({ options }) => instance.device?.streaming === options.rtmp_push,
		},
	}
}
