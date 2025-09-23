from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.services.ai_service import (
    analyze_spending, 
    chatbot_response, 
    generate_budget_plan,
    categorize_transaction
)
from app.db import db
from app.models.budget_goal import BudgetGoal  # Import BudgetGoal model

ai_routes = Blueprint("ai_routes", __name__)

# ✅ AI Insights Route
@ai_routes.route("/ai-insights", methods=["GET", "POST"])
@jwt_required()
def ai_insights():
    """Handles AI financial analysis with Ollama-powered insights."""
    user_id = get_jwt_identity()

    if request.method == "GET":
        timeframe = request.args.get("timeframe", "monthly")
        insights = analyze_spending(user_id, timeframe)
        return jsonify(insights), 200

    elif request.method == "POST":
        data = request.get_json()
        prompt_text = data.get("prompt", "")
        timeframe = data.get("timeframe", "monthly")

        insights = analyze_spending(user_id, timeframe, prompt_text)
        return jsonify(insights), 200

# ✅ AI Chatbot Route
@ai_routes.route("/chat", methods=["POST"])
@jwt_required(optional=True)
def chat():
    """Handles chatbot responses with optional user context."""
    data = request.get_json()
    user_input = data.get("message", "")

    if not user_input:
        return jsonify({"error": "Message is required!"}), 400

    # Get user ID if authenticated
    user_id = get_jwt_identity()
    
    response = chatbot_response(user_input, user_id)
    return jsonify({"response": response}), 200

# ✅ AI Budget Plan Route
@ai_routes.route("/budget-plan", methods=["GET"])
@jwt_required()
def budget_plan():
    """Generates budget recommendations using the 50/30/20 rule."""
    user_id = get_jwt_identity()
    budget = generate_budget_plan(user_id)
    return jsonify(budget), 200

# ✅ Set Budget Goal Route
@ai_routes.route("/set-budget-goal", methods=["POST"])
@jwt_required()
def set_budget_goal():
    """Set a budget goal for a specific month and year."""
    user_id = get_jwt_identity()
    data = request.json

    amount = data.get("amount")
    description = data.get("description")
    month = data.get("month")
    year = data.get("year")

    if not amount or not description or not month or not year:
        return jsonify({"error": "All fields are required"}), 400

    try:
        existing_goal = BudgetGoal.query.filter_by(user_id=user_id, month=month, year=year).first()
        if existing_goal:
            existing_goal.amount = amount
            existing_goal.description = description
        else:
            new_goal = BudgetGoal(user_id=user_id, amount=amount, description=description, month=month, year=year)
            db.session.add(new_goal)

        db.session.commit()
        return jsonify({"message": "Budget goal set successfully!"}), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Failed to set budget goal: {str(e)}"}), 500

# ✅ Get Budget Goal Route
@ai_routes.route("/get-budget-goal", methods=["GET"])
@jwt_required()
def get_budget_goal():
    """Fetch the user's budget goal for a specific month and year."""
    user_id = get_jwt_identity()
    month = request.args.get("month", type=int)
    year = request.args.get("year", type=int)

    if not month or not year:
        return jsonify({"error": "Month and year are required"}), 400

    budget_goal = BudgetGoal.query.filter_by(user_id=user_id, month=month, year=year).first()

    if not budget_goal:
        return jsonify({"message": "No budget goal set for this month."}), 404

    return jsonify({
        "amount": budget_goal.amount,
        "description": budget_goal.description,
        "month": budget_goal.month,
        "year": budget_goal.year
    }), 200

# ✅ AI Transaction Categorization Route
@ai_routes.route("/categorize-transaction", methods=["POST"])
@jwt_required()
def ai_categorize_transaction():
    """Use AI to categorize a transaction based on description."""
    data = request.get_json()
    description = data.get("description", "")
    amount = data.get("amount", 0)
    
    if not description:
        return jsonify({"error": "Transaction description is required"}), 400
    
    category = categorize_transaction(description, amount)
    return jsonify({"category": category}), 200

# ✅ Custom Percentage Budget Creator Route
@ai_routes.route("/create-custom-budget", methods=["POST"])
@jwt_required()
def create_custom_budget():
    """Create a custom budget based on user-defined percentages."""
    user_id = get_jwt_identity()
    data = request.get_json()
    
    income = data.get("income", 0)
    percentages = data.get("percentages", {})
    future_goals = data.get("future_goals", [])
    
    if not income or not percentages:
        return jsonify({"error": "Income and percentages are required"}), 400
    
    try:
        # Calculate budget allocations
        budget_breakdown = {}
        total_percentage = 0
        
        for category, percentage in percentages.items():
            amount = (income * percentage) / 100
            budget_breakdown[category] = {
                "percentage": percentage,
                "amount": amount,
                "monthly_amount": amount if data.get("timeframe") == "monthly" else amount / 12
            }
            total_percentage += percentage
        
        # Validate total percentage
        if total_percentage > 100:
            return jsonify({"error": "Total percentages cannot exceed 100%"}), 400
        
        # Add remaining percentage to savings if not 100%
        if total_percentage < 100:
            remaining = 100 - total_percentage
            remaining_amount = (income * remaining) / 100
            budget_breakdown["Unallocated/Extra Savings"] = {
                "percentage": remaining,
                "amount": remaining_amount,
                "monthly_amount": remaining_amount if data.get("timeframe") == "monthly" else remaining_amount / 12
            }
        
        # Get AI recommendations for the custom budget
        ai_feedback = get_ai_budget_feedback(income, budget_breakdown, future_goals)
        
        return jsonify({
            "budget_breakdown": budget_breakdown,
            "total_income": income,
            "total_allocated_percentage": total_percentage,
            "ai_feedback": ai_feedback,
            "future_goals": future_goals
        }), 200
        
    except Exception as e:
        return jsonify({"error": f"Failed to create custom budget: {str(e)}"}), 500

def get_ai_budget_feedback(income, budget_breakdown, future_goals):
    """Get AI feedback on the custom budget allocation."""
    from app.services.ollama_service import OllamaService
    
    try:
        ollama_service = OllamaService()
        
        # Prepare budget summary for AI
        budget_summary = "\n".join([
            f"- {category}: {data['percentage']}% (KSH {data['amount']:,.2f})"
            for category, data in budget_breakdown.items()
        ])
        
        goals_summary = "\n".join([f"- {goal}" for goal in future_goals]) if future_goals else "No specific goals mentioned"
        
        prompt = f"""Review this custom budget allocation and provide feedback:

Income: KSH {income:,.2f}
Budget Allocation:
{budget_summary}

Future Goals:
{goals_summary}

Provide structured feedback:

**Budget Assessment:** [Good/Needs Adjustment/Risky]

**Strengths:**
• [What's good about this allocation]
• [Positive aspects]

**Suggestions:**
• [Specific improvements]
• [Better allocation ideas]

**Goal Alignment:**
• [How well budget supports future goals]

Keep each point concise and actionable."""
        
        response = ollama_service.client.generate(
            model=ollama_service.model_name,
            prompt=prompt,
            options={"temperature": 0.6, "max_tokens": 250}
        )
        
        return response["response"]
        
    except Exception as e:
        return f"AI feedback unavailable: {str(e)}"
