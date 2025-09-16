// File: src/components/BudgetGoal.js
import React, { useState, useEffect } from "react";
import axios from "axios";
import "./BudgetGoal.css";

const BudgetGoal = () => {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [goal, setGoal] = useState(null);
  const token = localStorage.getItem("token");

  const handleSetGoal = async () => {
    try {
      await axios.post(
        "http://127.0.0.1:5000/api/set-budget-goal",
        { amount, description, month, year },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert(`🎯 Budget goal for ${month}/${year} set successfully!`);
      fetchGoal();
    } catch (error) {
      alert("⚠️ Failed to set budget goal.");
    }
  };

  const fetchGoal = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:5000/api/get-budget-goal", {
        params: { month, year },
        headers: { Authorization: `Bearer ${token}` },
      });

      setGoal(res.data);
    } catch (error) {
      setGoal(null);
    }
  };

  useEffect(() => {
    fetchGoal();
  }, [month, year]);

  return (
    <div className="budget-container">
      <h3>🎯 Set Your Monthly Budget Goal</h3>
      <input
        type="number"
        placeholder="Enter Goal Amount (KSH)"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        className="budget-input"
      />
      <input
        type="text"
        placeholder="Goal Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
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

      <button className="budget-button" onClick={handleSetGoal}>
        Set Goal
      </button>

      {goal && (
        <div className="goal-display">
          <h4>✅ Goal for {goal.month}/{goal.year}</h4>
          <p>Amount: KSH {goal.goal_amount}</p>
          <p>Description: {goal.description}</p>
        </div>
      )}
    </div>
  );
};

export default BudgetGoal;
