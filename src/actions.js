import WebSocket from 'ws'

export function getActionDefinitions(self) {
	return {
		send_hex: {
			name: 'Send Hex',
			options: [
				{
					type: 'textinput',
					label: 'Hex (ex: hex:800703...)',
					id: 'data',
					default: 'hex:',
					useVariables: true,
				},
			],
			callback: async (action, context) => {
				const value = await context.parseVariablesInString(action.options.data)
				const isHex = value.startsWith('hex:')
				const payload = isHex
					? self.hexToBuffer(value.substring(4))
					: Buffer.from(value)

				if (self.ws?.readyState === WebSocket.OPEN) {
					self.ws.send(payload, (err) => {
						if (err) self.log('error', `Error: ${err.message}`)
						else self.log('info', `Sent: ${value}`)
					})
				} else {
					self.log('error', 'WebSocket disconnected.')
				}
			},
		},
	}
}