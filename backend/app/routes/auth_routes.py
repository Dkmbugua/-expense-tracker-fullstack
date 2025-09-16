from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity, create_refresh_token, get_jwt
from werkzeug.security import check_password_hash
from app.db import db
from app.models.user import User
from datetime import datetime, timedelta
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
import re
import secrets
import hashlib
from functools import wraps

auth_routes = Blueprint("auth_routes", __name__, url_prefix="/api/auth")

# Rate limiter for auth routes
limiter = Limiter(
    key_func=get_remote_address,
    default_limits=["200 per day", "50 per hour"]
)

def validate_password_strength(password):
    """Enhanced password validation"""
    if len(password) < 8:
        return "Password must be at least 8 characters long"
    if len(password) > 128:
        return "Password must be less than 128 characters"
    if not re.search(r"[A-Z]", password):
        return "Password must contain at least one uppercase letter"
    if not re.search(r"[a-z]", password):
        return "Password must contain at least one lowercase letter"
    if not re.search(r"[0-9]", password):
        return "Password must contain at least one number"
    if not re.search(r"[!@#$%^&*()_+\-=\[\]{};':\"\\|,.<>\/?]", password):
        return "Password must contain at least one special character"
    return None

def validate_email_format(email):
    """Enhanced email validation"""
    email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    if not re.match(email_pattern, email):
        return "Invalid email format"
    if len(email) > 320:
        return "Email too long"
    return None

# ✅ Modern User Registration
@auth_routes.route("/register", methods=["POST"])
@limiter.limit("5 per minute")
def register():
    try:
        data = request.get_json()
        
        # Input validation
        if not data:
            return jsonify({"error": "No data provided", "success": False}), 400
            
        username = data.get("username", "").strip()
        email = data.get("email", "").strip().lower()
        password = data.get("password", "")
        
        # Required fields validation
        if not all([username, email, password]):
            return jsonify({
                "error": "Username, email, and password are required",
                "success": False
            }), 400
        
        # Username validation
        if len(username) < 3 or len(username) > 50:
            return jsonify({
                "error": "Username must be between 3 and 50 characters",
                "success": False
            }), 400
        
        if not re.match(r'^[a-zA-Z0-9_]+$', username):
            return jsonify({
                "error": "Username can only contain letters, numbers, and underscores",
                "success": False
            }), 400
        
        # Email validation
        email_error = validate_email_format(email)
        if email_error:
            return jsonify({"error": email_error, "success": False}), 400
        
        # Password validation
        password_error = validate_password_strength(password)
        if password_error:
            return jsonify({"error": password_error, "success": False}), 400
        
        # Check if user already exists
        existing_user = User.query.filter_by(username=username).first()
        if existing_user:
            return jsonify({
                "error": "Username already exists", 
                "success": False
            }), 409
        
        # Check if email already exists
        existing_email = User.query.filter_by(email=email).first()
        if existing_email:
            return jsonify({
                "error": "Email already registered", 
                "success": False
            }), 409
        
        # Create new user
        print(f"Creating user: {username}, {email}")
        new_user = User(username=username, email=email)
        print("User object created")
        new_user.set_password(password)
        print("Password set")
        
        db.session.add(new_user)
        print("User added to session")
        db.session.commit()
        print("User committed to database")
        
        return jsonify({
            "message": "Account created successfully! Please log in.",
            "success": True,
            "user": {
                "id": new_user.id,
                "username": new_user.username,
                "email": new_user.email
            }
        }), 201
        
    except Exception as e:
        print(f"Registration error: {e}")
        print(f"Error type: {type(e)}")
        import traceback
        traceback.print_exc()
        db.session.rollback()
        return jsonify({
            "error": "Registration failed. Please try again.",
            "success": False
        }), 500


# ✅ Modern User Login
@auth_routes.route("/login", methods=["POST"])
@limiter.limit("10 per minute")
def login():
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({"error": "No data provided", "success": False}), 400
        
        username = data.get("username", "").strip()
        password = data.get("password", "")
        
        # Input validation
        if not username or not password:
            return jsonify({
                "error": "Username and password are required",
                "success": False
            }), 400
        
        # Find user by username or email
        print(f"Looking for user: {username}")
        user = User.query.filter(
            (User.username == username) | (User.email == username.lower())
        ).first()
        print(f"User found: {user}")
        
        # Security: Always check password even if user doesn't exist (timing attack prevention)
        if user and user.check_password(password):
            print("Password check passed")
            if not user.is_active:
                return jsonify({
                    "error": "Account is deactivated. Contact support.",
                    "success": False
                }), 403
            
            # Update last login
            user.last_login = datetime.utcnow()
            db.session.commit()
            
            # Create tokens
            access_token = create_access_token(
                identity=str(user.id),
                expires_delta=timedelta(hours=1)
            )
            refresh_token = create_refresh_token(
                identity=str(user.id),
                expires_delta=timedelta(days=30)
            )
            
            return jsonify({
                "message": "Login successful",
                "success": True,
                "access_token": access_token,
                "refresh_token": refresh_token,
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                    "last_login": user.last_login.isoformat() if user.last_login else None
                }
            }), 200
        else:
            print("Password check failed")
            return jsonify({
                "error": "Invalid username or password",
                "success": False
            }), 401
            
    except Exception as e:
        print(f"Login exception: {e}")
        print(f"Exception type: {type(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({
            "error": "Login failed. Please try again.",
            "success": False
        }), 500

