#!/bin/bash

# Kill any existing processes on port 8000
echo "Cleaning up existing processes on port 8000..."
lsof -ti:8000 | xargs kill -9 2>/dev/null || true

# Wait a moment for cleanup
sleep 1

# Start the server
echo "Starting server..."
npm run dev