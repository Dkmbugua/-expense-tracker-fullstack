#!/usr/bin/env python3

from app import create_app
from app.db import db
from app.models.user import User

def check_users():
    app = create_app()
    
    with app.app_context():
        try:
            users = User.query.all()
            print(f"Total users in database: {len(users)}")
            
            for user in users:
                print(f"ID: {user.id}, Username: {user.username}, Email: {user.email}, Active: {user.is_active}")
                
            # Try to find testuser specifically
            testuser = User.query.filter_by(username='testuser').first()
            if testuser:
                print(f"\nTestuser found: {testuser}")
                print(f"Password hash: {testuser.password_hash}")
            else:
                print("Testuser not found!")
                
        except Exception as e:
            print(f"Error checking users: {e}")

if __name__ == "__main__":
    check_users()