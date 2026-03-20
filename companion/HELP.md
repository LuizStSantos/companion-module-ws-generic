# WebSocket Generic Module

Control any device that uses WebSocket protocol by sending hex or text commands.

---

## Configuration

| Field | Description |
|---|---|
| **WebSocket Address** | Address of your device (ex: `ws://192.168.1.100:8088/`) |
| **Enable Ping** | Enable keepalive ping to prevent disconnection |
| **Ping Interval** | How often to send ping in milliseconds (default: 3000ms) |
| **Ping Hex** | Hex bytes to send as ping (ex: `0x00`) |

---

## Actions

### Send Hex
Sends raw hex bytes to the device.

**Format:** `hex:XXXXXXXX`

**Examples:**
| Command | Description |
|---|---|
| `hex:800703000000000000` | Example command |
| `hex:00` | Single byte |
| `hex:FF0A1B` | Multiple bytes |

---

## How to find your device's hex commands

1. Open your device's web interface in Chrome/Edge
2. Press **F12** to open Developer Tools
3. Go to **Network** tab
4. Filter by **WS** (WebSocket)
5. Click on the WebSocket connection
6. Go to **Messages**
7. Perform an action on your device
8. Copy the hex bytes that appear

---

## Tested devices
- Axios 16 Audio Mixer

---

## Troubleshooting

**Connection keeps dropping (code 1006)**
- Check if the IP and port are correct
- Try disabling Ping if the device doesn't support it
- Check if the device requires a specific subprotocol

**Commands not working**
- Capture the correct hex using F12 in the browser
- Make sure the format is `hex:` followed by the hex string

---

## Support
Report issues at: https://github.com/bitfocus/companion-module-ws-generic/issues