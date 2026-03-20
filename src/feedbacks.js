import { combineRgb } from '@companion-module/base'

export function getFeedbackDefinitions(self) {
	return {
		connection_status: {
			name: 'Connection Status',
			type: 'boolean',
			defaultStyle: {
				bgcolor: combineRgb(0, 200, 0),
				color: combineRgb(0, 0, 0),
			},
			options: [],
			callback: () => {
				const { WebSocket } = require('ws')
				return self.ws?.readyState === WebSocket.OPEN
			},
		},
	}
}