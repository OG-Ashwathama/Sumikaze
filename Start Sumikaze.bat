@echo off
title Start Sumikaze
cd /d "%~dp0"
netstat -ano | findstr /R /C:":5220 .*LISTENING" >nul
if %errorlevel%==0 goto open
start "Sumikaze server" /min python -m http.server 5220 --bind 127.0.0.1
timeout /t 2 /nobreak >nul
:open
start "" "http://127.0.0.1:5220/index.html"
