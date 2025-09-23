import React, { useState, useEffect } from "react";
import axios from "axios";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import CustomBudgetCreator from "./CustomBudgetCreator";
import "./AiBudgetTool.css";

const AiBudgetTool = () => {
  const [budgetData, setBudgetData] = useState(null);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(false);
  const [budgetGoal, setBudgetGoal] = useState("");
  const [timeframe, setTimeframe] = useState("monthly");
  const [budgetType, setBudgetType] = useState("balanced"); // balanced, aggressive, conservative
  const [activeView, setActiveView] = useState("ai-generated"); // ai-generated, custom-creator

  // Fetch user's financial data and generate AI budget
  const generateAIBudget = async () => {
    setLoading(true);
    try {
      // Get user's current financial data
      const insightsRes = await axios.get("http://127.0.0.1:5000/api/ai/ai-insights", {
        params: { timeframe }
      });
      
      setInsights(insightsRes.data);

      // Generate AI budget recommendations
      const budgetRes = await axios.get("http://127.0.0.1:5000/api/ai/budget-plan");
      
      // Create structured budget data
      const aiGeneratedBudget = createBudgetStructure(insightsRes.data, budgetRes.data);
      setBudgetData(aiGeneratedBudget);
      
    } catch (error) {
      console.error("Failed to generate AI budget:", error);
    }
    setLoading(false);
  };

  const createBudgetStructure = (insights, budget) => {
    const totalIncome = insights.total_income || 0;
    const currentExpenses = insights.total_expenses || 0;
    
    // AI-suggested budget allocations based on budget type
    const budgetAllocation = getBudgetAllocation(budgetType, totalIncome);
    
    return {
      totalIncome,
      currentExpenses,
      suggestedBudget: budgetAllocation,
      categories: insights.categories || {},
      savings: totalIncome - currentExpenses,
      aiRecommendations: budget.ai_recommendations || "No recommendations available"
    };
  };

  const getBudgetAllocation = (type, income) => {
    const allocations = {
      conservative: {
        "Housing & Utilities": income * 0.25,
        "Food & Dining": income * 0.15,
        "Transportation": income * 0.10,
        "Insurance & Healthcare": income * 0.10,
        "Savings & Emergency": income * 0.25,
        "Entertainment & Personal": income * 0.10,
        "Miscellaneous": income * 0.05
      },
      balanced: {
        "Housing & Utilities": income * 0.30,
        "Food & Dining": income * 0.15,
        "Transportation": income * 0.12,
        "Insurance & Healthcare": income * 0.08,
        "Savings & Emergency": income * 0.20,
        "Entertainment & Personal": income * 0.12,
        "Miscellaneous": income * 0.03
      },
      aggressive: {
        "Housing & Utilities": income * 0.35,
        "Food & Dining": income * 0.12,
        "Transportation": income * 0.10,
        "Insurance & Healthcare": income * 0.08,
        "Savings & Emergency": income * 0.15,
        "Entertainment & Personal": income * 0.15,
        "Miscellaneous": income * 0.05
      }
    };
    
    return allocations[type] || allocations.balanced;
  };

  useEffect(() => {
    generateAIBudget();
  }, [timeframe, budgetType]);

  // Chart data for visualization
  const pieChartData = budgetData ? 
    Object.entries(budgetData.suggestedBudget).map(([category, amount]) => ({
      name: category,
      value: Math.round(amount),
      percentage: ((amount / budgetData.totalIncome) * 100).toFixed(1)
    })) : [];

  const comparisonData = budgetData ? 
    Object.entries(budgetData.suggestedBudget).map(([category, suggested]) => {
      const current = budgetData.categories[category] || 0;
      return {
        category: category.replace(' & ', '\n& '),
        suggested: Math.round(suggested),
        current: Math.round(current),
        difference: Math.round(suggested - current)
      };
    }) : [];

  const COLORS = [
    '#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', 
    '#8dd1e1', '#d084d0', '#ffb347', '#87ceeb'
  ];

  return (
    <div className="ai-budget-tool">
      <div className="budget-header">
        <h2>🤖 AI Smart Budget Planner</h2>
        <p>Let AI analyze your finances and create a personalized budget plan</p>
        
        {/* Budget Tool Mode Selector */}
        <div className="budget-mode-selector">
          <button 
            className={`mode-btn ${activeView === "ai-generated" ? "active" : ""}`}
            onClick={() => setActiveView("ai-generated")}
          >
            🤖 AI Generated Budget
          </button>
          <button 
            className={`mode-btn ${activeView === "custom-creator" ? "active" : ""}`}
            onClick={() => setActiveView("custom-creator")}
          >
            🎯 Custom Budget Creator
          </button>
        </div>
      </div>

      {/* Conditional Content Based on Active View */}
      {activeView === "ai-generated" ? (
        <>
          {/* Budget Controls */}
          <div className="budget-controls">
        <div className="control-group">
          <label>Budget Style:</label>
          <div className="budget-type-selector">
            <button 
              className={`budget-type-btn ${budgetType === 'conservative' ? 'active' : ''}`}
              onClick={() => setBudgetType('conservative')}
            >
              🛡️ Conservative
            </button>
            <button 
              className={`budget-type-btn ${budgetType === 'balanced' ? 'active' : ''}`}
              onClick={() => setBudgetType('balanced')}
            >
              ⚖️ Balanced
            </button>
            <button 
              className={`budget-type-btn ${budgetType === 'aggressive' ? 'active' : ''}`}
              onClick={() => setBudgetType('aggressive')}
            >
              🚀 Aggressive
            </button>
          </div>
        </div>

        <div className="control-group">
          <label>Timeframe:</label>
          <select 
            value={timeframe} 
            onChange={(e) => setTimeframe(e.target.value)}
            className="timeframe-select"
          >
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>

        <button 
          className="generate-budget-btn" 
          onClick={generateAIBudget}
          disabled={loading}
        >
          {loading ? '🤖 Generating...' : '✨ Generate AI Budget'}
        </button>
      </div>

      {budgetData && (
        <div className="budget-dashboard">
          {/* Budget Overview Cards */}
          <div className="budget-overview">
            <div className="budget-card income">
              <div className="card-icon">💰</div>
              <div className="card-content">
                <h3>Total Income</h3>
                <p className="amount">KSH {budgetData.totalIncome.toLocaleString()}</p>
              </div>
            </div>
            
            <div className="budget-card expenses">
              <div className="card-icon">💸</div>
              <div className="card-content">
                <h3>Current Expenses</h3>
                <p className="amount">KSH {budgetData.currentExpenses.toLocaleString()}</p>
              </div>
            </div>
            
            <div className="budget-card savings">
              <div className="card-icon">🏦</div>
              <div className="card-content">
                <h3>Available for Budget</h3>
                <p className="amount">KSH {(budgetData.totalIncome - budgetData.currentExpenses).toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Charts Section */}
          <div className="budget-charts">
            <div className="chart-container">
              <h3>💡 AI Suggested Budget Allocation</h3>
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    outerRadius={120}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percentage }) => `${percentage}%`}
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`KSH ${value.toLocaleString()}`, 'Amount']} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-container">
              <h3>📊 Current vs Suggested Budget</h3>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="category" 
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    fontSize={11}
                  />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="current" fill="#ff7c7c" name="Current Spending" />
                  <Bar dataKey="suggested" fill="#82ca9d" name="AI Suggested" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Recommendations */}
          {budgetData.aiRecommendations && (
            <div className="ai-budget-recommendations">
              <h3>🎯 AI Budget Insights</h3>
              <div className="ai-response-formatted">
                {budgetData.aiRecommendations.split('\n').map((line, index) => {
                  if (line.trim() === '') return null;
                  
                  if (line.includes('•') || line.includes('*')) {
                    return <li key={index} className="ai-bullet-point">{line.replace(/[•*]/g, '').trim()}</li>;
                  } else if (line.includes('**') || line.includes(':')) {
                    return <h5 key={index} className="ai-section-header">{line.replace(/\*\*/g, '')}</h5>;
                  } else {
                    return <p key={index} className="ai-paragraph">{line}</p>;
                  }
                })}
              </div>
            </div>
          )}

          {/* Budget Actions */}
          <div className="budget-actions">
            <h3>🎯 Take Action</h3>
            <div className="action-buttons">
              <button className="action-btn primary">
                💾 Save This Budget
              </button>
              <button className="action-btn secondary">
                📧 Export Budget Plan
              </button>
              <button className="action-btn tertiary">
                🔄 Try Different Style
              </button>
            </div>
          </div>
        </div>
        )}

        {loading && (
          <div className="budget-loading">
            <div className="loading-spinner"></div>
            <p>🤖 AI is analyzing your finances and creating your personalized budget...</p>
          </div>
        )}
        </>
      ) : (
        <CustomBudgetCreator />
      )}
    </div>
  );
};

export default AiBudgetTool;