@echo off
title Sumikaze phone server
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0phone-server.ps1"
timeout /t 12 >nul
