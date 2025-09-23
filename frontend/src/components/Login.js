import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FaUser, FaLock, FaWallet } from "react-icons/fa";
import { loginUser } from "../api/api";
import { isAuthenticated } from "../utils/auth";
import AuthLayout from "./shared/AuthLayout";
import FormField from "./shared/FormField";
import useAuthForm from "../hooks/useAuthForm";
import "./Login.css";

const Login = () => {
  const {
    formData,
    setFormData,
    message,
    messageType,
    isLoading,
    setIsLoading,
    handleInputChange,
    showMessage
  } = useAuthForm({
    username: "",
    password: ""
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    
    const { username, password } = formData;

    if (!username.trim() || !password) {
      showMessage("Please fill in all fields", "error");
      return;
    }

    setIsLoading(true);
    
    try {
      const result = await loginUser(username.trim(), password);
      
      if (result.success) {
        showMessage("Login successful! Redirecting...", "success");
        
        // Handle remember me functionality
        if (rememberMe) {
          localStorage.setItem("rememberUser", username);
        } else {
          localStorage.removeItem("rememberUser");
        }
        
        setTimeout(() => navigate("/dashboard"), 1500);
      } else {
        showMessage(result.error || "Login failed", "error");
      }
    } catch (error) {
      showMessage("Login failed. Please try again.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  // Load remembered username
  useEffect(() => {
    const rememberedUser = localStorage.getItem("rememberUser");
    if (rememberedUser) {
      setFormData(prev => ({ ...prev, username: rememberedUser }));
      setRememberMe(true);
    }
  }, []);

  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Sign in to your account to continue"
      icon={FaWallet}
      message={message}
      messageType={messageType}
      footerContent={
        <p>Don't have an account? <Link to="/register">Create Account</Link></p>
      }
    >
      <form onSubmit={handleLogin} className="login-form">
        <FormField
          label="Username or Email"
          id="username"
          name="username"
          placeholder="Enter your username or email"
          value={formData.username}
          onChange={handleInputChange}
          required
          icon={FaUser}
          ariaDescribedby="username-help"
        />

        <FormField
          label="Password"
          id="password"
          name="password"
          placeholder="Enter your password"
          value={formData.password}
          onChange={handleInputChange}
          required
          icon={FaLock}
          hasPasswordToggle={true}
          showPassword={showPassword}
          onTogglePassword={() => setShowPassword(!showPassword)}
          ariaDescribedby="password-help password-toggle"
        />

        <div className="form-options">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span className="checkmark"></span>
            Remember me
          </label>
          <Link to="/forgot-password" className="forgot-link">
            Forgot password?
          </Link>
        </div>

        <button 
          type="submit" 
          className="login-button" 
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <div className="spinner"></div>
              Signing In...
            </>
          ) : (
            "Sign In"
          )}
        </button>
      </form>
    </AuthLayout>
  );
};

export default Login;
