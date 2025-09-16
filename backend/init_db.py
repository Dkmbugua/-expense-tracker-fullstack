from flask import Flask
from app.db import db
from app.models.user import User
from app.models.expenses import Expense
from app.models.income import Income
from app.models.budget_goal import BudgetGoal
from app.models.subscription import Subscription
from config import Config
import os

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    db.init_app(app)
    return app

def init_db():
    """Initialize the database with proper error handling"""
    app = create_app()
    
    # Ensure the instance folder exists
    try:
        os.makedirs('instance', exist_ok=True)
    except Exception as e:
        print(f"Error creating instance directory: {e}")
        return False
    
    with app.app_context():
        try:
            # Create all tables
            db.create_all()
            print("Database tables created successfully!")
            return True
        except Exception as e:
            print(f"Error creating database tables: {e}")
            return False

if __name__ == "__main__":
    init_db() 