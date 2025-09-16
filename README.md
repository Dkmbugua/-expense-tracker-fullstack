# 💰 Expense Tracker Full Stack

A complete expense tracking application with AI-powered insights, built with Flask (backend) and React (frontend).

## 🚀 Quick Start

### Option 1: One-Click Start (Recommended)
```bash
cd /home/dkmbugua/expense-tracker-fullstack
chmod +x start.sh
./start.sh
```

### Option 2: Manual Start
```bash
# Terminal 1 - Backend
cd backend
source venv/bin/activate
pip install -r requirements.txt
python run.py

# Terminal 2 - Frontend  
cd frontend
npm install
npm start
```

## 🛑 Stop Services
```bash
chmod +x stop.sh
./stop.sh
```

## 📍 Access Points

- **Frontend UI**: http://localhost:3000
- **Backend API**: http://127.0.0.1:5000
- **API Documentation**: http://127.0.0.1:5000/api

## 🏗️ Project Structure

```
expense-tracker-fullstack/
├── backend/                 # Flask API Server
│   ├── app/                # Application modules
│   │   ├── models/        # Database models
│   │   ├── routes/        # API endpoints
│   │   └── services/      # Business logic
│   ├── chatbot_model/     # AI model files
│   ├── migrations/        # Database migrations
│   ├── requirements.txt   # Python dependencies
│   └── run.py            # Application entry point
├── frontend/               # React Client
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── api/         # API client
│   │   └── App.js       # Main application
│   ├── package.json     # Node dependencies
│   └── public/          # Static assets
├── start.sh              # Startup script
├── stop.sh               # Stop services script  
└── README.md             # This file
```

## ✨ Features

### Backend (Flask)
- 🔐 JWT Authentication
- 💾 SQLite Database with SQLAlchemy
- 📊 Expense/Income tracking
- 🤖 AI-powered financial insights
- 📈 Budget goal management
- 🔄 Subscription tracking
- ⚡ Celery task queue

### Frontend (React)
- 🎨 Modern responsive UI
- 📱 Mobile-friendly design
- 📊 Interactive charts (Chart.js, Recharts)
- 🤖 AI chatbot interface
- 🔒 Protected routes
- 📋 Expense management

## 🔧 Development

### Backend Development
```bash
cd backend
source venv/bin/activate
flask run --debug
```

### Frontend Development
```bash
cd frontend
npm run start
```

### Build for Production
```bash
# Frontend build
cd frontend
npm run build

# Backend (use production WSGI server)
cd backend
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 run:app
```

## 📦 Dependencies

### Backend
- Flask, Flask-JWT-Extended, Flask-SQLAlchemy
- Celery, Redis (task queue)
- spaCy, scikit-learn (AI features)
- Matplotlib (charts)

### Frontend  
- React 19, React Router
- Axios (API client)
- Chart.js, Recharts (visualizations)
- React Icons

## 🔐 Environment Variables

Create `.env` files:

**Backend (.env)**:
```
FLASK_ENV=development
SECRET_KEY=your-secret-key
JWT_SECRET_KEY=your-jwt-key
DATABASE_URL=sqlite:///instance/database.db
```

## 🐛 Troubleshooting

- **Port conflicts**: Use `./stop.sh` to clean up processes
- **Dependencies**: Delete `node_modules` and `venv`, then reinstall
- **Database issues**: Delete `instance/database.db` and restart backend
- **AI model missing**: Run `python train_chatbot.py` in backend

## 📸 Screenshots

- Login/Register pages
- Dashboard with expense overview
- AI insights and chatbot
- Budget goal management
- Subscription tracking

Happy expense tracking! 🎉