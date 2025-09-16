#!/bin/bash

# Expense Tracker Full Stack Startup Script
echo "🚀 Starting Expense Tracker Full Stack Application..."

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo "📋 Checking prerequisites..."
if ! command_exists python3; then
    echo "❌ Python3 not found. Please install Python3."
    exit 1
fi

if ! command_exists node; then
    echo "❌ Node.js not found. Please install Node.js."
    exit 1
fi

if ! command_exists npm; then
    echo "❌ npm not found. Please install npm."
    exit 1
fi

echo "✅ Prerequisites check passed!"

# Start Backend
echo ""
echo "🔧 Starting Backend (Flask)..."
cd backend

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "📦 Creating Python virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install backend dependencies
echo "📦 Installing backend dependencies..."
pip install -r requirements.txt

# Start backend in background
echo "🔥 Starting Flask backend at http://127.0.0.1:5000..."
python run.py &
BACKEND_PID=$!

# Give backend time to start
sleep 5

# Start Frontend
echo ""
echo "🎨 Starting Frontend (React)..."
cd ../frontend

# Install frontend dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    npm install
fi

# Start frontend
echo "🔥 Starting React frontend at http://localhost:3000..."
npm start &
FRONTEND_PID=$!

# Display information
echo ""
echo "🎉 Expense Tracker is now running!"
echo "📍 Backend API: http://127.0.0.1:5000"
echo "📍 Frontend UI: http://localhost:3000"
echo ""
echo "📝 Backend PID: $BACKEND_PID"
echo "📝 Frontend PID: $FRONTEND_PID"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for user interrupt
trap "echo '🛑 Stopping services...'; kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait