# run.py
from app import create_app
from app.db import db
import models  # Ensures models are registered
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Create the application
app = create_app()

# Initialize database
with app.app_context():
    try:
        db.create_all()
        print("Database tables verified/created successfully!")
    except Exception as e:
        print(f"Error initializing database: {e}")

if __name__ == "__main__":
    # Get port from environment or use default
    port = int(os.environ.get("PORT", 5000))
    
    # Run the application
    app.run(host='0.0.0.0', port=port, debug=os.environ.get("FLASK_ENV") == "development")
