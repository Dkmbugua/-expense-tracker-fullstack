import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash, FaUser, FaEnvelope, FaLock, FaCheckCircle, FaExclamationTriangle } from "react-icons/fa";
import { registerUser } from "../api/api";
import "./Login.css";

const Register = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState(""); // success, error, info
  const [isLoading, setIsLoading] = useState(false);
  const [passwordValidation, setPasswordValidation] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false
  });
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Real-time password validation
    if (name === 'password') {
      validatePassword(value);
    }
  };

  const validatePassword = (password) => {
    setPasswordValidation({
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)
    });
  };

  const showMessage = (text, type) => {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => {
      setMessage("");
      setMessageType("");
    }, 5000);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    
    const { username, email, password, confirmPassword } = formData;

    // Client-side validation
    if (!username.trim() || !email.trim() || !password || !confirmPassword) {
      showMessage("Please fill in all fields", "error");
      return;
    }

    // Additional username validation
    if (username.trim().length < 3) {
      showMessage("Username must be at least 3 characters long", "error");
      return;
    }

    if (username.trim().length > 50) {
      showMessage("Username must be less than 50 characters", "error");
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username.trim())) {
      showMessage("Username can only contain letters, numbers, and underscores", "error");
      return;
    }

    if (password !== confirmPassword) {
      showMessage("Passwords do not match", "error");
      return;
    }

    const isPasswordValid = Object.values(passwordValidation).every(Boolean);
    if (!isPasswordValid) {
      showMessage("Password does not meet requirements", "error");
      return;
    }

    setIsLoading(true);
    
    try {
      const result = await registerUser(username.trim(), email.trim(), password);
      
      if (result.success) {
        showMessage("Account created successfully! Redirecting to login...", "success");
        setTimeout(() => navigate("/login"), 2000);
      } else {
        showMessage(result.error || "Registration failed", "error");
      }
    } catch (error) {
      showMessage("Registration failed. Please try again.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const getPasswordStrength = () => {
    const validCount = Object.values(passwordValidation).filter(Boolean).length;
    if (validCount <= 2) return { text: "Weak", class: "weak" };
    if (validCount <= 4) return { text: "Medium", class: "medium" };
    return { text: "Strong", class: "strong" };
  };

  const passwordStrength = getPasswordStrength();

  return (
    <div className="register-wrapper">
      <div className="register-container">
        <div className="register-header">
          <h2>Create Account</h2>
          <p>Join us to start tracking your expenses</p>
        </div>

        {message && (
          <div className={`message ${messageType}`}>
            {messageType === "success" && <FaCheckCircle />}
            {messageType === "error" && <FaExclamationTriangle />}
            {message}
          </div>
        )}

        <form onSubmit={handleRegister} className="register-form">
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <div className="input-wrapper">
              <FaUser className="input-icon" />
              <input
                type="text"
                id="username"
                name="username"
                placeholder="Enter username"
                value={formData.username}
                onChange={handleInputChange}
                required
                minLength={3}
                maxLength={50}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-wrapper">
              <FaEnvelope className="input-icon" />
              <input
                type="email"
                id="email"
                name="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <FaLock className="input-icon" />
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                placeholder="Enter password"
                value={formData.password}
                onChange={handleInputChange}
                required
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            
            {formData.password && (
              <div className="password-strength">
                <div className="strength-indicator">
                  <div className={`strength-bar ${passwordStrength.class}`}></div>
                  <span className={`strength-text ${passwordStrength.class}`}>
                    {passwordStrength.text}
                  </span>
                </div>
              </div>
            )}

            {formData.password && (
              <div className="password-requirements">
                <div className={passwordValidation.length ? "valid" : "invalid"}>
                  ✓ At least 8 characters
                </div>
                <div className={passwordValidation.uppercase ? "valid" : "invalid"}>
                  ✓ One uppercase letter
                </div>
                <div className={passwordValidation.lowercase ? "valid" : "invalid"}>
                  ✓ One lowercase letter
                </div>
                <div className={passwordValidation.number ? "valid" : "invalid"}>
                  ✓ One number
                </div>
                <div className={passwordValidation.special ? "valid" : "invalid"}>
                  ✓ One special character
                </div>
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <div className="input-wrapper">
              <FaLock className="input-icon" />
              <input
                type={showConfirmPassword ? "text" : "password"}
                id="confirmPassword"
                name="confirmPassword"
                placeholder="Confirm password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                required
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                tabIndex={-1}
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {formData.confirmPassword && formData.password !== formData.confirmPassword && (
              <div className="password-mismatch">Passwords do not match</div>
            )}
          </div>

          <button 
            type="submit" 
            className="register-button" 
            disabled={isLoading || !Object.values(passwordValidation).every(Boolean)}
          >
            {isLoading ? (
              <>
                <div className="spinner"></div>
                Creating Account...
              </>
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        <div className="login-link">
          <p>Already have an account? <a href="/login">Sign In</a></p>
        </div>
      </div>
    </div>
  );
};

export default Register;
