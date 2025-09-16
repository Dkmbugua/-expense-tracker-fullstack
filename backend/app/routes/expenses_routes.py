from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.expenses import Expense
from app.db import db
from datetime import datetime

expenses_routes = Blueprint("expenses_routes", __name__)

# ✅ Create an expense
@expenses_routes.route("", methods=["POST"])
@jwt_required()
def add_expense():
    user_id = int(get_jwt_identity())
    data = request.get_json()

    required_fields = ["category", "amount"]
    missing = [field for field in required_fields if not data.get(field)]
    if missing:
        return jsonify({"msg": f"Missing required fields: {', '.join(missing)}"}), 422

    try:
        amount = float(data.get("amount", 0))
    except (ValueError, TypeError):
        return jsonify({"msg": "Amount must be a valid number"}), 400

    try:
        date = datetime.fromisoformat(data.get("date").replace("Z", "")) if data.get("date") else datetime.utcnow()
    except Exception:
        return jsonify({"msg": "Invalid date format"}), 400

    expense = Expense(
        category=data["category"],
        amount=amount,
        description=data.get("description", ""),
        date=date,
        user_id=user_id
    )

    db.session.add(expense)
    db.session.commit()
    return jsonify({"msg": "Expense added", "id": expense.id}), 201

# ✅ Retrieve all expenses
@expenses_routes.route("", methods=["GET"])
@jwt_required()
def get_expenses():
    user_id = int(get_jwt_identity())
    expenses = Expense.query.filter_by(user_id=user_id).all()
    return jsonify([expense.to_dict() for expense in expenses]), 200

# ✅ Retrieve a single expense
@expenses_routes.route("/<int:expense_id>", methods=["GET"])
@jwt_required()
def get_expense(expense_id):
    user_id = int(get_jwt_identity())
    expense = Expense.query.filter_by(id=expense_id, user_id=user_id).first()

    if not expense:
        return jsonify({"message": "Expense not found"}), 404

    return jsonify(expense.to_dict()), 200

# ✅ Update an expense
@expenses_routes.route("/<int:expense_id>", methods=["PUT"])
@jwt_required()
def update_expense(expense_id):
    user_id = int(get_jwt_identity())
    data = request.get_json()
    expense = Expense.query.filter_by(id=expense_id, user_id=user_id).first()

    if not expense:
        return jsonify({"message": "Expense not found"}), 404

    if "amount" in data:
        try:
            expense.amount = float(data["amount"])
        except ValueError:
            return jsonify({"msg": "Amount must be a valid number"}), 400

    expense.category = data.get("category", expense.category)
    expense.description = data.get("description", expense.description)
    db.session.commit()

    return jsonify({"message": "Expense updated successfully", "expense": expense.to_dict()}), 200

# ✅ Delete an expense
@expenses_routes.route("/<int:expense_id>", methods=["DELETE"])
@jwt_required()
def delete_expense(expense_id):
    user_id = int(get_jwt_identity())
    expense = Expense.query.filter_by(id=expense_id, user_id=user_id).first()

    if not expense:
        return jsonify({"message": "Expense not found"}), 404

    db.session.delete(expense)
    db.session.commit()

    return jsonify({"message": "Expense deleted successfully"}), 200
