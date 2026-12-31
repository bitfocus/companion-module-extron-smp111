export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of the SMP 111',
			width: 6,
			default: '192.168.254.254',
			minLength: 1,
		},
		{
			type: 'secret-text',
			id: 'password',
			label: 'Admin or user password',
			description: 'Leave empty if the SMP 111 has no password',
			width: 6,
		},
	]
}
