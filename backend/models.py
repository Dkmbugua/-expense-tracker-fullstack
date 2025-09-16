# models.py - Aggregated imports for all models
# This ensures all models are registered with SQLAlchemy

from app.models.user import User
from app.models.expenses import Expense
from app.models.income import Income
from app.models.budget_goal import BudgetGoal
from app.models.subscription import Subscription

# Export all models for easy import
__all__ = ['User', 'Expense', 'Income', 'BudgetGoal', 'Subscription']