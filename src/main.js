import { InstanceBase, runEntrypoint, InstanceStatus } from '@companion-module/base'
import WebSocket from 'ws'
import { upgradeScripts } from './upgrade.js'
import { getActionDefinitions } from './actions.js'
import { getVariableDefinitions } from './variables.js'
import { getFeedbackDefinitions } from './feedbacks.js'
import { getPresetDefinitions } from './presets.js'

export class WebsocketInstance extends InstanceBase {
	isInitialized = false

	async init(config) {
		this.config = config
		this.isInitialized = true

		this.initWebSocket()
		this.setActionDefinitions(getActionDefinitions(this))
		this.setVariableDefinitions(getVariableDefinitions())
		this.setFeedbackDefinitions(getFeedbackDefinitions(this))
		this.setPresetDefinitions(getPresetDefinitions())

		this.setVariableValues({ status: 'Disconnected' })
	}

	async destroy() {
		this.isInitialized = false
		if (this.reconnect_timer) clearTimeout(this.reconnect_timer)
		if (this.ping_interval) clearInterval(this.ping_interval)
		if (this.ws) {
			this.ws.terminate()
			delete this.ws
		}
	}

	async configUpdated(config) {
		this.config = config
		this.initWebSocket()
	}

	hexToBuffer(hexString) {
		return Buffer.from(hexString.replace(/[^0-9a-fA-F]/g, ''), 'hex')
	}

	sendHex(hexString) {
		if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
			this.log('error', 'WebSocket not connected.')
			return
		}
		this.ws.send(this.hexToBuffer(hexString), (err) => {
			if (err) this.log('error', `Error sending: ${err.message}`)
			else this.log('debug', `Sent: ${hexString}`)
		})
	}

	initWebSocket() {
		if (this.reconnect_timer) clearTimeout(this.reconnect_timer)
		if (this.ping_interval) clearInterval(this.ping_interval)

		const url = this.config?.url
		if (!url) {
			this.updateStatus(InstanceStatus.BadConfig, 'URL not configured')
			return
		}

		this.updateStatus(InstanceStatus.Connecting)

		if (this.ws) {
			this.ws.terminate()
			delete this.ws
		}

		try {
			const urlObj = new URL(url)
			this.ws = new WebSocket(url, {
				handshakeTimeout: 5000,
				perMessageDeflate: false,
				headers: {
					Origin: `http://${urlObj.hostname}`,
					'User-Agent': 'Mozilla/5.0',
				},
			})

			this.ws.on('open', () => {
    			this.updateStatus(InstanceStatus.Ok)
    			this.setVariableValues({ status: 'Connected' })
    			this.log('info', 'WebSocket connected')

    			if (this.config.ping_enabled) {
        			this.ping_interval = setInterval(() => {
            			if (this.ws?.readyState === WebSocket.OPEN) {
                			this.ws.send(this.hexToBuffer(this.config.ping_hex || '00'))
            			}
        			}, this.config.ping_interval || 3000)
    			}
			})

			this.ws.on('message', (data) => {
				const hex = Buffer.from(data).toString('hex')
    			if (hex !== '00') {
        			this.log('debug', `Received: ${hex}`)
    			}
			})

			this.ws.on('close', (code) => {
				this.updateStatus(InstanceStatus.Disconnected)
				this.setVariableValues({ status: 'Disconnected' })
				this.log('warn', `Connection closed (${code}). Reconnecting...`)
				if (this.ping_interval) clearInterval(this.ping_interval)
				if (this.isInitialized) {
					this.reconnect_timer = setTimeout(() => this.initWebSocket(), 2000)
				}
			})

			this.ws.on('error', (err) => {
				this.log('error', `WebSocket error: ${err.message}`)
				this.updateStatus(InstanceStatus.ConnectionFailure, err.message)
			})
		} catch (e) {
			this.log('error', `Invalid URL: ${e.message}`)
			this.updateStatus(InstanceStatus.BadConfig, 'Invalid URL')
		}
	}

	getConfigFields() {
    return [
        {
            type: 'textinput',
            id: 'url',
            label: 'WebSocket Address (ex: ws://172.0.0.1:8088/)',
            width: 12,
            default: 'ws://172.0.0.1:8088/',
            regex: this.REGEX_URL,
        },
        {
            type: 'checkbox',
            id: 'ping_enabled',
            label: 'Enable Ping',
            width: 4,
            default: false,
        },
        {
            type: 'number',
            id: 'ping_interval',
            label: 'Ping Interval (ms)',
            width: 4,
            default: 3000,
            min: 500,
            max: 30000,
            isVisible: (config) => config.ping_enabled,
        },
        {
            type: 'textinput',
            id: 'ping_hex',
            label: 'Ping Hex (ex: 0x00)',
            width: 4,
            default: '0x00',
            isVisible: (config) => config.ping_enabled,
        },
    ]
}
}

runEntrypoint(WebsocketInstance, upgradeScripts)