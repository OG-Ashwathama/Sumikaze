# Sumikaze phone server: shares the game with phones on the same Wi-Fi.
# Finds this PC's Wi-Fi/LAN address, writes it into phone-link.js (the install pages turn it into a
# QR code), starts a small web server on port 5221 for the local network, and opens the install page.
$ErrorActionPreference = "SilentlyContinue"
$game  = Split-Path -Parent $PSScriptRoot           # the Sumikaze folder
$phone = $PSScriptRoot
$port  = 5221

# This PC's local network address (skips loopback, link-local and virtual adapters)
$ip = Get-NetIPAddress -AddressFamily IPv4 |
  Where-Object { $_.IPAddress -notmatch '^(127\.|169\.254\.)' -and $_.InterfaceAlias -notmatch 'vEthernet|Loopback|VirtualBox|VMware|WSL' } |
  Sort-Object @{ Expression = { if ($_.InterfaceAlias -match 'Wi-?Fi|Wireless|WLAN') { 0 } else { 1 } } } |
  Select-Object -First 1 -ExpandProperty IPAddress
if (-not $ip) { $ip = "127.0.0.1"; Write-Host "Could not find a Wi-Fi address. Is this PC connected to Wi-Fi?" -ForegroundColor Yellow }

$url = "http://${ip}:${port}/index.html"
"window.PHONE_URL = `"$url`";`nwindow.PHONE_HOME = `"http://${ip}:${port}/Phone/`";" | Set-Content -Encoding utf8 (Join-Path $phone "phone-link.js")

# Start the server once (bound to the local network so a phone can reach it)
$listening = Get-NetTCPConnection -LocalPort $port -State Listen
if (-not $listening) {
  Start-Process -WindowStyle Minimized -FilePath "python" -ArgumentList "-m", "http.server", "$port", "--bind", "0.0.0.0", "--directory", "`"$game`""
  Start-Sleep -Seconds 2
}

Write-Host ""
Write-Host "  SUMIKAZE is shared on your Wi-Fi" -ForegroundColor Red
Write-Host "  On your phone (same Wi-Fi), open:  $url" -ForegroundColor White
Write-Host "  Or scan the QR code on the page that just opened." -ForegroundColor Gray
Write-Host "  If Windows asks about the firewall, allow Python on PRIVATE networks." -ForegroundColor Gray
Write-Host "  Run 'Stop Phone Server.bat' when you are done." -ForegroundColor Gray
Write-Host ""
Start-Process "http://127.0.0.1:${port}/Phone/Install%20on%20your%20phone.html"
