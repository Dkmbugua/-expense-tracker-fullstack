# models/__init__.py
from app.db import db

from app.models.user import User
from app.models.expenses import Expense
from app.models.income import Income
from app.models.budget_goal import BudgetGoal
from app.models.subscription import Subscription
