#!/usr/bin/env node

/**
 * IoT TV Control System - Test Client
 * Run interactive tests for the IoT system
 */

const axios = require('axios');
const readline = require('readline');

const API_URL = 'http://localhost:3000';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(color, message) {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function testHealth() {
  try {
    const response = await axios.get(`${API_URL}/health`);
    log('green', '✓ Server is running');
    console.log(`  Status: ${response.data.status}`);
    console.log(`  Registered devices: ${response.data.devices}`);
  } catch (error) {
    log('red', '✗ Server is not responding');
  }
}

async function registerTV(tvId) {
  try {
    const response = await axios.post(`${API_URL}/api/devices/register`, {
      deviceId: tvId,
      deviceName: 'Test TV',
      deviceType: 'tv'
    });
    log('green', `✓ TV registered: ${tvId}`);
    return true;
  } catch (error) {
    log('red', `✗ Failed to register TV: ${error.response?.data?.error || error.message}`);
    return false;
  }
}

async function registerPhone(phoneId) {
  try {
    const response = await axios.post(`${API_URL}/api/devices/register`, {
      deviceId: phoneId,
      deviceName: 'Test Phone',
      deviceType: 'phone'
    });
    log('green', `✓ Phone registered: ${phoneId}`);
    return true;
  } catch (error) {
    log('red', `✗ Failed to register phone: ${error.response?.data?.error || error.message}`);
    return false;
  }
}

async function listDevices() {
  try {
    const response = await axios.get(`${API_URL}/api/devices`);
    log('cyan', '\n📱 Registered Devices:');
    if (response.data.devices.length === 0) {
      console.log('  (None)');
    } else {
      response.data.devices.forEach(device => {
        console.log(`  - ${device.name} (${device.type}) [${device.id}]`);
        console.log(`    Status: ${device.status} | Last seen: ${new Date(device.lastSeen).toLocaleString()}`);
      });
    }
  } catch (error) {
    log('red', `✗ Failed to list devices: ${error.message}`);
  }
}

async function sendCommand(tvId, command) {
  try {
    const response = await axios.post(`${API_URL}/api/tv/command`, {
      tvId,
      command
    });
    log('green', `✓ Command sent`);
    console.log(`  TV: ${response.data.tvId}`);
    console.log(`  Command: ${response.data.command}`);
    console.log(`  Response: ${response.data.interpretation}`);
  } catch (error) {
    log('red', `✗ Failed to send command: ${error.response?.data?.error || error.message}`);
  }
}

async function sendPreset(tvId, action) {
  try {
    const response = await axios.post(`${API_URL}/api/tv/${tvId}/preset`, {
      action
    });
    log('green', `✓ Preset executed`);
    console.log(`  Action: ${response.data.action}`);
    console.log(`  Response: ${response.data.interpretation}`);
  } catch (error) {
    log('red', `✗ Failed to execute preset: ${error.response?.data?.error || error.message}`);
  }
}

async function getHistory(tvId) {
  try {
    const response = await axios.get(`${API_URL}/api/tv/${tvId}/history`);
    log('cyan', `\n📜 Command History for ${tvId}:`);
    if (response.data.history.length === 0) {
      console.log('  (No commands yet)');
    } else {
      response.data.history.forEach((cmd, index) => {
        console.log(`  ${index + 1}. ${cmd.command}`);
        console.log(`     → ${cmd.interpretation}`);
      });
    }
  } catch (error) {
    log('red', `✗ Failed to get history: ${error.message}`);
  }
}

function showMenu() {
  console.log('\n' + colors.blue + '════════════════════════════════════' + colors.reset);
  console.log(colors.blue + '    IoT TV Control System - Test Menu' + colors.reset);
  console.log(colors.blue + '════════════════════════════════════' + colors.reset);
  console.log('1. Check server health');
  console.log('2. Register TV device');
  console.log('3. Register phone device');
  console.log('4. List all devices');
  console.log('5. Send TV command');
  console.log('6. Send preset command');
  console.log('7. View command history');
  console.log('8. Run full test');
  console.log('0. Exit');
  console.log(colors.blue + '════════════════════════════════════' + colors.reset);
}

function prompt(question) {
  return new Promise(resolve => {
    rl.question(colors.yellow + question + colors.reset, resolve);
  });
}

async function runFullTest() {
  log('cyan', '\n🧪 Running Full Test Suite...\n');
  
  await testHealth();
  log('cyan', '\nRegistering test devices...');
  await registerTV('test-tv-001');
  await registerPhone('test-phone-001');
  
  await listDevices();
  
  log('cyan', '\nSending test commands...');
  await sendCommand('test-tv-001', 'turn on tv');
  await sendCommand('test-tv-001', 'increase volume');
  
  log('cyan', '\nTesting presets...');
  await sendPreset('test-tv-001', 'power-off');
  
  await getHistory('test-tv-001');
  
  log('green', '\n✓ Full test completed!');
}

async function main() {
  log('cyan', '\n🌟 IoT TV Control System - Interactive Test Client\n');
  
  let running = true;
  while (running) {
    showMenu();
    const choice = await prompt('Select option: ');
    
    switch (choice.trim()) {
      case '1':
        await testHealth();
        break;
        
      case '2':
        const tvId = await prompt('Enter TV ID: ');
        await registerTV(tvId.trim() || 'test-tv');
        break;
        
      case '3':
        const phoneId = await prompt('Enter Phone ID: ');
        await registerPhone(phoneId.trim() || 'test-phone');
        break;
        
      case '4':
        await listDevices();
        break;
        
      case '5':
        const tvId2 = await prompt('Enter TV ID: ');
        const cmd = await prompt('Enter command (e.g., "turn on tv"): ');
        await sendCommand(tvId2.trim(), cmd.trim());
        break;
        
      case '6':
        const tvId3 = await prompt('Enter TV ID: ');
        log('cyan', 'Available presets: power-on, power-off, volume-up, volume-down, next-channel, previous-channel, mute, unmute');
        const preset = await prompt('Enter preset action: ');
        await sendPreset(tvId3.trim(), preset.trim());
        break;
        
      case '7':
        const tvId4 = await prompt('Enter TV ID: ');
        await getHistory(tvId4.trim());
        break;
        
      case '8':
        await runFullTest();
        break;
        
      case '0':
        running = false;
        log('green', '\n✓ Goodbye!');
        break;
        
      default:
        log('red', 'Invalid option');
    }
  }
  
  rl.close();
}

main().catch(error => {
  log('red', `Error: ${error.message}`);
  process.exit(1);
});
