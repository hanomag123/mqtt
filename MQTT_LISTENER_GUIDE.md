# MQTT TV Listener - Control Your Real TV

This guide explains how to connect your real TV to the IoT system using MQTT.

## How It Works

```
Your Computer/Phone          Backend Server            Your TV Device
       │                           │                          │
       │─ Send Command ──────────>│                          │
       │                           │─ MQTT Message ───────> │
       │                           │  (turn on, etc)        │
       │                           │                        │Executes
       │                           │                         Command
       │                           │ <────── MQTT Response──│
       │ <────────── Response ────│                          │
       │                           │                          │
```

## Installation

### Option 1: Python Listener

**Requirements:**
```bash
pip install paho-mqtt
```

**Run:**
```bash
python mqtt-tv-listener.py
```

**Custom device ID:**
```bash
set DEVICE_ID=living-room-tv
python mqtt-tv-listener.py
```

**Custom broker:**
```bash
set MQTT_BROKER=mqtt://192.168.1.100:1883
python mqtt-tv-listener.py
```

---

### Option 2: Node.js Listener

**Requirements:**
```bash
npm install mqtt
```

**Run:**
```bash
node mqtt-tv-listener.js
```

**Custom device ID:**
```bash
set DEVICE_ID=living-room-tv
node mqtt-tv-listener.js
```

**Custom broker:**
```bash
set MQTT_BROKER=mqtt://192.168.1.100:1883
node mqtt-tv-listener.js
```

---

## Quick Start

### 1. Start the TV Listener
```bash
# Python
python mqtt-tv-listener.py

# Or Node.js
node mqtt-tv-listener.js
```

You should see:
```
==================================================
🎬 IoT TV MQTT Listener Client
==================================================
Device ID: test-tv
Broker: mqtt://localhost:1883
Command topic: device/test-tv/command
Response topic: device/test-tv/response
==================================================

🔌 Connecting to MQTT broker...
✅ Connected to MQTT broker
📡 Listening on topic: device/test-tv/command
📤 Published status: {...}
```

### 2. Send a Command from Your Backend

**Via PowerShell:**
```powershell
@{
    deviceId = 'test-tv'
    command = 'turn on the tv'
} | ConvertTo-Json | Invoke-WebRequest -Uri "http://localhost:3000/api/tv/command" -Method POST -ContentType application/json
```

### 3. See the Listener Respond

The listener will show:
```
📨 Received message on device/test-tv/command
   Command: turn on the tv
   Response: ✅ TV is now ON
   ✅ Response sent
```

---

## Supported Commands

The listener recognizes these patterns:
- "turn on", "power on", "on"
- "turn off", "power off", "off"
- "volume up", "volume down"
- "mute", "unmute"
- "next channel", "previous channel"
- "menu", "home", "back"
- And 10+ more natural language patterns

Any command matching these patterns gets a response. Others return "✅ Command executed"

---

## Real-World Usage

### Raspberry Pi / Jetson Nano
```bash
# SSH into your device, clone repo, run:
python mqtt-tv-listener.py
```

### Docker Container
```dockerfile
FROM python:3.9-slim
RUN pip install paho-mqtt
COPY mqtt-tv-listener.py .
CMD ["python", "mqtt-tv-listener.py"]
```

### Systemd Service (Auto-start on Linux)
```ini
[Unit]
Description=IoT TV MQTT Listener
After=network.target

[Service]
ExecStart=/usr/bin/python3 /path/to/mqtt-tv-listener.py
Restart=always

[Install]
WantedBy=multi-user.target
```

---

## Connecting to Remote Broker

If your MQTT broker is on a different machine:

```bash
# PowerShell
$env:MQTT_BROKER="mqtt://192.168.1.50:1883"
python mqtt-tv-listener.py

# Or
MQTT_BROKER=mqtt://192.168.1.50:1883 node mqtt-tv-listener.js
```

Update the broker IP to match your Docker host or remote MQTT server.

---

## Next Steps: Real Hardware Integration

Once the listener is working, you can:

### Control IR Devices (Like Old TVs)
```python
import subprocess

def send_ir_command(command):
    # Use lirc (Linux IR) or similar
    subprocess.run(["irsend", "SEND_ONCE", "SAMSUNG", command])

# Then call: send_ir_command("KEY_POWER_OFF")
```

### Control Smart TVs (WebSocket)
```python
from pycec.pycec import PyCEC

def control_tv(command):
    cec = PyCEC()
    if "turn off" in command:
        cec.send_command("standby")
```

### REST API to TV
```python
import requests

def send_http_command(command):
    response = requests.post(
        "http://192.168.1.50:8080/command",
        json={"command": command}
    )
```

---

## Troubleshooting

**Connection refused:**
- Check if MQTT broker is running: `docker-compose ps`
- Verify broker IP/port matches

**No messages received:**
- Check device logs for connection status
- Verify deviceId matches what you registered

**Response not sent:**
- Make sure listener is subscribing to the correct topic
- Check MQTT_BROKER environment variable

---

## Files

- `mqtt-tv-listener.py` - Python implementation
- `mqtt-tv-listener.js` - Node.js implementation

Choose the one that matches your platform!
