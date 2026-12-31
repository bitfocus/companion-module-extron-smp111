import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UpgradeScripts } from '../src/upgrades.js'

const value = (v) => ({ isExpression: false, value: v })

test('settings from version 1 keep working', () => {
	const result = UpgradeScripts[0](
		{ currentConfig: {} },
		{
			config: { host: '10.0.0.1', password: 'pw' },
			secrets: {},
			actions: [{ actionId: 'recall_ps_input', options: { ps_type: value('2'), preset: value('12') } }],
			feedbacks: [{ feedbackId: 'record_bg', options: { fg: value(1), bg: value(2), record: value(1) } }],
		},
	)
	assert.deepEqual(result, {
		updatedConfig: { host: '10.0.0.1' },
		updatedSecrets: { password: 'pw' },
		updatedActions: [{ actionId: 'recall_ps_input', options: { preset: value(12) } }],
		updatedFeedbacks: [{ feedbackId: 'record_bg', options: { record: value('1') }, style: { color: 1, bgcolor: 2 } }],
	})
})
