import React, { useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, BarChart, Bar } from "recharts";
import "./ExpensesChart.css";

const ExpensesChart = ({ expenses = [], incomes = [] }) => {
  // Chart state and controls
  const [chartType, setChartType] = useState('line');
  const [visibleLines, setVisibleLines] = useState({
    income: true,
    expense: true,
    balance: true
  });
  const [timeRange, setTimeRange] = useState('all');

  // Ensure arrays are properly formatted
  const expenseArray = Array.isArray(expenses) ? expenses : [];
  const incomeArray = Array.isArray(incomes) ? incomes : [];

  // Create a date-based aggregation
  const processTransactions = (transactions, type) => {
    return transactions.reduce((acc, transaction) => {
      const date = new Date(transaction.date).toLocaleDateString();
      if (!acc[date]) {
        acc[date] = { date, income: 0, expense: 0 };
      }
      acc[date][type] += transaction.amount;
      return acc;
    }, {});
  };

  // Process both expense and income data
  const expenseData = processTransactions(expenseArray, 'expense');
  const incomeData = processTransactions(incomeArray, 'income');

  // Merge the data by date and add balance calculation
  const allDates = new Set([...Object.keys(expenseData), ...Object.keys(incomeData)]);
  const data = Array.from(allDates).map(date => {
    const income = incomeData[date]?.income || 0;
    const expense = expenseData[date]?.expense || 0;
    const balance = income - expense;
    
    return {
      name: date,
      expense: expense,
      income: income,
      balance: balance,
      date: new Date(date)
    };
  }).sort((a, b) => a.date - b.date);

  // Generate time range data if there's not enough data
  const generateTimeRangeData = () => {
    if (data.length < 7) {
      const today = new Date();
      const days = [];
      
      for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = date.toLocaleDateString();
        
        const existing = data.find(d => d.name === dateStr);
        days.push(existing || {
          name: dateStr,
          expense: 0,
          income: 0,
          balance: 0,
          date: date
        });
      }
      return days;
    }
    return data;
  };

  const chartData = generateTimeRangeData();

  // Enhanced custom tooltip with colored dots and percentages
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const income = payload.find(p => p.dataKey === 'income')?.value || 0;
      const expense = payload.find(p => p.dataKey === 'expense')?.value || 0;
      const balance = payload.find(p => p.dataKey === 'balance')?.value || 0;
      
      const expensePercentage = income > 0 ? ((expense / income) * 100).toFixed(1) : 0;
      const savingsPercentage = income > 0 ? ((balance / income) * 100).toFixed(1) : 0;
      
      return (
        <div style={{
          background: 'white',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          minWidth: '200px'
        }}>
          <p style={{margin: '0 0 10px 0', fontWeight: 'bold', fontSize: '1rem', color: '#2d3748'}}>
            📅 {label}
          </p>
          
          <div style={{display: 'flex', alignItems: 'center', margin: '8px 0'}}>
            <div style={{width: '12px', height: '12px', borderRadius: '50%', background: '#4CAF50', marginRight: '8px'}}></div>
            <span style={{fontWeight: '600', color: '#4CAF50'}}>Income: KSH {income.toLocaleString()}</span>
          </div>
          
          <div style={{display: 'flex', alignItems: 'center', margin: '8px 0'}}>
            <div style={{width: '12px', height: '12px', borderRadius: '50%', background: '#FF5733', marginRight: '8px'}}></div>
            <span style={{fontWeight: '600', color: '#FF5733'}}>
              Expenses: KSH {expense.toLocaleString()} 
              {income > 0 && <span style={{fontSize: '0.8rem', opacity: 0.8}}> ({expensePercentage}% of income)</span>}
            </span>
          </div>
          
          <div style={{display: 'flex', alignItems: 'center', margin: '8px 0'}}>
            <div style={{width: '12px', height: '12px', borderRadius: '50%', background: '#3182CE', marginRight: '8px'}}></div>
            <span style={{
              fontWeight: '700', 
              color: balance >= 0 ? '#3182CE' : '#E53E3E',
              fontSize: '1.05rem'
            }}>
              Balance: KSH {balance.toLocaleString()}
              {income > 0 && balance >= 0 && (
                <span style={{fontSize: '0.8rem', opacity: 0.8}}> ({savingsPercentage}% saved)</span>
              )}
            </span>
          </div>
          
          {income > 0 && (
            <div style={{
              marginTop: '10px', 
              paddingTop: '8px', 
              borderTop: '1px solid #e2e8f0',
              fontSize: '0.8rem',
              color: '#718096'
            }}>
              💡 {balance >= 0 ? 'Great saving!' : 'Overspending detected'}
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="chart-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h2 style={{ 
            margin: '0 0 5px 0', 
            color: '#1a202c', 
            fontSize: '1.4rem',
            fontWeight: '700',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            📊 Financial Trends
          </h2>
          <p style={{ 
            margin: 0, 
            color: '#718096', 
            fontSize: '0.9rem' 
          }}>
            Track your income, expenses, and balance over time
          </p>
        </div>
        
        {/* Chart Controls */}
        <div className="chart-controls">
          {/* Chart Type Toggle */}
          <div className="chart-type-buttons">
            <button
              className={`chart-type-btn ${chartType === 'line' ? 'active' : ''}`}
              onClick={() => setChartType('line')}
              title="Switch to line chart view"
            >
              📈 Line
            </button>
            <button
              className={`chart-type-btn ${chartType === 'bar' ? 'active' : ''}`}
              onClick={() => setChartType('bar')}
              title="Switch to bar chart view"
            >
              📊 Bars
            </button>
          </div>
          
          {/* Data Visibility Toggles */}
          <div className="data-toggle-buttons">
            <button
              className={`data-toggle-btn income ${visibleLines.income ? 'active' : ''}`}
              onClick={() => setVisibleLines(prev => ({ ...prev, income: !prev.income }))}
              title="Toggle income data visibility"
            >
              Income
            </button>
            <button
              className={`data-toggle-btn expense ${visibleLines.expense ? 'active' : ''}`}
              onClick={() => setVisibleLines(prev => ({ ...prev, expense: !prev.expense }))}
              title="Toggle expense data visibility"
            >
              Expenses
            </button>
            <button
              className={`data-toggle-btn balance ${visibleLines.balance ? 'active' : ''}`}
              onClick={() => setVisibleLines(prev => ({ ...prev, balance: !prev.balance }))}
              title="Toggle balance data visibility"
            >
              Balance
            </button>
          </div>
        </div>
      </div>

      {/* Chart Content */}
      {chartData.length > 0 && chartData.some(d => d.income > 0 || d.expense > 0) ? (
        <div style={{
          background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
          borderRadius: '12px',
          padding: '20px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)'
        }}>
          <ResponsiveContainer width="100%" height={420}>
            {chartType === 'line' ? (
              <LineChart data={chartData} margin={{ top: 25, right: 40, left: 20, bottom: 25 }}>
                <defs>
                  <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4CAF50" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#4CAF50" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF5733" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#FF5733" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="2 2" stroke="#e2e8f0" strokeOpacity={0.6} />
                <XAxis 
                  dataKey="name" 
                  stroke="#4a5568"
                  fontSize={11}
                  tick={{ fill: '#4a5568', fontWeight: '500' }}
                  interval={0}
                  angle={-45}
                  textAnchor="end"
                  height={65}
                  axisLine={{ stroke: '#cbd5e0', strokeWidth: 1 }}
                  tickLine={{ stroke: '#cbd5e0' }}
                />
                <YAxis 
                  stroke="#4a5568"
                  fontSize={11}
                  tick={{ fill: '#4a5568', fontWeight: '500' }}
                  tickFormatter={(value) => `${value >= 1000 ? (value/1000).toFixed(0)+'K' : value}`}
                  axisLine={{ stroke: '#cbd5e0', strokeWidth: 1 }}
                  tickLine={{ stroke: '#cbd5e0' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  wrapperStyle={{ 
                    paddingTop: '25px',
                    fontSize: '13px',
                    fontWeight: '600'
                  }}
                  iconType="circle"
                />
              
              {visibleLines.income && (
                <Line 
                  type="monotone" 
                  dataKey="income" 
                  stroke="#22c55e" 
                  strokeWidth={4} 
                  name="Income"
                  dot={{ fill: '#22c55e', strokeWidth: 3, r: 6, stroke: '#fff' }}
                  activeDot={{ r: 8, stroke: '#22c55e', strokeWidth: 3, fill: '#fff', boxShadow: '0 0 8px rgba(34, 197, 94, 0.5)' }}
                  connectNulls={false}
                  filter="drop-shadow(0 2px 4px rgba(34, 197, 94, 0.2))"
                />
              )}
              
              {visibleLines.expense && (
                <Line 
                  type="monotone" 
                  dataKey="expense" 
                  stroke="#ef4444" 
                  strokeWidth={4} 
                  name="Expenses"
                  dot={{ fill: '#ef4444', strokeWidth: 3, r: 6, stroke: '#fff' }}
                  activeDot={{ r: 8, stroke: '#ef4444', strokeWidth: 3, fill: '#fff', boxShadow: '0 0 8px rgba(239, 68, 68, 0.5)' }}
                  connectNulls={false}
                  filter="drop-shadow(0 2px 4px rgba(239, 68, 68, 0.2))"
                />
              )}
              
              {visibleLines.balance && (
                <Line 
                  type="monotone" 
                  dataKey="balance" 
                  stroke="#3b82f6" 
                  strokeWidth={4} 
                  name="Balance"
                  dot={{ fill: '#3b82f6', strokeWidth: 3, r: 6, stroke: '#fff' }}
                  activeDot={{ r: 8, stroke: '#3b82f6', strokeWidth: 3, fill: '#fff', boxShadow: '0 0 8px rgba(59, 130, 246, 0.5)' }}
                  connectNulls={false}
                  strokeDasharray="8 4"
                  filter="drop-shadow(0 2px 4px rgba(59, 130, 246, 0.2))"
                />
              )}
            </LineChart>
          ) : (
            <BarChart data={chartData} margin={{ top: 25, right: 40, left: 20, bottom: 25 }}>
              <CartesianGrid strokeDasharray="2 2" stroke="#e2e8f0" strokeOpacity={0.6} />
              <XAxis 
                dataKey="name" 
                stroke="#4a5568"
                fontSize={11}
                tick={{ fill: '#4a5568', fontWeight: '500' }}
                interval={0}
                angle={-45}
                textAnchor="end"
                height={65}
                axisLine={{ stroke: '#cbd5e0', strokeWidth: 1 }}
                tickLine={{ stroke: '#cbd5e0' }}
              />
              <YAxis 
                stroke="#4a5568"
                fontSize={11}
                tick={{ fill: '#4a5568', fontWeight: '500' }}
                tickFormatter={(value) => `${value >= 1000 ? (value/1000).toFixed(0)+'K' : value}`}
                axisLine={{ stroke: '#cbd5e0', strokeWidth: 1 }}
                tickLine={{ stroke: '#cbd5e0' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                wrapperStyle={{ 
                  paddingTop: '25px',
                  fontSize: '13px',
                  fontWeight: '600'
                }}
                iconType="rect"
              />
              
              {visibleLines.income && <Bar dataKey="income" fill="#22c55e" name="Income" radius={[4, 4, 0, 0]} />}
              {visibleLines.expense && <Bar dataKey="expense" fill="#ef4444" name="Expenses" radius={[4, 4, 0, 0]} />}
              {visibleLines.balance && <Bar dataKey="balance" fill="#3b82f6" name="Balance" radius={[4, 4, 0, 0]} />}
            </BarChart>
          )}
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="chart-placeholder">
          <div className="chart-placeholder-icon">📈</div>
          <div className="chart-placeholder-text">Start Your Financial Journey</div>
          <div className="chart-placeholder-subtext">
            No transaction data available yet. Add some income and expenses to see your financial trends over time.
          </div>
          <div style={{ 
            marginTop: '20px', 
            fontSize: '0.85rem', 
            opacity: 0.8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px'
          }}>
            💡 Tip: Charts show trends across multiple days once you have more data
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpensesChart;
