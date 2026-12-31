import { DEFAULT_STYLE } from './feedbacks.js'

const NUMBER_OPTIONS = ['preset', 'duration']
const UNUSED_OPTIONS = ['ps_type', 'extend_rec', 'mark_rec']
const FEEDBACK_OPTIONS = { record_bg: 'record', rtmp_push_bg: 'rtmp_push' }

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: the password moved to the secrets store, numbers were text, and the feedbacks had their colours as options
	(_context, { config, secrets, actions, feedbacks }) => {
		const result = { updatedConfig: null, updatedSecrets: null, updatedActions: [], updatedFeedbacks: [] }
		if (config?.password !== undefined) {
			result.updatedSecrets = { ...secrets, password: secrets?.password || config.password }
			delete config.password
			result.updatedConfig = config
		}
		for (const action of actions) {
			for (const id of UNUSED_OPTIONS) delete action.options[id]
			for (const id of NUMBER_OPTIONS) {
				const option = action.options[id]
				if (typeof option?.value === 'string' && option.value && !option.isExpression)
					option.value = Number(option.value)
			}
			result.updatedActions.push(action)
		}
		for (const feedback of feedbacks) {
			const id = FEEDBACK_OPTIONS[feedback.feedbackId]
			if (!id) continue
			const { fg, bg, [id]: state } = feedback.options
			feedback.style = {
				...feedback.style,
				color: fg?.value ?? DEFAULT_STYLE.color,
				bgcolor: bg?.value ?? DEFAULT_STYLE.bgcolor,
			}
			feedback.options = { [id]: { isExpression: false, value: `${state?.value ?? 1}` } }
			result.updatedFeedbacks.push(feedback)
		}
		return result
	},
]
