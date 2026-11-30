@echo off
cd /d "%~dp0"
echo [1/3] Node.js version check
node -v || (echo Node.js is not installed. Install Node.js 24 LTS from https://nodejs.org/ & pause & exit /b 1)
if not exist node_modules\.bin\vite.cmd (
  echo [2/3] npm ci
  call npm ci || (echo npm ci failed. & pause & exit /b 1)
) else (
  echo [2/3] already installed - skip install
)
echo [3/3] npm run dev  - keep this window open. Close it to stop the server.
call npm run dev
pause
