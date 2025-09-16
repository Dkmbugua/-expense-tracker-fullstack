from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.income import Income
from app.db import db
from datetime import datetime
from decimal import Decimal
from sqlalchemy.orm import validates

income_routes = Blueprint("income_routes", __name__)

# ✅ Create income
@income_routes.route("", methods=["POST"])
@jwt_required()
def add_income():
    user_id = int(get_jwt_identity())
    data = request.get_json()

    required_fields = ["category", "amount"]
    missing = [field for field in required_fields if not data.get(field)]
    if missing:
        return jsonify({"msg": f"Missing required fields: {', '.join(missing)}"}), 422

    try:
        amount = Decimal(data.get("amount", 0))
    except (ValueError, TypeError):
        return jsonify({"msg": "Amount must be a valid number"}), 400

    try:
        date = datetime.fromisoformat(data.get("date").replace("Z", "")) if data.get("date") else datetime.utcnow()
    except Exception:
        return jsonify({"msg": "Invalid date format"}), 400

    income = Income(
        category=data["category"],
        amount=amount,
        description=data.get("description", ""),
        date=date,
        user_id=user_id
    )

    db.session.add(income)
    db.session.commit()
    return jsonify({"msg": "Income added", "id": income.id}), 201

# ✅ Get all income records
@income_routes.route("", methods=["GET"])
@jwt_required()
def get_income():
    user_id = int(get_jwt_identity())
    income_records = Income.query.filter_by(user_id=user_id).all()
    return jsonify([income.to_dict() for income in income_records]), 200

# ✅ Get a single income
@income_routes.route("/<int:income_id>", methods=["GET"])
@jwt_required()
def get_income_entry(income_id):
    user_id = int(get_jwt_identity())
    income = Income.query.filter_by(id=income_id, user_id=user_id).first()

    if not income:
        return jsonify({"message": "Income record not found"}), 404

    return jsonify(income.to_dict()), 200

# ✅ Update income
@income_routes.route("/<int:income_id>", methods=["PUT"])
@jwt_required()
def update_income(income_id):
    user_id = int(get_jwt_identity())
    data = request.get_json()
    income = Income.query.filter_by(id=income_id, user_id=user_id).first()

    if not income:
        return jsonify({"message": "Income record not found"}), 404

    if "amount" in data:
        try:
            income.amount = Decimal(data["amount"])
        except ValueError:
            return jsonify({"msg": "Amount must be a valid number"}), 400

    income.category = data.get("category", income.category)
    income.description = data.get("description", income.description)
    db.session.commit()

    return jsonify({"message": "Income updated successfully", "income": income.to_dict()}), 200

# ✅ Delete income
@income_routes.route("/<int:income_id>", methods=["DELETE"])
@jwt_required()
def delete_income(income_id):
    user_id = int(get_jwt_identity())
    income = Income.query.filter_by(id=income_id, user_id=user_id).first()

    if not income:
        return jsonify({"message": "Income record not found"}), 404

    db.session.delete(income)
    db.session.commit()

    return jsonify({"message": "Income deleted successfully"}), 200
