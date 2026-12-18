@echo off
start "Veryu Ne Veryu Server" /min node "%~dp0server.js"
timeout /t 2 /nobreak >nul
start "" "http://localhost:3000"
