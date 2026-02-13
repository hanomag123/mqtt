#!/bin/bash

# IoT TV Control System - API Testing Examples
# Run these commands to test the system

API="http://localhost:3000"

echo "🧪 IoT TV Control System - API Examples"
echo "========================================"
echo ""
echo "1️⃣  Check Server Health"
echo "--"
echo "curl $API/health"
echo ""

echo "2️⃣  Register TV Device"
echo "--"
echo "curl -X POST $API/api/devices/register \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{\"deviceId\":\"tv-livingroom\",\"deviceName\":\"Living Room TV\",\"deviceType\":\"tv\"}'"
echo ""

echo "3️⃣  Register Phone Device"
echo "--"
echo "curl -X POST $API/api/devices/register \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{\"deviceId\":\"phone-001\",\"deviceName\":\"My Phone\",\"deviceType\":\"phone\"}'"
echo ""

echo "4️⃣  List All Devices"
echo "--"
echo "curl $API/api/devices"
echo ""

echo "5️⃣  Send TV Command - Turn On"
echo "--"
echo "curl -X POST $API/api/tv/command \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{\"tvId\":\"tv-livingroom\",\"command\":\"turn on tv\"}'"
echo ""

echo "6️⃣  Send TV Command - Increase Volume"
echo "--"
echo "curl -X POST $API/api/tv/command \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{\"tvId\":\"tv-livingroom\",\"command\":\"increase volume\"}'"
echo ""

echo "7️⃣  Send Preset Command - Power Off"
echo "--"
echo "curl -X POST $API/api/tv/tv-livingroom/preset \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{\"action\":\"power-off\"}'"
echo ""

echo "8️⃣  Available Preset Actions"
echo "--"
echo "  - power-on"
echo "  - power-off"
echo "  - volume-up"
echo "  - volume-down"
echo "  - next-channel"
echo "  - previous-channel"
echo "  - mute"
echo "  - unmute"
echo ""

echo "9️⃣  Get Command History"
echo "--"
echo "curl $API/api/tv/tv-livingroom/history"
echo ""

echo "🔟 Update Phone Status"
echo "--"
echo "curl -X POST $API/api/phone/phone-001/status \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{\"status\":\"connected\",\"battery\":85}'"
echo ""

echo "================================================"
echo "💡 Copy and paste these commands to test!"
echo "================================================"
