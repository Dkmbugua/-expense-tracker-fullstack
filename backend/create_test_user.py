#!/usr/bin/env python3

from app import create_app
from app.db import db
from app.models.user import User

def create_test_user():
    app = create_app()
    
    with app.app_context():
        try:
            # Check if user already exists
            existing_user = User.query.filter_by(username='testuser').first()
            if existing_user:
                print("Test user already exists!")
                return
            
            # Create test user
            user = User(username='testuser', email='test@example.com')
            user.set_password('TestPassword123!')
            
            db.session.add(user)
            db.session.commit()
            
            print("✅ Test user created successfully!")
            print("Username: testuser")
            print("Password: TestPassword123!")
            print("Email: test@example.com")
            
        except Exception as e:
            print(f"❌ Error creating user: {e}")
            db.session.rollback()

if __name__ == "__main__":
    create_test_user()