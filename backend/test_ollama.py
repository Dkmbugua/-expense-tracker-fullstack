#!/usr/bin/env python3
"""Test script for Ollama integration"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.services.ollama_service import OllamaService

def test_ollama_connection():
    """Test basic Ollama connection and functionality"""
    print("🔄 Testing Ollama connection...")
    
    try:
        service = OllamaService()
        
        # Test connection
        if service.check_connection():
            print("✅ Ollama connection successful!")
        else:
            print("❌ Cannot connect to Ollama")
            return False
        
        # Test chat response
        print("\n🔄 Testing chat response...")
        response = service.chat_response("What is a good tip for saving money?")
        print(f"💬 Chat Response: {response[:100]}...")
        
        # Test transaction categorization
        print("\n🔄 Testing transaction categorization...")
        category = service.categorize_transaction("Lunch at restaurant", 25.50)
        print(f"🏷️  Category for 'Lunch at restaurant': {category}")
        
        # Test spending analysis
        print("\n🔄 Testing spending analysis...")
        sample_data = {
            "total_income": 5000,
            "total_expenses": 3000,
            "savings": 2000,
            "categories": {"Food": 1000, "Transport": 500, "Entertainment": 300}
        }
        analysis = service.analyze_spending_with_ai(sample_data)
        print(f"📊 Analysis: {analysis.get('analysis', 'No analysis')[:100]}...")
        
        print("\n✅ All tests passed! Ollama integration is working correctly.")
        return True
        
    except Exception as e:
        print(f"❌ Error testing Ollama: {str(e)}")
        return False

if __name__ == "__main__":
    test_ollama_connection()