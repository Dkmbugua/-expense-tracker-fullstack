import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { PieChart, Pie, Tooltip, Cell, ResponsiveContainer, Legend } from "recharts";
import "./AiInsights.css";

const AiInsights = () => {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState([]);
  const [insights, setInsights] = useState(null);  // ✅ Used in AI Insights Section
  const [budgetPlan, setBudgetPlan] = useState(null);
  const [budgetGoal, setBudgetGoal] = useState(null);
  const [goalAmount, setGoalAmount] = useState("");
  const [goalDescription, setGoalDescription] = useState("");
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  // Token is handled automatically by axios interceptors

  // ✅ Fetch AI Insights
  const fetchInsights = useCallback(async () => {
    try {
      const res = await axios.get("http://127.0.0.1:5000/api/ai-insights", {
        // Headers handled automatically
      });
      setInsights(res.data);
    } catch (error) {
      console.error("Failed to fetch insights:", error);
    }
  }, []);

  // ✅ Fetch AI Budget Plan
  const fetchBudgetPlan = useCallback(async () => {
    try {
      const res = await axios.get("http://127.0.0.1:5000/api/budget-plan", {
        // Headers handled automatically
      });
      setBudgetPlan(res.data);
    } catch (error) {
      console.error("Failed to fetch budget plan:", error);
    }
  }, []);

  // ✅ Fetch Budget Goal
  const fetchBudgetGoal = useCallback(async () => {
    try {
      const res = await axios.get("http://127.0.0.1:5000/api/get-budget-goal", {
        params: { month, year },
        // Headers handled automatically
      });
      setBudgetGoal(res.data);
    } catch (error) {
      setBudgetGoal(null);
    }
  }, [month, year]);

  useEffect(() => {
    fetchInsights();
    fetchBudgetPlan();
    fetchBudgetGoal();
  }, [fetchInsights, fetchBudgetPlan, fetchBudgetGoal]);

  // ✅ Set Budget Goal
  const handleSetGoal = async () => {
    if (!goalAmount || !goalDescription) {
      return alert("Please enter goal amount and description.");
    }

    try {
      await axios.post(
        "http://127.0.0.1:5000/api/set-budget-goal",
        { amount: goalAmount, description: goalDescription, month, year },
        // Headers handled automatically
      );

      alert(`🎯 Budget goal for ${month}/${year} set successfully!`);
      fetchBudgetGoal();
    } catch (error) {
      alert("⚠️ Failed to set budget goal.");
    }
  };

  // ✅ Chatbot Function
  const handleSend = async () => {
    if (!prompt.trim()) return alert("Enter a question.");

    setMessages((prev) => [...prev, { text: prompt, sender: "user" }]);
    setPrompt("");

    try {
      const res = await axios.post(
        "http://127.0.0.1:5000/api/chat",
        { message: prompt },
        { headers: { "Content-Type": "application/json" } }
      );

      setMessages((prev) => [...prev, { text: res.data.response, sender: "bot" }]);
    } catch (error) {
      setMessages((prev) => [...prev, { text: "Error fetching response!", sender: "bot" }]);
    }
  };

  // ✅ Pie Chart Data
  const budgetData = budgetPlan
    ? [
        { name: "🏠 Needs (50%)", value: Math.round(budgetPlan.budget_plan["Needs (50%)"]) },
        { name: "🎉 Wants (30%)", value: Math.round(budgetPlan.budget_plan["Wants (30%)"]) },
        { name: "💰 Savings (20%)", value: Math.round(budgetPlan.budget_plan["Savings (20%)"]) },
      ]
    : [];

  const COLORS = ["#28a745", "#ffc107", "#17a2b8"];

  return (
    <div className="ai-container">
      <h2>🤖 AI Financial Insights & Budgeting</h2>

      <button className="ai-button" onClick={fetchInsights}>Get AI Insights</button>
      <button className="ai-button" onClick={fetchBudgetPlan}>Get Budget Plan</button>

      {/* ✅ AI Insights Section */}
      {insights && (
        <div className="insights">
          <h3>{insights.greeting}</h3>
          <p>💰 Income: KSH {insights.total_income}</p>
          <p>📉 Expenses: KSH {insights.total_expenses}</p>
          <p>🏆 Top Category: {insights.top_category}</p>
          <p>💡 Advice: {insights.advice}</p>
        </div>
      )}

      {/* ✅ Budget Goal Section */}
      <div className="budget-goal">
        <h3>🎯 Set Your Budget Goal</h3>
        <input
          type="number"
          placeholder="Enter Goal Amount (KSH)"
          value={goalAmount}
          onChange={(e) => setGoalAmount(e.target.value)}
          className="budget-input"
        />
        <input
          type="text"
          placeholder="Goal Description"
          value={goalDescription}
          onChange={(e) => setGoalDescription(e.target.value)}
          className="budget-input"
        />
        <div className="select-container">
          <select value={month} onChange={(e) => setMonth(e.target.value)} className="budget-input">
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>{`Month ${m}`}</option>
            ))}
          </select>

          <select value={year} onChange={(e) => setYear(e.target.value)} className="budget-input">
            {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        <button className="budget-button" onClick={handleSetGoal}>Set Goal</button>

        {budgetGoal && (
          <div className="goal-display">
            <h4>✅ Goal for {budgetGoal.month}/{budgetGoal.year}</h4>
            <p>Amount: KSH {budgetGoal.amount}</p>
            <p>Description: {budgetGoal.description}</p>
          </div>
        )}
      </div>

      {/* ✅ AI Budget Plan Section */}
      {budgetPlan && (
        <div className="budget-plan">
          <h3>{budgetPlan.greeting}</h3>
          <p>💰 Total Income: KSH {budgetPlan.total_income}</p>
          <p>📉 Total Expenses: KSH {budgetPlan.total_expenses}</p>

          <h4>Recommended Budget Allocation</h4>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={budgetData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
                label={({ name, value }) => `${name}: KSH ${value}`}
              >
                {budgetData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* ✅ AI Chatbot Section */}
      <h3>💬 Chat with AI</h3>
      <div className="chat-box">
        {messages.map((msg, index) => (
          <p key={index} className={msg.sender}>{msg.text}</p>
        ))}
      </div>

      <input type="text" placeholder="Ask AI about savings, budgeting..." value={prompt} onChange={(e) => setPrompt(e.target.value)} />
      <button className="ai-button" onClick={handleSend}>Send</button>
    </div>
  );
};

export default AiInsights;
