# 🚀 Getting Started - IoT TV Control System

## Quick Setup (5 minutes)

### 1. Start the Services

```bash
cd d:\projects\iot
docker-compose up --build
```

You should see all services starting:
- ✅ PostgreSQL (Port 5432)
- ✅ Mosquitto MQTT (Port 1883)
- ✅ Node Backend (Port 3000)
- ✅ Go AI Service (Port 8080)

### 2. Check If Everything Works

**Option A: Using PowerShell**
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/health" -Method Get
```

**Option B: Using curl**
```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "ok",
  "devices": 0,
  "mode": "development"
}
```

## 🎮 Basic Usage

### Register Your Devices

#### Register a TV
```powershell
$body = @{
    deviceId = "my-tv"
    deviceName = "Living Room TV"
    deviceType = "tv"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/devices/register" -Method Post -ContentType "application/json" -Body $body
```

#### Register Your Phone
```powershell
$body = @{
    deviceId = "my-phone"
    deviceName = "My Smartphone"
    deviceType = "phone"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/devices/register" -Method Post -ContentType "application/json" -Body $body
```

### Send Commands to TV

#### Turn TV On
```powershell
$body = @{
    tvId = "my-tv"
    command = "turn on tv"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/tv/command" -Method Post -ContentType "application/json" -Body $body
```

#### Increase Volume
```powershell
$body = @{
    tvId = "my-tv"
    command = "increase volume"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/tv/command" -Method Post -ContentType "application/json" -Body $body
```

#### Use Preset Commands
```powershell
$body = @{
    action = "power-off"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/tv/my-tv/preset" -Method Post -ContentType "application/json" -Body $body
```

### Check Your Devices
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/devices" -Method Get
```

### View Command History
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/tv/my-tv/history" -Method Get
```

## 📱 Connecting Your Phone

### Option 1: HTTP API (Recommended)
Your phone application should make REST API calls to:
- **Base URL:** `http://<server-ip>:3000`
- **Register endpoint:** `POST /api/devices/register`
- **Command endpoint:** `POST /api/tv/command`

Example for mobile app (JavaScript):
```javascript
// Register phone
async function registerPhone() {
  const response = await fetch('http://server-ip:3000/api/devices/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      deviceId: 'phone-123',
      deviceName: 'My Phone',
      deviceType: 'phone'
    })
  });
  return response.json();
}

// Send command to TV
async function sendTVCommand(command) {
  const response = await fetch('http://server-ip:3000/api/tv/command', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tvId: 'my-tv',
      command: command
    })
  });
  return response.json();
}
```

### Option 2: MQTT
If your phone has MQTT support, publish to:
```
device/{phoneId}/command
```

With payload:
```json
{
  "type": "control",
  "command": "turn on tv",
  "timestamp": "2026-02-13T...Z"
}
```

## 📺 Connecting Your TV

### Setup MQTT Client on TV
Write a small application on your TV that:

1. Connects to MQTT broker: `mqtt://server-ip:1883`
2. Subscribes to: `device/{tv-id}/command`
3. Listens for commands and executes them
4. Publishes status updates to: `device/{tv-id}/status`

### Example TV MQTT Client (JavaScript/Node.js)
```javascript
const mqtt = require('mqtt');

// Connect to MQTT
const client = mqtt.connect('mqtt://localhost:1883');

client.on('connect', () => {
  console.log('Connected to MQTT');
  client.subscribe('device/my-tv/command');
});

client.on('message', (topic, message) => {
  const data = JSON.parse(message.toString());
  console.log('Received command:', data.command);
  
  // Execute the actual TV command here
  executeCommand(data.command);
  
  // Send response back
  client.publish('device/my-tv/response', JSON.stringify({
    status: 'executed',
    command: data.command
  }));
});

function executeCommand(command) {
  // Implement actual TV control here
  // Using TV API (WebOS, Roku, etc.)
  console.log('Executing:', command);
}
```

## 🧪 Interactive Test Client

Run the included test client:
```bash
cd d:\projects\iot\src
npm install
npm test
```

This opens an interactive menu where you can:
- Register devices
- List devices
- Send commands
- View history
- Run full tests

## 📊 Architecture Overview

```
Your Phone/App
    ↓
    ├→ HTTP API (REST) → Node.js Backend (Port 3000)
    └→ MQTT Client → MQTT Broker (Port 1883) → TV

Node.js Backend
    ├→ Device Management
    ├→ Command Processing
    └→ Command History

Go AI Service (Port 8080)
    ├→ Mock Mode (Default)
    └→ Real Claude API (When configured)

MQTT Broker (Port 1883)
    ├→ Device Commands
    ├→ Device Status
    └→ Device Responses

PostgreSQL (Port 5432)
    └→ Future: Device Data, History, Users
```

## 🔌 Network Setup

### Docker Network
- **Internal:** Services talk via DNS names (node-backend, go-ai-service, mosquitto, postgres)
- **External:** Expose ports to host machine

### From Your Phone
- Replace `localhost` with your server IP
- Example: `http://192.168.1.100:3000`

### Find Your Server IP
```powershell
# Windows
ipconfig

# Look for IPv4 Address (usually 192.168.x.x or 10.x.x.x)
```

## 🐛 Troubleshooting

### Services won't start
```powershell
docker-compose down -v
docker-compose up --build
```

### Can't connect from phone
- Make sure firewall allows port 3000
- Check server IP: `ipconfig`
- Test locally first: `http://localhost:3000`

### MQTT connection issues
- Check mosquitto logs: `docker-compose logs mosquitto`
- Verify broker is running: `docker ps`

### AI Service not responding
- It's OK! System works in mock mode
- Check: `curl http://localhost:8080/health`

## 📚 Complete API Reference

See **README.md** for full API documentation

## 💡 Next Steps

1. **Register your TV** with the system
2. **Connect your phone** to make commands
3. **Set up MQTT client** on your TV
4. **Test basic commands** (turn on/off, volume)
5. **Add Claude API key** (optional) for AI responses
6. **Create mobile app** using HTTP endpoints

## 🆘 Need Help?

1. Check logs: `docker-compose logs`
2. Test health: `curl http://localhost:3000/health`
3. Run test client: `npm test`
4. Check README.md for detailed docs

## 🎉 You're Ready!

Your IoT TV control system is now ready to use. Start with simple commands and expand from there!
