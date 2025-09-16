import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import ExpensesChart from "./ExpensesChart";
import EditTransaction from "./EditTransaction";
import {
  FaMoneyBill,
  FaWallet,
  FaChartLine,
  FaPlus,
  FaTrash,
  FaFileInvoice,
  FaEdit,
} from "react-icons/fa";
import { fetchExpenses, fetchIncome, addExpense, addIncome, deleteExpense, deleteIncome } from "../api/api";
import "./Dashboard.css";

const Dashboard = () => {
  const navigate = useNavigate(); // Initialize navigate
  const [expenses, setExpenses] = useState([]);
  const [incomes, setIncomes] = useState([]);

  // Predefined categories
  const expenseCategories = [
    'Food & Dining', 'Transportation', 'Shopping', 'Entertainment', 
    'Bills & Utilities', 'Healthcare', 'Education', 'Travel', 
    'Housing', 'Personal Care', 'Business', 'Other'
  ];

  const incomeCategories = [
    'Salary', 'Freelance', 'Business', 'Investments', 
    'Rental Income', 'Bonus', 'Gifts', 'Allowance', 'Other'
  ];
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);
  const [balance, setBalance] = useState(0);
  const [category, setCategory] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [showCustomCategory, setShowCustomCategory] = useState(false);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [transactionType, setTransactionType] = useState("expense");
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [aiResponse, setAiResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const token = localStorage.getItem("access_token");
      console.log("Dashboard fetchData - Token present:", !!token);
      
      if (!token) {
        console.error("No access token found, redirecting to login");
        navigate("/login");
        return;
      }

      const [expensesData, incomesData] = await Promise.all([
        fetchExpenses(),
        fetchIncome()
      ]);

      console.log("Fetched expenses:", expensesData);
      console.log("Fetched incomes:", incomesData);

      // Ensure each transaction has a date field for chart rendering
      const processedExpenses = expensesData.map(expense => ({
        ...expense,
        date: expense.date || expense.created_at || new Date().toISOString().split('T')[0]
      }));

      const processedIncomes = incomesData.map(income => ({
        ...income,
        date: income.date || income.created_at || new Date().toISOString().split('T')[0]
      }));

      setExpenses(processedExpenses);
      setIncomes(processedIncomes);
      calculateTotals(processedExpenses, processedIncomes);
    } catch (error) {
      console.error("Error fetching data:", error);
      if (error.response?.status === 401) {
        console.error("Authentication failed, redirecting to login");
        localStorage.clear();
        navigate("/login");
      }
    }
  }, [navigate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const calculateTotals = (expenses, incomes) => {
    const incomeTotal = incomes.reduce((sum, inc) => sum + inc.amount, 0);
    const expenseTotal = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    setTotalIncome(incomeTotal);
    setTotalExpense(expenseTotal);
    setBalance(incomeTotal - expenseTotal);
  };

  const addTransaction = async () => {
    if (!category.trim() || !amount || isNaN(parseFloat(amount))) {
      return alert("Valid category and numeric amount are required");
    }

    const token = localStorage.getItem("access_token");
    if (!token) {
      alert("You must be logged in to add transactions");
      navigate("/login");
      return;
    }

    const newTransaction = {
      category: category.trim(),
      amount: parseFloat(amount),
      description: description.trim(),
      date: new Date().toISOString(),
    };

    console.log("Adding transaction:", transactionType, newTransaction);

    try {
      let result;
      if (transactionType === "expense") {
        result = await addExpense(newTransaction);
      } else {
        result = await addIncome(newTransaction);
      }

      console.log("Transaction added successfully:", result);

      setCategory("");
      setCustomCategory("");
      setShowCustomCategory(false);
      setAmount("");
      setDescription("");
      fetchData();
    } catch (error) {
      console.error("Error adding transaction:", error);
      if (error.response?.status === 401) {
        alert("Session expired. Please log in again.");
        localStorage.clear();
        navigate("/login");
      } else {
        alert("Failed to add transaction. Please try again.");
      }
    }
  };

  const deleteTransaction = async (id, type) => {
    try {
      if (type === "expense") {
        await deleteExpense(id);
      } else {
        await deleteIncome(id);
      }
      fetchData();
    } catch (error) {
      console.error("Error deleting transaction:", error);
      alert("Failed to delete transaction. Please try again.");
    }
  };

  const fetchAIInsights = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://127.0.0.1:5000/api/ai/ai-insights", {
        params: { timeframe: "monthly" },
      });

      if (res.data && res.data.ai_insights) {
        setAiResponse(res.data.ai_insights);
      } else {
        setAiResponse("No insights available at the moment.");
      }
    } catch (error) {
      console.error("Error fetching AI insights:", error);
      setAiResponse("Failed to fetch AI insights. Please try again later.");
    }
    setLoading(false);
  };

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="container">
      <h1 className="dashboard-title">
        <FaChartLine className="icon" /> Expense Tracker Dashboard
      </h1>

      <div className="summary-section">
        <div className="summary-card">
          <FaMoneyBill className="icon" />
          <div className="label">Total Income</div>
          <div className="amount">KSH {totalIncome}</div>
        </div>
        <div className="summary-card">
          <FaWallet className="icon" />
          <div className="label">Total Expenses</div>
          <div className="amount">KSH {totalExpense}</div>
        </div>
        <div className="summary-card">
          <FaFileInvoice className="icon" />
          <div className="label">Current Balance</div>
          <div className="amount">KSH {balance}</div>
        </div>
      </div>

      <div className="add-transaction">
        <h2>
          <FaPlus /> Add Transaction
        </h2>
        <div className="input-group">
          <div className="form-field">
            <select onChange={(e) => setTransactionType(e.target.value)} value={transactionType}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
          
          <div className="form-field category-wrapper">
            {!showCustomCategory ? (
              <select 
                value={category} 
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === 'custom') {
                    setShowCustomCategory(true);
                    setCategory('');
                  } else {
                    setShowCustomCategory(false);
                    setCategory(value);
                  }
                }}
              >
                <option value="">Select Category</option>
                {(transactionType === 'expense' ? expenseCategories : incomeCategories).map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
                <option value="custom">+ Add Custom Category</option>
              </select>
            ) : (
              <div style={{display: 'flex', flexDirection: 'column', gap: '5px'}}>
                <input 
                  type="text" 
                  placeholder="Enter custom category" 
                  value={customCategory}
                  onChange={(e) => {
                    setCustomCategory(e.target.value);
                    setCategory(e.target.value);
                  }}
                />
                <button 
                  type="button"
                  style={{
                    fontSize: '0.8rem', 
                    padding: '4px 8px', 
                    background: 'transparent', 
                    border: '1px solid #ccc',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                  onClick={() => {
                    setShowCustomCategory(false);
                    setCategory('');
                    setCustomCategory('');
                  }}
                >
                  Back to Categories
                </button>
              </div>
            )}
          </div>
          
          <div className="form-field">
            <input type="number" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>
          
          <div className="form-field">
            <input type="text" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          
          <div className="form-field">
            <button className="btn btn-primary" onClick={addTransaction}>
              <FaPlus /> Add Transaction
            </button>
          </div>
        </div>
      </div>

      <div className="dashboard-main">
        <div className="dashboard-left">
          <div className="transactions-section">
            <h2>
              <FaWallet /> Expense Transactions
            </h2>
            <table>
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((exp) => (
                  <tr key={exp.id}>
                    <td>{exp.category}</td>
                    <td>KSH {exp.amount}</td>
                    <td>{exp.description}</td>
                    <td>
                      <button onClick={() => setEditingTransaction({ ...exp, type: "expense" })}><FaEdit /></button>
                      <button onClick={() => deleteTransaction(exp.id, "expense")} className="delete-btn"><FaTrash /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="transactions-section">
            <h2>
              <FaWallet /> Income Transactions
            </h2>
            <table>
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {incomes.map((inc) => (
                  <tr key={inc.id}>
                    <td>{inc.category}</td>
                    <td>KSH {inc.amount}</td>
                    <td>{inc.description}</td>
                    <td>
                      <button onClick={() => setEditingTransaction({ ...inc, type: "income" })}><FaEdit /></button>
                      <button onClick={() => deleteTransaction(inc.id, "income")} className="delete-btn"><FaTrash /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="dashboard-right">
          <div className="expense-chart">
            <ExpensesChart expenses={expenses} incomes={incomes} />
          </div>
        </div>
      </div>

      <div className="ai-insights">
        <h2>🤖 AI Financial Insights</h2>
        
        <div className="ai-insights-content">
          <div className="ai-insight-card">
            <div className="icon">💰</div>
            <div className="title">Spending Analysis</div>
            <div className="description">
              {totalExpense > 0 && totalIncome > 0 
                ? `You've spent ${((totalExpense / totalIncome) * 100).toFixed(1)}% of your income this period.`
                : "Add some transactions to see spending insights."
              }
            </div>
          </div>
          
          <div className="ai-insight-card">
            <div className="icon">📊</div>
            <div className="title">Balance Status</div>
            <div className="description">
              {balance > 0 
                ? `Great! You have a positive balance of KSH ${balance}.`
                : balance < 0 
                ? `You're overspending by KSH ${Math.abs(balance)}. Consider reducing expenses.`
                : "Your income and expenses are balanced."
              }
            </div>
          </div>
          
          <div className="ai-insight-card">
            <div className="icon">🎯</div>
            <div className="title">Quick Tip</div>
            <div className="description">
              Try the 50/30/20 rule: 50% needs, 30% wants, 20% savings. Track your categories to see how you're doing!
            </div>
          </div>
        </div>

        <div style={{display: 'flex', gap: '10px', flexWrap: 'wrap'}}>
          <button className="btn btn-secondary" onClick={() => navigate("/ai-insights")}>
            🔍 Detailed AI Insights
          </button>
          <button className="btn btn-secondary" onClick={fetchAIInsights}>
            💡 Get AI Advice
          </button>
        </div>
        
        {loading && <p style={{marginTop: '15px', opacity: 0.9}}>🤖 AI is analyzing your data...</p>}
        {aiResponse && !loading && (
          <div style={{
            marginTop: '15px', 
            padding: '15px', 
            background: 'rgba(255,255,255,0.1)', 
            borderRadius: '8px',
            border: '1px solid rgba(255,255,255,0.2)'
          }}>
            <strong>AI Advice:</strong> {aiResponse}
          </div>
        )}
      </div>

      {editingTransaction && (
        <EditTransaction
          transaction={editingTransaction}
          onClose={() => setEditingTransaction(null)}
          onTransactionUpdate={(id, updatedData, type) => {
            if (type === "expense") {
              setExpenses((prev) => prev.map((exp) => (exp.id === id ? { ...exp, ...updatedData } : exp)));
            } else {
              setIncomes((prev) => prev.map((inc) => (inc.id === id ? { ...inc, ...updatedData } : inc)));
            }
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;