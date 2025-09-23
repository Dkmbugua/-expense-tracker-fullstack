import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import Dashboard from "./components/Dashboard";
import Login from "./components/Login";
import Register from "./components/Register";
import Navbar from "./components/Navbar";
import "./index.css"; // TailwindCSS styles
import ExpensesChart from "./components/ExpensesChart";
import PrivateRoute from "./components/PrivateRoute";
import AiInsights from "./components/AiInsights";
import Subscription from "./components/Subscription";
import EditTransaction from "./components/EditTransaction";
import ForgotPassword from "./components/ForgotPassword";
import { initializeAuth, isAuthenticated } from "./utils/auth";

function App() {
  const [authInitialized, setAuthInitialized] = useState(false);
  
  // Initialize authentication when app starts
  useEffect(() => {
    const init = async () => {
      await initializeAuth();
      setAuthInitialized(true);
    };
    init();
  }, []);

  // Show loading while auth is being initialized
  if (!authInitialized) {
    return <div>Loading...</div>;
  }

  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={isAuthenticated() ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} /> 
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/expensescharts" element={<ExpensesChart />} />
        <Route path="/edittransaction" element={<EditTransaction />} />
        <Route path="/ai-insights" element={<AiInsights />} />
        <Route path="/Subscription" element={<PrivateRoute><Subscription /></PrivateRoute>} />
      </Routes>
    </Router>
  );
}

export default App;
