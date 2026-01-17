@echo off
title Project Management System - Full Stack Startup

echo 🚀 Starting Project Management System...
echo.

REM Kill any existing processes on ports 8000 and 3000
echo 🧹 Cleaning up existing processes...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :8000 2^>nul') do (
    echo Killing backend process %%a
    taskkill /f /pid %%a >nul 2>&1
)

for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000 2^>nul') do (
    echo Killing frontend process %%a
    taskkill /f /pid %%a >nul 2>&1
)

echo.
echo ⏳ Waiting for cleanup...
timeout /t 2 /nobreak >nul

echo.
echo 🎯 Starting Backend Server (Port 8000)...
start "Backend Server" cmd /k "cd /d backend && npm run dev"

echo.
echo ⏳ Waiting for backend to initialize...
timeout /t 5 /nobreak >nul

echo.
echo 🎨 Starting Frontend Server (Port 3000)...
start "Frontend Server" cmd /k "cd /d frontend && npm run dev"

echo.
echo ✅ Both servers are starting up!
echo.
echo 📡 Backend API: http://localhost:8000
echo 🌐 Frontend App: http://localhost:3000
echo.
echo Press any key to exit this window (servers will continue running)...
pause >nul