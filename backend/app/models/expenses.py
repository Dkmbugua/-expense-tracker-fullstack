from app.db import db
from sqlalchemy.orm import relationship
from datetime import datetime
from decimal import Decimal
from sqlalchemy.orm import validates

class Expense(db.Model):
    __tablename__ = "expenses"
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    category = db.Column(db.String(50), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    description = db.Column(db.String(200))
    date = db.Column(db.DateTime, default=datetime.utcnow)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    is_deleted = db.Column(db.Boolean, default=False)
    deleted_at = db.Column(db.DateTime, nullable=True)

    # Indexes for better query performance
    __table_args__ = (
        db.Index('idx_expenses_user_id', 'user_id'),
        db.Index('idx_expenses_category', 'category'),
        db.Index('idx_expenses_date', 'date'),
    )

    @validates('amount')
    def validate_amount(self, key, amount):
        """Validate that amount is positive"""
        if amount <= 0:
            raise ValueError("Amount must be positive")
        return amount

    @validates('category')
    def validate_category(self, key, category):
        """Validate expense category - allow any non-empty string"""
        if not category or not category.strip():
            raise ValueError("Category cannot be empty")
        return category.strip()

    def soft_delete(self):
        """Soft delete the expense"""
        self.is_deleted = True
        self.deleted_at = datetime.utcnow()

    def __repr__(self):
        return f'<Expense {self.category}: {self.amount}>'

    def to_dict(self):
        """Convert model instance to dictionary for easy JSON response"""
        return {
            "id": self.id,
            "user_id": self.user_id,
            "category": self.category,
            "amount": self.amount,
            "description": self.description,
            "date": self.date.isoformat() if self.date else None,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
            "is_deleted": self.is_deleted,
            "deleted_at": self.deleted_at.isoformat() if self.deleted_at else None
        }
