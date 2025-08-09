@echo off
start "" /D "%~dp0backend" cmd /k "npm run server"
timeout /t 5 /nobreak >nul
start "" /D "%~dp0frontend" cmd /k "npm start"

echo Starting development environment...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
