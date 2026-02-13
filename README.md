# IoT TV Control System

A complete IoT solution for controlling TVs and managing smart devices using MQTT, Node.js, Go, and AI.

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (for local development)
- Go 1.21+ (for local development)

### Start the Services

```bash
cd d:\projects\iot
docker-compose up --build
```

## 📱 API Endpoints

### Device Management

#### Register a Device
```bash
POST /api/devices/register
Content-Type: application/json

{
  "deviceId": "phone-001",
  "deviceName": "My Phone",
  "deviceType": "phone"
}
```

Supported device types: `phone`, `tv`, `speaker`, `light`

#### Get All Devices
```bash
GET /api/devices
```

#### Get Device Status
```bash
GET /api/devices/{deviceId}
```

### TV Control

#### Send Command
```bash
POST /api/tv/command
Content-Type: application/json

{
  "tvId": "tv-001",
  "command": "turn on tv"
}
```

#### Send Preset Command
```bash
POST /api/tv/{tvId}/preset
Content-Type: application/json

{
  "action": "power-on"
}
```

Available preset actions:
- `power-on` - Turn on TV
- `power-off` - Turn off TV
- `volume-up` - Increase volume
- `volume-down` - Decrease volume
- `next-channel` - Switch to next channel
- `previous-channel` - Switch to previous channel
- `mute` - Mute TV
- `unmute` - Unmute TV

#### Get Command History
```bash
GET /api/tv/{tvId}/history
```

### Phone Integration

#### Update Phone Status
```bash
POST /api/phone/{phoneId}/status
Content-Type: application/json

{
  "status": "connected",
  "battery": 85
}
```

## 🧪 Example Usage

### 1. Register Devices

```bash
# Register a TV
curl -X POST http://localhost:3000/api/devices/register \
  -H "Content-Type: application/json" \
  -d '{
    "deviceId": "tv-living-room",
    "deviceName": "Living Room TV",
    "deviceType": "tv"
  }'

# Register a phone
curl -X POST http://localhost:3000/api/devices/register \
  -H "Content-Type: application/json" \
  -d '{
    "deviceId": "phone-john",
    "deviceName": "Johns Phone",
    "deviceType": "phone"
  }'
```

### 2. List Devices

```bash
curl http://localhost:3000/api/devices
```

### 3. Send TV Commands

```bash
# Turn on TV
curl -X POST http://localhost:3000/api/tv/command \
  -H "Content-Type: application/json" \
  -d '{
    "tvId": "tv-living-room",
    "command": "turn on tv"
  }'

# Increase volume
curl -X POST http://localhost:3000/api/tv/command \
  -H "Content-Type: application/json" \
  -d '{
    "tvId": "tv-living-room",
    "command": "increase volume"
  }'

# Using presets
curl -X POST http://localhost:3000/api/tv/tv-living-room/preset \
  -H "Content-Type: application/json" \
  -d '{"action": "power-off"}'
```

### 4. Check Command History

```bash
curl http://localhost:3000/api/tv/tv-living-room/history
```

## 📡 MQTT Topics

### Device Communication

```
device/{deviceId}/command    - Incoming commands
device/{deviceId}/status     - Device status updates
device/{deviceId}/response   - Command responses
```

### Example MQTT Payload (Command)

```json
{
  "type": "control",
  "command": "turn on tv",
  "interpretation": "Turning on the TV",
  "timestamp": "2026-02-13T11:30:00Z"
}
```

## 🔧 Configuration

### Environment Variables (.env)

```env
# Node.js
NODE_ENV=development
DATABASE_URL=postgresql://user:pass@postgres:5432/iottv
MQTT_BROKER=mqtt://mosquitto:1883
AI_SERVICE_URL=http://go-ai-service:8080

# Claude AI Service (Optional)
CLAUDE_API_KEY=
CLAUDE_API_URL=https://api.anthropic.com/v1/complete
```

## 🏗️ Architecture

```
┌─────────────────────────────────────────┐
│          Your Phone/Device              │
│         (REST API Calls)                │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│      Node.js Backend (Port 3000)        │
│  - Device Management                    │
│  - TV Control Endpoints                 │
│  - Command Processing                   │
└──────────────┬──────────────────────────┘
               │
      ┌────────┴────────┐
      ▼                 ▼
┌──────────────┐  ┌──────────────┐
│ Go AI Service│  │   PostgreSQL │
│ (Port 8080)  │  │  (Port 5432) │
│              │  │              │
│ - Mock/AI    │  │ - Device DB  │
│   Commands   │  │ - History    │
└──────────────┘  └──────────────┘
      │
      └────────────────┬────────────────┐
                       ▼                 ▼
                ┌──────────────┐  ┌──────────────┐
                │   MQTT Broker│  │     TV/      │
                │(Port 1883)   │  │   Devices    │
                │              │  │              │
                │ - Command    │  │ - Receives   │
                │   Topics     │  │   Commands   │
                │ - Status     │  │ - Sends      │
                │   Updates    │  │   Status     │
                └──────────────┘  └──────────────┘
```

## 💡 AI Integration

The system includes two modes:

1. **Mock Mode** (Default) - When `CLAUDE_API_KEY` is not set
   - Returns predefined responses for common commands
   - Great for testing without API credentials

2. **AI Mode** - When `CLAUDE_API_KEY` is configured
   - Uses Claude API for intelligent command interpretation
   - Better understanding of natural language

## 🔌 TV Device Implementation

To make a TV work with this system, implement MQTT client on the TV:

```javascript
// Example TV MQTT client
const mqtt = require('mqtt');

const client = mqtt.connect('mqtt://mosquitto:1883');

client.on('connect', () => {
  console.log('Connected to MQTT');
  client.subscribe('device/tv-001/command');
});

client.on('message', (topic, message) => {
  const data = JSON.parse(message.toString());
  
  if (data.type === 'control') {
    // Execute the command
    executeCommand(data.command);
    
    // Send response
    client.publish('device/tv-001/response', JSON.stringify({
      status: 'executed',
      command: data.command
    }));
  }
});

function executeCommand(command) {
  console.log('Executing:', command);
  // Actual TV control logic here
}
```

## 📊 Status Check

```bash
# Health check
curl http://localhost:3000/health
```

## 🛠️ Development

### Run Locally

```bash
# Install dependencies
cd src
npm install

# Start Node server
npm start

# In another terminal, start Go service
cd internal
go run main.go
```

### Logs

```bash
# View all logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f node-backend
docker-compose logs -f go-ai-service
docker-compose logs -f mosquitto
```

## 🧹 Cleanup

```bash
# Stop all services
docker-compose down

# Stop and remove volumes
docker-compose down -v

# Remove all containers
docker system prune -a
```

## 📝 Notes

- The system works **without a Claude API key** using mock responses
- All commands are logged with timestamps
- Support for device history and command tracking
- MQTT ensures reliable device communication
- Extensible to support more device types

## 🆘 Troubleshooting

### Containers won't start
```bash
docker-compose down -v
docker-compose up --build
```

### Permission issues
```bash
# On Linux/Mac
sudo docker-compose up --build
```

### Network issues
```bash
docker network prune -f
docker-compose down && docker-compose up --build
```

## 📞 Support

For issues or questions, check:
1. Docker logs: `docker-compose logs`
2. API health: `curl http://localhost:3000/health`
3. MQTT broker status: Check mosquitto logs
#   m q t t  
 