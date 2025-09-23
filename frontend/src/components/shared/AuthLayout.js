import React from "react";
import { FaCheckCircle, FaExclamationTriangle } from "react-icons/fa";

const AuthLayout = ({ 
  title, 
  subtitle, 
  icon: Icon, 
  message, 
  messageType, 
  children,
  footerContent 
}) => {
  return (
    <div className="login-wrapper">
      <div className="login-container">
        <div className="login-header">
          <div className="login-icon">
            <Icon className="header-icon" />
          </div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>

        {message && (
          <div className={`message ${messageType}`}>
            {messageType === "success" && <FaCheckCircle />}
            {messageType === "error" && <FaExclamationTriangle />}
            {message}
          </div>
        )}

        {children}

        {footerContent && (
          <div className="register-link">
            {footerContent}
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthLayout;