@echo off
title Project Management Backend Server

echo 🚀 Starting Project Management Backend...
echo.

REM Kill any existing processes on port 8000
echo 🧹 Cleaning up port 8000...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8000 2^>nul') do (
    echo Killing process %%a
    taskkill /f /pid %%a >nul 2>&1
)

echo.
echo ⏳ Waiting for cleanup...
timeout /t 2 /nobreak >nul

echo.
echo 🎯 Starting development server...
echo.

npm run dev