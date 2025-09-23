import React, { useState } from "react";
import axios from "axios";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import "./CustomBudgetCreator.css";

const CustomBudgetCreator = () => {
  const [income, setIncome] = useState("");
  const [timeframe, setTimeframe] = useState("monthly");
  const [categories, setCategories] = useState({
    "Housing & Rent": 30,
    "Food & Dining": 15,
    "Transportation": 10,
    "Savings": 20,
    "Entertainment": 10,
    "Utilities": 8,
    "Healthcare": 5,
    "Shopping": 2
  });
  const [futureGoals, setFutureGoals] = useState([]);
  const [newGoal, setNewGoal] = useState("");
  const [budgetResult, setBudgetResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // Add new future goal
  const addGoal = () => {
    if (newGoal.trim() && !futureGoals.includes(newGoal.trim())) {
      setFutureGoals([...futureGoals, newGoal.trim()]);
      setNewGoal("");
    }
  };

  // Remove goal
  const removeGoal = (goalToRemove) => {
    setFutureGoals(futureGoals.filter(goal => goal !== goalToRemove));
  };

  // Update category percentage
  const updateCategory = (category, percentage) => {
    setCategories(prev => ({
      ...prev,
      [category]: Math.max(0, Math.min(100, percentage))
    }));
  };

  // Add new category
  const addCategory = () => {
    const categoryName = prompt("Enter category name:");
    if (categoryName && !categories[categoryName]) {
      setCategories(prev => ({
        ...prev,
        [categoryName]: 0
      }));
    }
  };

  // Remove category
  const removeCategory = (category) => {
    const newCategories = { ...categories };
    delete newCategories[category];
    setCategories(newCategories);
  };

  // Calculate total percentage
  const totalPercentage = Object.values(categories).reduce((sum, val) => sum + val, 0);

  // Generate custom budget
  const generateCustomBudget = async () => {
    if (!income || income <= 0) {
      alert("Please enter a valid income amount");
      return;
    }

    if (totalPercentage > 100) {
      alert("Total percentages cannot exceed 100%");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post("http://127.0.0.1:5000/api/create-custom-budget", {
        income: parseFloat(income),
        percentages: categories,
        future_goals: futureGoals,
        timeframe: timeframe
      });

      setBudgetResult(response.data);
    } catch (error) {
      console.error("Error creating custom budget:", error);
      alert("Failed to create custom budget. Please try again.");
    }
    setLoading(false);
  };

  // Chart data
  const chartData = Object.entries(categories).map(([category, percentage]) => ({
    name: category,
    value: percentage,
    amount: (parseFloat(income) || 0) * percentage / 100
  }));

  const COLORS = [
    '#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', 
    '#8dd1e1', '#d084d0', '#ffb347', '#87ceeb'
  ];

  return (
    <div className="custom-budget-creator">
      <div className="budget-creator-header">
        <h2>🎯 Custom Budget Creator</h2>
        <p>Design your perfect budget with custom percentages and get AI feedback</p>
      </div>

      <div className="budget-creator-content">
        {/* Income and Timeframe */}
        <div className="income-section">
          <div className="input-group">
            <label>Income Amount (KSH):</label>
            <input
              type="number"
              value={income}
              onChange={(e) => setIncome(e.target.value)}
              placeholder="Enter your income"
              className="income-input"
            />
          </div>
          
          <div className="input-group">
            <label>Timeframe:</label>
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              className="timeframe-select"
            >
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
        </div>

        {/* Categories and Percentages */}
        <div className="categories-section">
          <div className="section-header">
            <h3>💰 Budget Categories</h3>
            <div className="total-percentage">
              Total: {totalPercentage}% 
              <span className={totalPercentage > 100 ? "over-budget" : "within-budget"}>
                {totalPercentage > 100 ? " (Over 100%!)" : totalPercentage < 100 ? ` (${100 - totalPercentage}% remaining)` : " (Perfect!)"}
              </span>
            </div>
          </div>

          <div className="categories-grid">
            {Object.entries(categories).map(([category, percentage]) => (
              <div key={category} className="category-item">
                <div className="category-header">
                  <span className="category-name">{category}</span>
                  <button 
                    onClick={() => removeCategory(category)}
                    className="remove-category-btn"
                    title="Remove category"
                  >
                    ×
                  </button>
                </div>
                
                <div className="percentage-control">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={percentage}
                    onChange={(e) => updateCategory(category, parseInt(e.target.value))}
                    className="percentage-slider"
                  />
                  <div className="percentage-inputs">
                    <input
                      type="number"
                      value={percentage}
                      onChange={(e) => updateCategory(category, parseInt(e.target.value) || 0)}
                      className="percentage-input"
                      min="0"
                      max="100"
                    />
                    <span>%</span>
                  </div>
                </div>
                
                <div className="amount-display">
                  KSH {((parseFloat(income) || 0) * percentage / 100).toLocaleString()}
                </div>
              </div>
            ))}
            
            <button onClick={addCategory} className="add-category-btn">
              + Add Category
            </button>
          </div>
        </div>

        {/* Future Goals */}
        <div className="goals-section">
          <h3>🎯 Future Financial Goals</h3>
          <div className="goals-input">
            <input
              type="text"
              value={newGoal}
              onChange={(e) => setNewGoal(e.target.value)}
              placeholder="Enter a financial goal (e.g., Buy a car, Emergency fund)"
              className="goal-input"
              onKeyPress={(e) => e.key === 'Enter' && addGoal()}
            />
            <button onClick={addGoal} className="add-goal-btn">Add Goal</button>
          </div>
          
          <div className="goals-list">
            {futureGoals.map((goal, index) => (
              <div key={index} className="goal-item">
                <span>{goal}</span>
                <button onClick={() => removeGoal(goal)} className="remove-goal-btn">×</button>
              </div>
            ))}
          </div>
        </div>

        {/* Budget Visualization */}
        {income && (
          <div className="budget-visualization">
            <h3>📊 Budget Visualization</h3>
            <div className="chart-and-summary">
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}%`}
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value, name) => [`${value}%`, name]} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              
              <div className="budget-summary">
                <h4>Budget Summary</h4>
                {Object.entries(categories).map(([category, percentage]) => (
                  <div key={category} className="summary-item">
                    <span className="category">{category}:</span>
                    <span className="amount">KSH {((parseFloat(income) || 0) * percentage / 100).toLocaleString()}</span>
                    <span className="percentage">({percentage}%)</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Generate Button */}
        <div className="generate-section">
          <button 
            onClick={generateCustomBudget}
            disabled={loading || !income || totalPercentage > 100}
            className="generate-budget-btn"
          >
            {loading ? "🤖 Getting AI Feedback..." : "✨ Create Budget & Get AI Feedback"}
          </button>
        </div>

        {/* Budget Result */}
        {budgetResult && (
          <div className="budget-result">
            <h3>🎉 Your Custom Budget is Ready!</h3>
            
            <div className="budget-overview">
              <div className="overview-stats">
                <div className="stat-item">
                  <span className="stat-label">Total Income:</span>
                  <span className="stat-value">KSH {budgetResult.total_income.toLocaleString()}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Allocated:</span>
                  <span className="stat-value">{budgetResult.total_allocated_percentage}%</span>
                </div>
              </div>
            </div>

            {/* AI Feedback */}
            {budgetResult.ai_feedback && (
              <div className="ai-feedback-section">
                <h4>🤖 AI Budget Analysis</h4>
                <div className="ai-response-formatted">
                  {budgetResult.ai_feedback.split('\n').map((line, index) => {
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
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomBudgetCreator;