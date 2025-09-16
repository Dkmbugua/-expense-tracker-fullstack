# app/__init__.py
from flask import Flask, send_from_directory
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from flask_migrate import Migrate
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from config import Config
import os

from app.db import db  # Import shared db instance

def create_app():
    app = Flask(__name__, static_folder="static", static_url_path="/static")
    app.config.from_object(Config)

    # Initialize extensions
    db.init_app(app)
    migrate = Migrate(app, db)
    JWTManager(app)
    CORS(app, 
         origins=["http://localhost:3000", "http://127.0.0.1:3000"],
         allow_headers=["Content-Type", "Authorization"],
         methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
         supports_credentials=True)
    
    # Initialize rate limiter
    limiter = Limiter(
        app=app,
        key_func=get_remote_address,
        default_limits=["200 per day", "50 per hour"]
    )

    # Import and register blueprints
    from app.routes.auth_routes import auth_routes
    from app.routes.expenses_routes import expenses_routes
    from app.routes.income_routes import income_routes
    from app.routes.ai_routes import ai_routes
    from app.routes.budget_routes import budget_routes
    from app.routes.subscription_routes import subscription_bp

    app.register_blueprint(auth_routes, url_prefix="/api/auth")
    app.register_blueprint(expenses_routes, url_prefix="/api/expenses")
    app.register_blueprint(income_routes, url_prefix="/api/income")
    app.register_blueprint(ai_routes, url_prefix="/api/ai")
    app.register_blueprint(budget_routes, url_prefix="/api/budget")
    app.register_blueprint(subscription_bp, url_prefix="/api/subscriptions")

    @app.route("/")
    def home():
        return {"message": "Welcome to the Expense Tracker API!"}, 200

    @app.route('/static/<path:filename>')
    def serve_static(filename):
        static_dir = os.path.join(os.getcwd(), "static")
        return send_from_directory(static_dir, filename)

    return app
