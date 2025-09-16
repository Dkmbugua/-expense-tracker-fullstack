#!/bin/bash

# Stop Expense Tracker Services
echo "🛑 Stopping Expense Tracker services..."

# Kill processes running on common ports
echo "🔍 Finding and stopping services on ports 3000 and 5000..."

# Stop React development server (usually on port 3000)
REACT_PID=$(lsof -t -i:3000 2>/dev/null)
if [ ! -z "$REACT_PID" ]; then
    echo "🔥 Stopping React server (PID: $REACT_PID)..."
    kill $REACT_PID
    sleep 2
fi

# Stop Flask server (usually on port 5000)
FLASK_PID=$(lsof -t -i:5000 2>/dev/null)
if [ ! -z "$FLASK_PID" ]; then
    echo "🔥 Stopping Flask server (PID: $FLASK_PID)..."
    kill $FLASK_PID
    sleep 2
fi

# Kill any remaining node processes related to our project
echo "🧹 Cleaning up remaining processes..."
pkill -f "react-scripts start" 2>/dev/null
pkill -f "python run.py" 2>/dev/null

echo "✅ All services stopped!"