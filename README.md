# companion-module-ws-generic

A generic WebSocket module for [Bitfocus Companion](https://bitfocus.io/companion) that allows you to control any device that uses WebSocket protocol by sending hex or text commands.

See [HELP.md](./companion/HELP.md) and [LICENSE](./LICENSE)

---

## Features

- Connect to any WebSocket device
- Send raw hex or text commands
- Configurable keepalive ping
- Auto-reconnect on disconnection
- Logs received messages (ignores ping responses)

---

## Installation

1. Download or clone this repository
2. Install [Node.js 22+](https://nodejs.org)
3. Enable Corepack:
```bash
   corepack enable
```
4. Install dependencies:
```bash
   yarn install
```
5. Build the module:
```bash
   yarn package
```
6. In Companion go to **Settings → Developer modules → Add module** and point to this folder

---

## Usage

1. Add a new connection in Companion and search for **WebSocket Generic**
2. Configure the WebSocket address of your device (ex: `ws://192.168.1.100:8088/`)
3. Enable ping if your device requires keepalive
4. Create buttons using the **Send Hex** action

---

## Finding hex commands

1. Open your device's web interface in **Chrome/Edge**
2. Press **F12** → **Network** → filter by **WS**
3. Click the WebSocket connection → **Messages**
4. Perform actions on your device and copy the hex bytes

---

## Tested devices

| Device | Protocol |
|---|---|
| Axios 16 Audio Mixer | WebSocket / Hex |

---

## Development
```bash
# Simulate a WebSocket server locally
node simulator.js

# Build
yarn package
```

---

## License
MIT — See [LICENSE](./LICENSE)