const mqtt = require('mqtt');

class MqttService {
  constructor(brokerUrl, options = {}) {
    this.brokerUrl = brokerUrl;
    this.client = mqtt.connect(brokerUrl, {
      ...options,
      reconnectPeriod: 1000,
      connectTimeout: 30000,
    });

    this.client.on('connect', () => {
      console.log('✓ MQTT connected');
      // Subscribe to device status updates
      this.client.subscribe('device/+/status', { qos: 1 });
      this.client.subscribe('device/+/response', { qos: 1 });
    });

    this.client.on('disconnect', () => {
      console.log('⚠ MQTT disconnected');
    });

    this.client.on('error', (error) => {
      console.error('✗ MQTT error:', error.message);
    });
  }

  /**
   * Publish a command to a device
   */
  publishCommand(deviceId, command) {
    const topic = `device/${deviceId}/command`;
    return new Promise((resolve, reject) => {
      this.client.publish(topic, JSON.stringify(command), { qos: 1 }, (err) => {
        if (err) reject(err);
        else {
          console.log(`📤 Command sent to ${deviceId}`);
          resolve();
        }
      });
    });
  }

  /**
   * Listen for device status updates
   */
  onStatus(callback) {
    this.client.on('message', (topic, message) => {
      try {
        const data = JSON.parse(message.toString());
        callback(topic, data);
      } catch (e) {
        console.error('Failed to parse MQTT message:', e.message);
      }
    });
  }

  /**
   * Publish device status
   */
  publishStatus(deviceId, status) {
    const topic = `device/${deviceId}/status`;
    return new Promise((resolve, reject) => {
      this.client.publish(topic, JSON.stringify(status), { qos: 1 }, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  /**
   * Send response to device
   */
  sendResponse(deviceId, response) {
    const topic = `device/${deviceId}/response`;
    return new Promise((resolve, reject) => {
      this.client.publish(topic, JSON.stringify(response), { qos: 1 }, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  /**
   * Disconnect from MQTT broker
   */
  disconnect() {
    return new Promise((resolve) => {
      this.client.end(true, () => {
        console.log('MQTT disconnected');
        resolve();
      });
    });
  }
}

module.exports = MqttService;