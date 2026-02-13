# 🎯 IoT API Quick Reference

## Base URL
```
http://localhost:3000
```

## ✅ Device Management

### Register Device
```
POST /api/devices/register
{
  "deviceId": "unique-id",
  "deviceName": "Display Name",
  "deviceType": "tv|phone|speaker|light"
}
```

### List All Devices
```
GET /api/devices
```

### Get Device Info
```
GET /api/devices/{deviceId}
```

---

## 📺 TV Control

### Send Command
```
POST /api/tv/command
{
  "tvId": "tv-id",
  "command": "turn on tv"
}
```

### Send Preset
```
POST /api/tv/{tvId}/preset
{
  "action": "power-on|power-off|volume-up|volume-down|next-channel|previous-channel|mute|unmute"
}
```

### Get History
```
GET /api/tv/{tvId}/history
```

---

## 📱 Phone Management

### Update Status
```
POST /api/phone/{phoneId}/status
{
  "status": "connected",
  "battery": 85
}
```

---

## 🏥 Health Check

### Server Status
```
GET /health
```

---

## 🎤 Common Commands

| Command | Example |
|---------|---------|
| Power Control | "turn on tv", "power off" |
| Volume | "increase volume", "volume up", "mute" |
| Channels | "next channel", "previous channel" |
| Input | "input hdmi", "show menu" |

---

## 🔌 MQTT Topics

```
device/{deviceId}/command    ← Receive commands
device/{deviceId}/response   ← Send responses
device/{deviceId}/status     ← Publish status
```

---

## 💻 PowerShell Examples

### Health Check
```powershell
Invoke-RestMethod "http://localhost:3000/health"
```

### Register TV
```powershell
$body = @{"deviceId"="tv1";"deviceName"="My TV";"deviceType"="tv"} | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/devices/register" -Method Post -ContentType "application/json" -Body $body
```

### Send Command
```powershell
$body = @{"tvId"="tv1";"command"="turn on tv"} | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/tv/command" -Method Post -ContentType "application/json" -Body $body
```

---

## 🐚 Bash/curl Examples

### Health Check
```bash
curl http://localhost:3000/health
```

### Register TV
```bash
curl -X POST http://localhost:3000/api/devices/register \
  -H "Content-Type: application/json" \
  -d '{"deviceId":"tv1","deviceName":"My TV","deviceType":"tv"}'
```

### Send Command
```bash
curl -X POST http://localhost:3000/api/tv/command \
  -H "Content-Type: application/json" \
  -d '{"tvId":"tv1","command":"turn on tv"}'
```

---

## 📋 Response Format

### Success
```json
{
  "success": true,
  "tvId": "tv1",
  "command": "turn on tv",
  "interpretation": "Turning on the TV"
}
```

### Error
```json
{
  "error": "TV not found"
}
```

---

## 🚀 Start Services

```bash
cd d:\projects\iot
docker-compose up --build
```

---

## 🧪 Run Tests

```bash
cd src
npm install
npm test
```

---

## 📖 Full Documentation

- **GETTING_STARTED.md** - Step-by-step guide
- **README.md** - Complete API docs
- **UPDATE_SUMMARY.md** - What's changed

---

**Print this page or bookmark it for quick reference!** 📌
