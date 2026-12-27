@echo off
title Stop Sumikaze phone server
powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-NetTCPConnection -LocalPort 5221 -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object { Stop-Process -Id $_ -Force }"
echo Sumikaze phone server stopped (port 5221). Phones can no longer reach the game.
timeout /t 3 /nobreak >nul
