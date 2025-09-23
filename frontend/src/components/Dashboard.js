import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import ExpensesChart from "./ExpensesChart";
import EditTransaction from "./EditTransaction";
// Lucide React icons for modern UI
import { 
  Plus as PlusIcon, 
  DollarSign as DollarSignIcon, 
  FileText as FileTextIcon, 
  Calendar as CalendarIcon, 
  TrendingDown as TrendingDownIcon, 
  TrendingUp as TrendingUpIcon,
  Coffee,
  Car,
  Home,
  ShoppingBag,
  Heart,
  BookOpen,
  Gamepad2,
  Gift,
  MoreHorizontal,
  Wallet
} from 'lucide-react';

// Keep some Font Awesome icons for existing features
import {
  FaMoneyBill,
  FaWallet,
  FaChartLine,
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

  // Category data with Lucide icons
  const categories = {
    expense: [
      { id: 'food', label: 'Food & Dining', icon: Coffee, color: '#ef4444' },
      { id: 'transport', label: 'Transportation', icon: Car, color: '#3b82f6' },
      { id: 'housing', label: 'Housing', icon: Home, color: '#10b981' },
      { id: 'shopping', label: 'Shopping', icon: ShoppingBag, color: '#f59e0b' },
      { id: 'healthcare', label: 'Healthcare', icon: Heart, color: '#ec4899' },
      { id: 'education', label: 'Education', icon: BookOpen, color: '#8b5cf6' },
      { id: 'entertainment', label: 'Entertainment', icon: Gamepad2, color: '#06b6d4' },
      { id: 'gifts', label: 'Gifts', icon: Gift, color: '#84cc16' },
      { id: 'other', label: 'Other', icon: MoreHorizontal, color: '#6b7280' }
    ],
    income: [
      { id: 'salary', label: 'Salary', icon: Wallet, color: '#10b981' },
      { id: 'freelance', label: 'Freelance', icon: FileTextIcon, color: '#3b82f6' },
      { id: 'investment', label: 'Investment', icon: TrendingUpIcon, color: '#f59e0b' },
      { id: 'other', label: 'Other Income', icon: MoreHorizontal, color: '#6b7280' }
    ]
  };
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);
  const [balance, setBalance] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [transactionType, setTransactionType] = useState("expense");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [aiResponse, setAiResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  // Computed values
  const currentCategories = categories[transactionType];
  const selectedCategoryData = currentCategories.find(cat => cat.id === selectedCategory);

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

  const handleSubmit = async () => {
    if (!selectedCategory || !amount || isNaN(parseFloat(amount))) {
      return alert("Valid category and numeric amount are required");
    }

    const token = localStorage.getItem("access_token");
    if (!token) {
      alert("You must be logged in to add transactions");
      navigate("/login");
      return;
    }

    setIsSubmitting(true);

    const categoryLabel = selectedCategoryData?.label || selectedCategory;
    const newTransaction = {
      category: categoryLabel,
      amount: parseFloat(amount),
      description: description.trim(),
      date: date ? new Date(date).toISOString() : new Date().toISOString(),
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

      // Reset form
      setSelectedCategory("");
      setAmount("");
      setDescription("");
      setDate(new Date().toISOString().split('T')[0]);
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
    } finally {
      setIsSubmitting(false);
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

      <div className="modern-transaction-container">
        {/* Header Section */}
        <div className="transaction-header">
          <div className="header-icon-wrapper">
            <PlusIcon className="header-icon" />
          </div>
          <h2 className="header-title">Add Transaction</h2>
          <p className="header-subtitle">Track your expenses and income effortlessly</p>
        </div>

        {/* Main Form Card */}
        <div className="form-card">
          {/* Transaction Type Toggle */}
          <div className="form-section">
            <label className="form-label">Transaction Type</label>
            <div className="type-toggle-container">
              <button 
                type="button"
                className={`type-toggle-btn ${transactionType === 'expense' ? 'active expense' : ''}`}
                onClick={() => setTransactionType('expense')}
              >
                <TrendingDownIcon className="toggle-icon" />
                <span>Expense</span>
              </button>
              <button 
                type="button"
                className={`type-toggle-btn ${transactionType === 'income' ? 'active income' : ''}`}
                onClick={() => setTransactionType('income')}
              >
                <TrendingUpIcon className="toggle-icon" />
                <span>Income</span>
              </button>
            </div>
          </div>

          {/* Category Grid Selection */}
          <div className="form-section">
            <label className="form-label">
              Category <span className="required">*</span>
            </label>
            <div className="category-grid">
              {currentCategories.map(category => (
                <div 
                  key={category.id}
                  className={`category-card ${selectedCategory === category.id ? 'selected' : ''}`}
                  onClick={() => setSelectedCategory(category.id)}
                >
                  <div 
                    className="category-icon-wrapper"
                    style={{ backgroundColor: category.color + '20' }}
                  >
                    <category.icon 
                      className="category-icon" 
                      style={{ color: category.color }}
                    />
                  </div>
                  <span className="category-label">{category.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Amount Input with Icon */}
          <div className="form-section">
            <label className="form-label">
              Amount <span className="required">*</span>
            </label>
            <div className="input-wrapper">
              <span className="input-icon currency-icon">KSH</span>
              <input
                type="number"
                className="modern-input amount-input"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                step="0.01"
                min="0"
              />
            </div>
          </div>

          {/* Date Input with proper wrapper */}
          <div className="form-section">
            <label className="form-label">Date</label>
            <div className="input-wrapper">
              <input
                type="date"
                className="modern-input date-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          {/* Description Input with Icon */}
          <div className="form-section">
            <label className="form-label">
              Description <span className="optional">(Optional)</span>
            </label>
            <div className="input-wrapper textarea-wrapper">
              <FileTextIcon className="input-icon textarea-icon" />
              <textarea
                className="modern-textarea"
                placeholder="Add a note about this transaction..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>
          </div>

          {/* Submit Button */}
          <button 
            className={`modern-submit-btn ${(!selectedCategory || !amount) ? 'disabled' : ''}`}
            onClick={handleSubmit}
            disabled={!selectedCategory || !amount || isSubmitting}
          >
            {isSubmitting ? (
              <>
                <div className="loading-spinner"></div>
                <span>Adding Transaction...</span>
              </>
            ) : (
              <>
                <PlusIcon className="submit-icon" />
                <span>Add Transaction</span>
              </>
            )}
          </button>
        </div>

        {/* Preview Section (show only if category or amount selected) */}
        {(selectedCategory || amount) && (
          <div className="preview-section">
            <h3 className="preview-title">Preview</h3>
            <div className="preview-card">
              <div className="preview-left">
                {selectedCategoryData && (
                  <div 
                    className="preview-icon-wrapper"
                    style={{ backgroundColor: selectedCategoryData.color + '20' }}
                  >
                    <selectedCategoryData.icon 
                      className="preview-icon"
                      style={{ color: selectedCategoryData.color }}
                    />
                  </div>
                )}
                <div className="preview-details">
                  <div className="preview-category">
                    {selectedCategoryData?.label || 'Select Category'}
                  </div>
                  <div className="preview-description">
                    {description || 'No description'}
                  </div>
                </div>
              </div>
              <div className={`preview-amount ${transactionType}`}>
                {transactionType === 'expense' ? '-' : '+'}KSH {amount || '0.00'}
              </div>
            </div>
          </div>
        )}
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