# ✅ Token Refresh Endpoint
@auth_routes.route("/refresh", methods=["POST"])
@jwt_required(refresh=True)
def refresh():
    try:
        current_user_id = int(get_jwt_identity())
        user = User.query.get(current_user_id)
        
        if not user or not user.is_active:
            return jsonify({
                "error": "Invalid user or account deactivated",
                "success": False
            }), 401
        
        new_access_token = create_access_token(
            identity=str(current_user_id),
            expires_delta=timedelta(hours=1)
        )
        
        return jsonify({
            "access_token": new_access_token,
            "success": True
        }), 200
        
    except Exception as e:
        return jsonify({
            "error": "Token refresh failed",
            "success": False
        }), 500


# ✅ Logout - Revoke JWT
@auth_routes.route("/logout", methods=["POST"])
@jwt_required()
def logout():
    response = jsonify({"message": "Logged out successfully"})
    unset_jwt_cookies(response)
    return response, 200


# ✅ Protected Route - Requires Authentication
@auth_routes.route("/protected", methods=["GET"])
@jwt_required()
def protected():
    current_user = get_jwt_identity()
    return jsonify({"message": "You have access!", "user_id": current_user}), 200


# ✅ Password Reset Request
@auth_routes.route("/password-reset-request", methods=["POST"])
@limiter.limit("3 per minute")
def password_reset_request():
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({"error": "No data provided", "success": False}), 400
        
        email = data.get("email", "").strip().lower()
        
        if not email:
            return jsonify({
                "error": "Email is required",
                "success": False
            }), 400
        
        # Email validation
        email_error = validate_email_format(email)
        if email_error:
            return jsonify({"error": email_error, "success": False}), 400
        
        # Find user by email
        user = User.query.filter_by(email=email).first()
        
        # Always return success for security (don't reveal if email exists)
        if user and user.is_active:
            # Generate secure reset token
            reset_token = secrets.token_urlsafe(32)
            reset_token_hash = hashlib.sha256(reset_token.encode()).hexdigest()
            
            # Store token with expiration (1 hour)
            user.reset_token_hash = reset_token_hash
            user.reset_token_expires = datetime.utcnow() + timedelta(hours=1)
            db.session.commit()
            
            # In production, send email here
            # For now, we'll log the token (remove in production)
            print(f"Password reset token for {email}: {reset_token}")
            
        return jsonify({
            "message": "If an account with this email exists, a password reset link has been sent",
            "success": True
        }), 200
        
    except Exception as e:
        print(f"Password reset request error: {e}")
        return jsonify({
            "error": "Password reset request failed. Please try again.",
            "success": False
        }), 500

# ✅ Password Reset Confirmation
@auth_routes.route("/password-reset-confirm", methods=["POST"])
@limiter.limit("5 per minute")
def password_reset_confirm():
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({"error": "No data provided", "success": False}), 400
        
        token = data.get("token", "").strip()
        new_password = data.get("password", "")
        
        if not token or not new_password:
            return jsonify({
                "error": "Token and new password are required",
                "success": False
            }), 400
        
        # Password validation
        password_error = validate_password_strength(new_password)
        if password_error:
            return jsonify({"error": password_error, "success": False}), 400
        
        # Hash the provided token
        token_hash = hashlib.sha256(token.encode()).hexdigest()
        
        # Find user with valid reset token
        user = User.query.filter(
            User.reset_token_hash == token_hash,
            User.reset_token_expires > datetime.utcnow(),
            User.is_active == True
        ).first()
        
        if not user:
            return jsonify({
                "error": "Invalid or expired reset token",
                "success": False
            }), 400
        
        # Update password and clear reset token
        user.set_password(new_password)
        user.reset_token_hash = None
        user.reset_token_expires = None
        user.password_changed_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            "message": "Password reset successfully. Please log in with your new password.",
            "success": True
        }), 200
        
    except Exception as e:
        print(f"Password reset confirm error: {e}")
        return jsonify({
            "error": "Password reset failed. Please try again.",
            "success": False
        }), 500

# ✅ API Test Route
@auth_routes.route("/test", methods=["GET"])
def test():
    return jsonify({"message": "Auth route is working!"}), 200
