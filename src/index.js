const express = require('express');
const AIService = require('./services/aiService');
const MqttService = require('./services/mqttService');
const prisma = require('./lib/db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Initialize services
const aiService = new AIService(process.env.AI_SERVICE_URL || 'http://localhost:8080');
const mqttBroker = process.env.MQTT_BROKER || 'mqtt://mosquitto:1883';
const mqttService = new MqttService(mqttBroker);

// ============ DEVICE MANAGEMENT ============

// Register a device (phone, TV, etc.)
app.post('/api/devices/register', async (req, res) => {
  try {
    const { deviceId, deviceName, deviceType, location } = req.body;
    
    if (!deviceId || !deviceName || !deviceType) {
      return res.status(400).json({ error: 'Missing required fields: deviceId, deviceName, deviceType' });
    }

    if (!['phone', 'tv', 'speaker', 'light'].includes(deviceType)) {
      return res.status(400).json({ error: 'Invalid deviceType' });
    }

    // Check if device already exists
    const existingDevice = await prisma.device.findUnique({
      where: { deviceId }
    });

    if (existingDevice) {
      return res.status(409).json({ error: 'Device already registered' });
    }

    const device = await prisma.device.create({
      data: {
        deviceId,
        name: deviceName,
        type: deviceType,
        location: location || null,
        ipAddress: req.ip,
        status: 'connected'
      }
    });

    console.log(`✓ Device registered: ${deviceName} (${deviceType})`);
    res.json({ 
      success: true, 
      message: `Device ${deviceName} registered successfully`,
      device
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all registered devices
app.get('/api/devices', async (req, res) => {
  try {
    const devices = await prisma.device.findMany({
      include: {
        commands: {
          take: 5,
          orderBy: { createdAt: 'desc' }
        }
      }
    });
    res.json({ devices });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get device status
app.get('/api/devices/:deviceId', async (req, res) => {
  try {
    const device = await prisma.device.findUnique({
      where: { deviceId: req.params.deviceId },
      include: { commands: true }
    });
    
    if (!device) {
      return res.status(404).json({ error: 'Device not found' });
    }
    res.json({ device });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ TV CONTROL ============

// Send TV command
app.post('/api/tv/command', async (req, res) => {
  try {
    const { deviceId, command } = req.body;
    
    if (!deviceId || !command) {
      return res.status(400).json({ error: 'Missing deviceId or command' });
    }

    const tv = await prisma.device.findUnique({
      where: { deviceId }
    });

    if (!tv || tv.type !== 'tv') {
      return res.status(404).json({ error: 'TV not found' });
    }

    // Get AI interpretation of the command
    const interpretation = await aiService.processCommand(command);

    // Send via MQTT to TV
    await mqttService.publishCommand(deviceId, {
      type: 'control',
      command: command,
      interpretation: interpretation,
      timestamp: new Date()
    });

    // Store command history in database
    const commandHistory = await prisma.commandHistory.create({
      data: {
        deviceId,
        command,
        response: interpretation,
        status: 'completed'
      }
    });

    res.json({ 
      success: true, 
      command, 
      interpretation,
      deviceId
    });
  } catch (error) {
    console.error('Command error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Preset TV commands
app.post('/api/tv/:deviceId/preset', async (req, res) => {
  try {
    const { action } = req.body;
    const deviceId = req.params.deviceId;

    const tv = await prisma.device.findUnique({
      where: { deviceId }
    });

    if (!tv || tv.type !== 'tv') {
      return res.status(404).json({ error: 'TV not found' });
    }

    const presets = {
      'power-on': 'Turn on TV',
      'power-off': 'Turn off TV',
      'volume-up': 'Increase volume',
      'volume-down': 'Decrease volume',
      'next-channel': 'Switch to next channel',
      'previous-channel': 'Switch to previous channel',
      'mute': 'Mute TV',
      'unmute': 'Unmute TV'
    };

    if (!presets[action]) {
      return res.status(400).json({ error: 'Invalid preset action' });
    }

    const command = presets[action];
    const interpretation = await aiService.processCommand(command);

    await mqttService.publishCommand(deviceId, {
      type: 'preset',
      action,
      command,
      interpretation,
      timestamp: new Date()
    });

    // Store in database
    await prisma.commandHistory.create({
      data: {
        deviceId,
        command: `[${action}] ${command}`,
        response: interpretation,
        status: 'completed'
      }
    });

    res.json({ success: true, action, command, interpretation });
  } catch (error) {
    console.error('Preset error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get TV command history
app.get('/api/tv/:deviceId/history', async (req, res) => {
  try {
    const history = await prisma.commandHistory.findMany({
      where: { deviceId: req.params.deviceId },
      orderBy: { createdAt: 'desc' },
      take: 50
    });
    res.json({ deviceId: req.params.deviceId, history });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ PHONE INTEGRATION ============

// Phone sends status update
app.post('/api/phone/:phoneId/status', async (req, res) => {
  try {
    const { status, battery } = req.body;
    const phoneId = req.params.phoneId;

    const phone = await prisma.device.findUnique({
      where: { deviceId: phoneId }
    });

    if (!phone || phone.type !== 'phone') {
      return res.status(404).json({ error: 'Phone not found' });
    }

    const updated = await prisma.device.update({
      where: { deviceId: phoneId },
      data: { 
        status: status || 'connected',
        updatedAt: new Date()
      }
    });

    res.json({ success: true, device: updated });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ MQTT STATUS LISTENER ============

mqttService.onStatus(async (topic, message) => {
  console.log(`[MQTT] ${topic}:`, message);
  
  const [, deviceId] = topic.match(/user\/([^/]+)\//) || [];
  if (deviceId) {
    try {
      await prisma.device.updateMany({
        where: { deviceId },
        data: {
          status: message.status || 'connected',
          updatedAt: new Date()
        }
      });
    } catch (error) {
      console.error('MQTT update error:', error);
    }
  }
});

// ============ HEALTH CHECK ============

app.get('/health', async (req, res) => {
  try {
    const deviceCount = await prisma.device.count();
    res.json({ 
      status: 'ok',
      timestamp: new Date(),
      devices: deviceCount,
      mode: process.env.NODE_ENV || 'development',
      database: 'connected'
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'error',
      database: 'disconnected',
      error: error.message
    });
  }
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('\nShutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

app.listen(PORT, () => {
  console.log(`\n✓ IoT Server running on port ${PORT}`);
  console.log(`✓ Database: Connected via Prisma`);
  console.log(`\n📱 Available endpoints:`);
  console.log(`   POST /api/devices/register - Register a device`);
  console.log(`   GET  /api/devices - List all devices`);
  console.log(`   POST /api/tv/command - Send TV command`);
  console.log(`   POST /api/tv/:deviceId/preset - Send preset command`);
  console.log(`   GET  /api/tv/:deviceId/history - Get command history`);
  console.log(`   POST /api/phone/:phoneId/status - Update phone status\n`);
});
