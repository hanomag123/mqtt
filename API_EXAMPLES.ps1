# IoT TV Control System - API Testing Examples (PowerShell)
# Copy commands and run them in PowerShell

$API = "http://localhost:3000"

Write-Host "`n🧪 IoT TV Control System - API Examples" -ForegroundColor Cyan
Write-Host "========================================"

Write-Host "`n1️⃣  Check Server Health" -ForegroundColor Yellow
Write-Host "------------------------"
Write-Host "Invoke-RestMethod -Uri '$API/health' -Method Get"

Write-Host "`n2️⃣  Register TV Device" -ForegroundColor Yellow
Write-Host "------------------------"
$body = @{
    deviceId = "tv-livingroom"
    deviceName = "Living Room TV"
    deviceType = "tv"
} | ConvertTo-Json

Write-Host "Invoke-RestMethod -Uri '$API/api/devices/register' -Method Post -ContentType 'application/json' -Body '$body'"

Write-Host "`n3️⃣  Register Phone Device" -ForegroundColor Yellow
Write-Host "------------------------"
$body2 = @{
    deviceId = "phone-001"
    deviceName = "My Phone"
    deviceType = "phone"
} | ConvertTo-Json

Write-Host "Invoke-RestMethod -Uri '$API/api/devices/register' -Method Post -ContentType 'application/json' -Body '$body2'"

Write-Host "`n4️⃣  List All Devices" -ForegroundColor Yellow
Write-Host "------------------------"
Write-Host "Invoke-RestMethod -Uri '$API/api/devices' -Method Get"

Write-Host "`n5️⃣  Send TV Command - Turn On" -ForegroundColor Yellow
Write-Host "------------------------"
$body3 = @{
    tvId = "tv-livingroom"
    command = "turn on tv"
} | ConvertTo-Json

Write-Host "Invoke-RestMethod -Uri '$API/api/tv/command' -Method Post -ContentType 'application/json' -Body '$body3'"

Write-Host "`n6️⃣  Send TV Command - Increase Volume" -ForegroundColor Yellow
Write-Host "------------------------"
$body4 = @{
    tvId = "tv-livingroom"
    command = "increase volume"
} | ConvertTo-Json

Write-Host "Invoke-RestMethod -Uri '$API/api/tv/command' -Method Post -ContentType 'application/json' -Body '$body4'"

Write-Host "`n7️⃣  Send Preset Command - Power Off" -ForegroundColor Yellow
Write-Host "------------------------"
$body5 = @{
    action = "power-off"
} | ConvertTo-Json

Write-Host "Invoke-RestMethod -Uri '$API/api/tv/tv-livingroom/preset' -Method Post -ContentType 'application/json' -Body '$body5'"

Write-Host "`n8️⃣  Available Preset Actions:" -ForegroundColor Yellow
Write-Host "------------------------"
Write-Host @"
  - power-on
  - power-off
  - volume-up
  - volume-down
  - next-channel
  - previous-channel
  - mute
  - unmute
"@

Write-Host "`n9️⃣  Get Command History" -ForegroundColor Yellow
Write-Host "------------------------"
Write-Host "Invoke-RestMethod -Uri '$API/api/tv/tv-livingroom/history' -Method Get"

Write-Host "`n🔟 Update Phone Status" -ForegroundColor Yellow
Write-Host "------------------------"
$body6 = @{
    status = "connected"
    battery = 85
} | ConvertTo-Json

Write-Host "Invoke-RestMethod -Uri '$API/api/phone/phone-001/status' -Method Post -ContentType 'application/json' -Body '$body6'"

Write-Host "`n================================================" -ForegroundColor Green
Write-Host "💡 Copy and paste these commands to test!" -ForegroundColor Green
Write-Host "================================================`n" -ForegroundColor Green

# Function to make testing easier
function Test-IoT-API {
    param(
        [string]$Endpoint,
        [string]$Method = "Get",
        [hashtable]$Body = $null
    )
    
    $url = "$API$Endpoint"
    
    if ($Body) {
        $jsonBody = $Body | ConvertTo-Json
        Invoke-RestMethod -Uri $url -Method $Method -ContentType "application/json" -Body $jsonBody
    } else {
        Invoke-RestMethod -Uri $url -Method $Method
    }
}

# Example usage:
# Test-IoT-API "/health"
# Test-IoT-API "/api/devices/register" -Method Post -Body @{deviceId="test";deviceName="Test TV";deviceType="tv"}
