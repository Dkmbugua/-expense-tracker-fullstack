# File: app/services/ai_service.py
import os
import base64
import io
import matplotlib.pyplot as plt
from flask import jsonify
from sqlalchemy import func, and_
from app.db import db
from datetime import datetime, timedelta
from app.models.expenses import Expense
from app.models.income import Income
from app.models.user import User
from app.models.budget_goal import BudgetGoal
from app.services.ollama_service import OllamaService

# Initialize Ollama service
ollama_service = OllamaService()

def chatbot_response(user_input, user_id=None):
    """Fetch chatbot response based on user input using Ollama"""
    financial_context = None
    
    # If user is authenticated, include their financial context
    if user_id:
        user = User.query.get(user_id)
        if user:
            # Get basic financial data for context
            expenses = Expense.query.filter_by(user_id=user_id).all()
            incomes = Income.query.filter_by(user_id=user_id).all()
            
            total_income = sum(inc.amount for inc in incomes)
            total_expenses = sum(exp.amount for exp in expenses)
            
            category_spend = {}
            for exp in expenses:
                category_spend[exp.category] = category_spend.get(exp.category, 0) + exp.amount
            
            financial_context = {
                "user_name": user.username,
                "total_income": total_income,
                "total_expenses": total_expenses,
                "savings": total_income - total_expenses,
                "categories": category_spend
            }
    
    return ollama_service.chat_response(user_input, financial_context)

def analyze_spending(user_id, timeframe="monthly", ai_prompt=None):
    """Analyze user spending trends for a given timeframe with AI insights"""
    now = datetime.utcnow()
    timeframes = {
        "daily": now - timedelta(days=1),
        "weekly": now - timedelta(days=7),
        "monthly": now - timedelta(days=30),
    }
    start_time = timeframes.get(timeframe, now - timedelta(days=30))

    user = User.query.get(user_id)
    user_name = user.username if user else "User"

    expenses = Expense.query.filter(Expense.user_id == user_id, Expense.date >= start_time).all()
    incomes = Income.query.filter(Income.user_id == user_id, Income.date >= start_time).all()

    if not expenses and not incomes:
        return {
            "greeting": f"Hello {user_name}, no transactions found for {timeframe}.",
            "chart": None,
            "ai_insights": None
        }

    total_spent = sum(exp.amount for exp in expenses)
    total_earned = sum(inc.amount for inc in incomes)
    savings = total_earned - total_spent

    category_spend = {}
    for exp in expenses:
        category_spend[exp.category] = category_spend.get(exp.category, 0) + exp.amount

    if not category_spend:
        category_spend = {"No transactions": 0}

    top_category = max(category_spend, key=category_spend.get) if category_spend else "None"

    # Generate Expense Breakdown Chart
    img = io.BytesIO()
    plt.figure(figsize=(8, 4))
    plt.bar(category_spend.keys(), category_spend.values(), color='blue')
    plt.xlabel("Categories")
    plt.ylabel("Spending (KSH)")
    plt.title("Expense Breakdown")
    plt.xticks(rotation=45)
    plt.tight_layout()
    plt.savefig(img, format='png')
    img.seek(0)
    encoded_img = base64.b64encode(img.getvalue()).decode('utf-8')
    plt.close()

    # Prepare data for AI analysis
    spending_data = {
        "total_income": total_earned,
        "total_expenses": total_spent,
        "savings": savings,
        "categories": category_spend,
        "timeframe": timeframe,
        "top_category": top_category
    }
    
    # Get AI insights
    try:
        ai_analysis = ollama_service.analyze_spending_with_ai(spending_data)
        ai_insights_text = ai_analysis.get("analysis", "AI insights not available at the moment.")
    except Exception as e:
        print(f"Error generating AI insights: {e}")
        ai_insights_text = f"AI analysis is temporarily unavailable. Here's a basic overview: You've spent KSH {total_spent:,.2f} and earned KSH {total_earned:,.2f} this {timeframe}."

    return {
        "greeting": f"Hello {user_name}, here's your financial breakdown:",
        "total_income": total_earned,
        "total_expenses": total_spent,
        "savings": savings,
        "top_category": top_category,
        "chart": f"data:image/png;base64,{encoded_img}",
        "ai_insights": ai_insights_text,
        "categories": category_spend
    }

def generate_budget_plan(user_id):
    """Generate budget recommendations using AI-powered analysis"""
    user = User.query.get(user_id)
    user_name = user.username if user else "User"

    # Retrieve user income and expenses
    incomes = Income.query.filter(Income.user_id == user_id).all()
    expenses = Expense.query.filter(Expense.user_id == user_id).all()

    total_income = sum(inc.amount for inc in incomes)
    total_expenses = sum(exp.amount for exp in expenses)
    savings = total_income - total_expenses

    if total_income == 0:
        return {"message": "No income found! Please add income data."}

    # Get expense breakdown by category
    category_expenses = {}
    for exp in expenses:
        category_expenses[exp.category] = category_expenses.get(exp.category, 0) + exp.amount

    # Get latest budget goal if exists
    latest_goal = BudgetGoal.query.filter_by(user_id=user_id).order_by(BudgetGoal.id.desc()).first()
    savings_goal = latest_goal.amount if latest_goal else None

    # Get AI recommendations
    ai_recommendations = ollama_service.generate_budget_recommendations(
        income=total_income,
        expenses=category_expenses,
        savings_goal=savings_goal
    )

    # Basic 50/30/20 calculation for comparison
    needs_budget = total_income * 0.50
    wants_budget = total_income * 0.30
    savings_budget = total_income * 0.20

    return {
        "greeting": f"Hello {user_name}, here's your personalized budget plan:",
        "total_income": total_income,
        "total_expenses": total_expenses,
        "current_savings": savings,
        "budget_plan": {
            "Needs (50%)": needs_budget,
            "Wants (30%)": wants_budget,
            "Savings (20%)": savings_budget
        },
        "ai_recommendations": ai_recommendations.get("recommendations", ""),
        "expense_breakdown": category_expenses
    }

def set_budget_goal(user_id, amount, description, month, year):
    """Save a user's budget goal for a specific month."""
    user = User.query.get(user_id)
    if not user:
        return jsonify({"message": "User not found"}), 404

    try:
        goal = BudgetGoal(user_id=user_id, amount=amount, description=description, month=month, year=year)
        db.session.add(goal)
        db.session.commit()
        return jsonify({"message": "Budget goal set successfully!"}), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Database error: {str(e)}"}), 500

def get_budget_goal(user_id, month, year):
    """Retrieve user's budget goal for a specific month."""
    goal = BudgetGoal.query.filter_by(user_id=user_id, month=month, year=year).first()
    if not goal:
        return jsonify({"message": f"No budget goal set for {month}/{year}."}), 404

    return {
        "goal_amount": goal.amount,
        "description": goal.description,
        "month": goal.month,
        "year": goal.year
    }

def track_budget_progress(user_id):
    """Check how much of the budget goal has been reached."""
    goal = BudgetGoal.query.filter_by(user_id=user_id).order_by(BudgetGoal.id.desc()).first()
    if not goal:
        return {"message": "No budget goal found"}

    incomes = Income.query.filter_by(user_id=user_id).all()
    total_income = sum(inc.amount for inc in incomes)

    progress_percentage = (total_income / goal.amount) * 100 if goal.amount > 0 else 0

    return {
        "goal_amount": goal.amount,
        "current_savings": total_income,
        "progress": round(progress_percentage, 2)
    }

def categorize_transaction(description, amount):
    """Use AI to automatically categorize a transaction."""
    return ollama_service.categorize_transaction(description, amount)