# File: app/services/ollama_service.py
import os
import json
import ollama
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional

class OllamaService:
    """Service for interacting with Ollama LLM for financial insights and chat."""
    
    def __init__(self, model_name: str = "llama3.2:3b", base_url: str = "http://localhost:11434"):
        """Initialize Ollama client with specified model."""
        self.model_name = os.getenv("OLLAMA_MODEL", model_name)
        self.base_url = os.getenv("OLLAMA_BASE_URL", base_url)
        self.client = ollama.Client(host=self.base_url)
        
    def _create_financial_context(self, user_data: Dict[str, Any]) -> str:
        """Create context string from user's financial data."""
        context_parts = []
        
        if "total_income" in user_data:
            context_parts.append(f"Total Income: KSH {user_data['total_income']:,.2f}")
        if "total_expenses" in user_data:
            context_parts.append(f"Total Expenses: KSH {user_data['total_expenses']:,.2f}")
        if "savings" in user_data:
            context_parts.append(f"Current Savings: KSH {user_data['savings']:,.2f}")
        if "categories" in user_data:
            context_parts.append("Spending by Category:")
            for category, amount in user_data["categories"].items():
                context_parts.append(f"  - {category}: KSH {amount:,.2f}")
        
        return "\n".join(context_parts)
    
    def chat_response(self, user_message: str, financial_context: Optional[Dict[str, Any]] = None) -> str:
        """Generate chatbot response for user query."""
        try:
            system_prompt = """You are a friendly financial assistant. Give helpful, concise advice in 2-3 sentences max. 
            Be encouraging and practical. If asked about specific amounts, use KSH currency."""
            
            messages = [{"role": "system", "content": system_prompt}]
            
            if financial_context:
                context_str = self._create_financial_context(financial_context)
                messages.append({
                    "role": "system", 
                    "content": f"User's current financial status:\n{context_str}"
                })
            
            messages.append({"role": "user", "content": user_message})
            
            response = self.client.chat(
                model=self.model_name,
                messages=messages,
                options={"temperature": 0.7, "max_tokens": 100}
            )
            
            return response["message"]["content"]
            
        except Exception as e:
            return f"I'm having trouble connecting to the AI service. Please try again later. (Error: {str(e)})"
    
    def analyze_spending_with_ai(self, spending_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate AI insights for spending analysis."""
        try:
            prompt = f"""Based on this financial data, provide a structured analysis:

{self._create_financial_context(spending_data)}

Format your response EXACTLY like this:

**Financial Health:** [Good/Fair/Needs Attention]

**Key Insights:**
• [One key insight about their spending]
• [One observation about their savings/income]

**Action Items:**
• [Specific actionable tip 1]
• [Specific actionable tip 2]

**What You're Doing Well:**
• [One positive behavior to encourage]

Keep each bullet point to 1 short sentence. Be encouraging and specific."""

            response = self.client.generate(
                model=self.model_name,
                prompt=prompt,
                options={"temperature": 0.6, "max_tokens": 200}
            )
            
            return {
                "analysis": response["response"],
                "generated_at": datetime.utcnow().isoformat()
            }
            
        except Exception as e:
            return {
                "analysis": "Unable to generate AI analysis at this time.",
                "error": str(e)
            }
    
    def generate_budget_recommendations(self, income: float, expenses: Dict[str, float], 
                                      savings_goal: Optional[float] = None) -> Dict[str, Any]:
        """Generate personalized budget recommendations using AI."""
        try:
            expense_breakdown = "\n".join([f"- {cat}: KSH {amt:,.2f}" for cat, amt in expenses.items()])
            
            prompt = f"""Provide structured budget advice:

Income: KSH {income:,.2f}
Expenses: {expense_breakdown}
Total Spent: KSH {sum(expenses.values()):,.2f}

Format your response EXACTLY like this:

**Budget Status:** [Brief assessment]

**Cost-Cutting Tips:**
• [Specific tip 1]
• [Specific tip 2]

**Savings Strategies:**
• [How to save more money]
• [Additional saving tip]

**Encouragement:**
• [One positive comment about their finances]

Keep each point to 1 sentence. Be specific and actionable."""

            response = self.client.generate(
                model=self.model_name,
                prompt=prompt,
                options={"temperature": 0.6, "max_tokens": 150}
            )
            
            return {
                "recommendations": response["response"],
                "income": income,
                "current_expenses": sum(expenses.values()),
                "suggested_savings": income * 0.20,  # Default 20% savings rate
                "generated_at": datetime.utcnow().isoformat()
            }
            
        except Exception as e:
            return {
                "recommendations": "Unable to generate budget recommendations.",
                "error": str(e)
            }
    
    def categorize_transaction(self, description: str, amount: float) -> str:
        """Use AI to categorize a transaction based on its description."""
        try:
            prompt = f"""Categorize the following transaction into one of these categories:
            Food & Dining, Transportation, Shopping, Entertainment, Bills & Utilities, 
            Healthcare, Education, Personal Care, Travel, Savings & Investment, Other
            
            Transaction: "{description}" for amount KSH {amount}
            
            Respond with only the category name, nothing else."""
            
            response = self.client.generate(
                model=self.model_name,
                prompt=prompt,
                options={"temperature": 0.3}
            )
            
            category = response["response"].strip()
            valid_categories = [
                "Food & Dining", "Transportation", "Shopping", "Entertainment", 
                "Bills & Utilities", "Healthcare", "Education", "Personal Care", 
                "Travel", "Savings & Investment", "Other"
            ]
            
            # Validate the response
            if category in valid_categories:
                return category
            else:
                return "Other"
                
        except Exception as e:
            return "Other"
    
    def check_connection(self) -> bool:
        """Check if Ollama service is available."""
        try:
            self.client.list()
            return True
        except Exception:
            return False