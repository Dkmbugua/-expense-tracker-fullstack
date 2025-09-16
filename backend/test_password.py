#!/usr/bin/env python3

from app import create_app
from app.db import db
from app.models.user import User

def test_password():
    app = create_app()
    
    with app.app_context():
        try:
            user = User.query.filter_by(username='testuser').first()
            if user:
                result = user.check_password('TestPassword123!')
                print(f"Password check result: {result}")
                
                # Also test the password hash directly
                from werkzeug.security import check_password_hash
                direct_result = check_password_hash(user.password_hash, 'TestPassword123!')
                print(f"Direct password check: {direct_result}")
            else:
                print("User not found!")
                
        except Exception as e:
            print(f"Error testing password: {e}")
            import traceback
            traceback.print_exc()

if __name__ == "__main__":
    test_password()