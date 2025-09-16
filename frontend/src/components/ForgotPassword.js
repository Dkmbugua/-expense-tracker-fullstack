import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FaEnvelope, FaArrowLeft, FaCheckCircle, FaExclamationTriangle } from "react-icons/fa";
import { requestPasswordReset } from "../api/api";
import "./Login.css";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isEmailSent, setIsEmailSent] = useState(false);
  const navigate = useNavigate();

  const showMessage = (text, type) => {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => {
      setMessage("");
      setMessageType("");
    }, 5000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email.trim()) {
      showMessage("Please enter your email address", "error");
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showMessage("Please enter a valid email address", "error");
      return;
    }

    setIsLoading(true);
    
    try {
      const result = await requestPasswordReset(email.trim());
      
      if (result.success) {
        setIsEmailSent(true);
        showMessage(result.data.message || "Password reset instructions have been sent to your email", "success");
      } else {
        showMessage(result.error || "Failed to send reset email. Please try again.", "error");
      }
    } catch (error) {
      showMessage("Failed to send reset email. Please try again.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToLogin = () => {
    navigate("/login");
  };

  if (isEmailSent) {
    return (
      <div className="login-wrapper">
        <div className="login-container">
          <div className="login-header">
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📧</div>
            <h2>Check Your Email</h2>
            <p>We've sent password reset instructions to <strong>{email}</strong></p>
          </div>

          <div className="reset-success">
            <p style={{ color: "#718096", marginBottom: "1.5rem", lineHeight: "1.6" }}>
              If you don't see the email in your inbox within a few minutes, check your spam folder.
            </p>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <button 
                className="login-button"
                onClick={handleBackToLogin}
              >
                <FaArrowLeft /> Back to Login
              </button>
              
              <button 
                className="resend-button"
                onClick={() => {
                  setIsEmailSent(false);
                  setEmail("");
                }}
                style={{
                  background: "transparent",
                  color: "#63a466",
                  border: "2px solid #63a466",
                  padding: "12px 20px",
                  borderRadius: "8px",
                  fontWeight: "600",
                  cursor: "pointer",
                  transition: "all 0.3s ease"
                }}
              >
                Try Different Email
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="login-wrapper">
      <div className="login-container">
        <div className="login-header">
          <h2>Reset Password</h2>
          <p>Enter your email address and we'll send you a link to reset your password</p>
        </div>

        {message && (
          <div className={`message ${messageType}`}>
            {messageType === "success" && <FaCheckCircle />}
            {messageType === "error" && <FaExclamationTriangle />}
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-wrapper">
              <FaEnvelope className="input-icon" />
              <input
                type="email"
                id="email"
                name="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="login-button" 
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <div className="spinner"></div>
                Sending Reset Link...
              </>
            ) : (
              "Send Reset Link"
            )}
          </button>
        </form>

        <div className="register-link">
          <Link 
            to="/login" 
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              color: "#63a466",
              textDecoration: "none",
              fontWeight: "500"
            }}
          >
            <FaArrowLeft /> Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;