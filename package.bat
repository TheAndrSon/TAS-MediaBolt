@echo off
cd /d "%~dp0"
node "scripts\package.js"
if errorlevel 1 (
  echo [ERROR] Packaging failed.
  exit /b 1
)
