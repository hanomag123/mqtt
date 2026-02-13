#!/usr/bin/env node
/**
 * MQTT Listener for IoT TV Control (Node.js)
 * Run this on your TV or a connected device
 * 
 * Usage:
 *   node mqtt-tv-listener.js
 *   DEVICE_ID=living-room-tv node mqtt-tv-listener.js
 */

const mqtt = require("mqtt");

// Configuration
const MQTT_BROKER = process.env.MQTT_BROKER || "mqtt://localhost:1883";
const DEVICE_ID = process.env.DEVICE_ID || "test-tv";
const COMMAND_TOPIC = `device/${DEVICE_ID}/command`;
const RESPONSE_TOPIC = `device/${DEVICE_ID}/response`;
const STATUS_TOPIC = `device/${DEVICE_ID}/status`;

console.log("=".repeat(50));
console.log("🎬 IoT TV MQTT Listener Client (Node.js)");
console.log("=".repeat(50));
console.log(`Device ID: ${DEVICE_ID}`);
console.log(`Broker: ${MQTT_BROKER}`);
console.log(`Command topic: ${COMMAND_TOPIC}`);
console.log(`Response topic: ${RESPONSE_TOPIC}`);
console.log("=".repeat(50));

// Command to response mapping
const commandResponses = {
  "turn on": "✅ TV is now ON",
  "turn off": "✅ TV is now OFF",
  "power on": "✅ TV powered on",
  "power off": "✅ TV powered off",
  "volume up": "🔊 Volume increased",
  "volume down": "🔉 Volume decreased",
  "mute": "🔇 Muted",
  "unmute": "🔊 Unmuted",
  "next channel": "📺 Channel changed",
  "previous channel": "📺 Channel changed back",
  "menu": "📋 Menu opened",
  "back": "⬅️ Going back",
  "home": "🏠 Going to home",
};

function executeCommand(commandText) {
  for (const [key, response] of Object.entries(commandResponses)) {
    if (commandText.toLowerCase().includes(key.toLowerCase())) {
      return response;
    }
  }
  return "✅ Command executed";
}

// Connect to MQTT
console.log("\n🔌 Connecting to MQTT broker...\n");

const client = mqtt.connect(MQTT_BROKER, {
  clientId: `tv-client-${DEVICE_ID}`,
  reconnectPeriod: 5000,
});

client.on("connect", () => {
  console.log(`✅ Connected to MQTT broker`);
  console.log(`📡 Listening on topic: ${COMMAND_TOPIC}\n`);

  // Subscribe to commands
  client.subscribe(COMMAND_TOPIC, (err) => {
    if (err) {
      console.error(`❌ Subscription failed: ${err}`);
    } else {
      console.log(`✅ Subscription confirmed`);
    }
  });

  // Send initial status
  const status = {
    deviceId: DEVICE_ID,
    status: "connected",
    timestamp: new Date().toISOString(),
  };
  client.publish(STATUS_TOPIC, JSON.stringify(status));
  console.log(`📤 Published status: ${JSON.stringify(status)}\n`);
});

client.on("error", (err) => {
  console.error(`❌ Connection error: ${err}`);
});

client.on("disconnect", () => {
  console.log("⚠️ Disconnected from broker (will reconnect)");
});

client.on("message", (topic, message) => {
  try {
    console.log(`📨 Received message on ${topic}`);

    // Parse command
    const payload = JSON.parse(message.toString());
    const command = payload.command || "unknown";

    console.log(`   Command: ${command}`);

    // Execute command
    const response = executeCommand(command);
    console.log(`   Response: ${response}`);

    // Send response back
    const responseData = {
      deviceId: DEVICE_ID,
      command: command,
      response: response,
      timestamp: new Date().toISOString(),
      status: "completed",
    };

    client.publish(RESPONSE_TOPIC, JSON.stringify(responseData));
    console.log(`   ✅ Response sent\n`);
  } catch (error) {
    console.error(`❌ Error processing command: ${error.message}\n`);
  }
});

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("\n\n⏹️  Shutting down...");
  client.end(() => {
    console.log("✅ Disconnected");
    process.exit(0);
  });
});
