import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import AiBudgetTool from "./AiBudgetTool";
import "./AiInsights.css";

const AiInsights = () => {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState([]);
  const [insights, setInsights] = useState(null);
  const [activeTab, setActiveTab] = useState("insights");
  const [timeframe, setTimeframe] = useState("monthly");
  const [loading, setLoading] = useState(false);

  // Fetch AI Insights
  const fetchInsights = useCallback(async () => {
    setLoading(true);
    try {
      console.log("Fetching insights with timeframe:", timeframe);
      const res = await axios.get("http://127.0.0.1:5000/api/ai/ai-insights", {
        params: { timeframe: timeframe }
      });
      console.log("Insights response:", res.data);
      setInsights(res.data);
    } catch (error) {
      console.error("Failed to fetch insights:", error);
      alert("Failed to fetch AI insights. Please make sure the backend is running and Ollama is started.");
    }
    setLoading(false);
  }, [timeframe]);

  useEffect(() => {
    if (activeTab === "insights") {
      fetchInsights();
    }
  }, [fetchInsights, activeTab]);

  // Chatbot Function
  const handleSend = async () => {
    if (!prompt.trim()) return alert("Enter a question.");

    setMessages((prev) => [...prev, { text: prompt, sender: "user" }]);
    const currentPrompt = prompt;
    setPrompt("");

    try {
      const res = await axios.post(
        "http://127.0.0.1:5000/api/ai/chat",
        { message: currentPrompt },
        { headers: { "Content-Type": "application/json" } }
      );

      setMessages((prev) => [...prev, { text: res.data.response, sender: "bot" }]);
    } catch (error) {
      setMessages((prev) => [...prev, { text: "Error fetching response!", sender: "bot" }]);
    }
  };

  return (
    <div className="ai-container">
      <div className="ai-header">
        <h2>🤖 AI Financial Assistant</h2>
        <p>Get personalized insights, smart budgeting, and financial advice</p>
      </div>

      {/* Modern Tab Navigation */}
      <div className="ai-tabs">
        <button 
          className={`ai-tab ${activeTab === "insights" ? "active" : ""}`}
          onClick={() => setActiveTab("insights")}
        >
          📊 Smart Insights
        </button>
        <button 
          className={`ai-tab ${activeTab === "budget" ? "active" : ""}`}
          onClick={() => setActiveTab("budget")}
        >
          💡 AI Budget Planner
        </button>
        <button 
          className={`ai-tab ${activeTab === "chat" ? "active" : ""}`}
          onClick={() => setActiveTab("chat")}
        >
          💬 AI Chat
        </button>
      </div>

      {/* Tab Content */}
      <div className="ai-tab-content">

        {/* AI Insights Tab */}
        {activeTab === "insights" && (
          <div className="insights-tab">
            <div className="insights-header">
              <div className="insights-controls">
                <div className="timeframe-selector">
                  <label>📅 Timeframe:</label>
                  <div className="timeframe-buttons">
                    <button 
                      className={`timeframe-btn ${timeframe === "daily" ? "active" : ""}`}
                      onClick={() => setTimeframe("daily")}
                    >
                      Daily
                    </button>
                    <button 
                      className={`timeframe-btn ${timeframe === "weekly" ? "active" : ""}`}
                      onClick={() => setTimeframe("weekly")}
                    >
                      Weekly
                    </button>
                    <button 
                      className={`timeframe-btn ${timeframe === "monthly" ? "active" : ""}`}
                      onClick={() => setTimeframe("monthly")}
                    >
                      Monthly
                    </button>
                  </div>
                </div>
                <button 
                  className="ai-button" 
                  onClick={fetchInsights}
                  disabled={loading}
                >
                  {loading ? "🤖 Analyzing..." : "✨ Get AI Insights"}
                </button>
              </div>
            </div>

            {/* AI Insights Section */}
            {insights && (
              <div className="insights">
                <h3>{insights.greeting}</h3>
                <p>💰 Income: KSH {insights.total_income?.toLocaleString() || 0}</p>
                <p>📉 Expenses: KSH {insights.total_expenses?.toLocaleString() || 0}</p>
                <p>💵 Savings: KSH {insights.savings?.toLocaleString() || 0}</p>
                <p>🏆 Top Category: {insights.top_category}</p>
                
                {/* Display chart if available */}
                {insights.chart && (
                  <div className="insights-chart">
                    <img src={insights.chart} alt="Expense Breakdown" style={{ maxWidth: '100%', height: 'auto' }} />
                  </div>
                )}
                
                {/* Display AI insights if available */}
                {insights.ai_insights && (
                  <div className="ai-analysis">
                    <h4>🤖 AI Analysis:</h4>
                    <div className="ai-response-formatted">
                      {insights.ai_insights.split('\n').map((line, index) => {
                        if (line.trim() === '') return null;
                        
                        // Check if line starts with bullet points or is a header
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
        )}

        {/* AI Budget Tool Tab */}
        {activeTab === "budget" && (
          <div className="budget-tab">
            <AiBudgetTool />
          </div>
        )}

        {/* AI Chat Tab */}
        {activeTab === "chat" && (
          <div className="chat-tab">
            <div className="chat-container">
              <h3>💬 Chat with AI Financial Assistant</h3>
              <div className="chat-box">
                {messages.map((msg, index) => (
                  <div key={index} className={`message ${msg.sender}`}>
                    <div className="message-content">{msg.text}</div>
                  </div>
                ))}
                {messages.length === 0 && (
                  <div className="chat-placeholder">
                    <p>👋 Hi! I'm your AI financial assistant. Ask me anything about budgeting, saving, or managing your finances!</p>
                  </div>
                )}
              </div>

              <div className="chat-input-container">
                <input 
                  type="text" 
                  placeholder="Ask about savings, budgeting, financial tips..." 
                  value={prompt} 
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  className="chat-input"
                />
                <button className="chat-send-btn" onClick={handleSend}>
                  Send 💬
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AiInsights;