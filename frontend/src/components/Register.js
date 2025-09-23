import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaUser, FaEnvelope, FaLock } from "react-icons/fa";
import { registerUser } from "../api/api";
import AuthLayout from "./shared/AuthLayout";
import FormField from "./shared/FormField";
import useAuthForm from "../hooks/useAuthForm";
import "./Login.css";

const Register = () => {
  const {
    formData,
    setFormData,
    message,
    messageType,
    isLoading,
    setIsLoading,
    handleInputChange: baseHandleInputChange,
    showMessage
  } = useAuthForm({
    username: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordValidation, setPasswordValidation] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false
  });
  const navigate = useNavigate();

  const validatePassword = (password) => {
    setPasswordValidation({
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)
    });
  };

  const handleInputChange = (e) => {
    baseHandleInputChange(e);
    
    // Real-time password validation
    if (e.target.name === 'password') {
      validatePassword(e.target.value);
    }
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
    <AuthLayout
      title="Create Account"
      subtitle="Join us to start tracking your expenses"
      icon={FaUser}
      message={message}
      messageType={messageType}
      footerContent={
        <p>Already have an account? <a href="/login">Sign In</a></p>
      }
    >
      <form onSubmit={handleRegister} className="login-form">
        <FormField
          label="Username"
          id="username"
          name="username"
          placeholder="Enter username"
          value={formData.username}
          onChange={handleInputChange}
          required
          minLength={3}
          maxLength={50}
          icon={FaUser}
        />

        <FormField
          label="Email Address"
          id="email"
          name="email"
          type="email"
          placeholder="Enter email address"
          value={formData.email}
          onChange={handleInputChange}
          required
          icon={FaEnvelope}
        />

        <FormField
          label="Password"
          id="password"
          name="password"
          placeholder="Enter password"
          value={formData.password}
          onChange={handleInputChange}
          required
          icon={FaLock}
          hasPasswordToggle={true}
          showPassword={showPassword}
          onTogglePassword={() => setShowPassword(!showPassword)}
        >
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
        </FormField>

        <FormField
          label="Confirm Password"
          id="confirmPassword"
          name="confirmPassword"
          placeholder="Confirm password"
          value={formData.confirmPassword}
          onChange={handleInputChange}
          required
          icon={FaLock}
          hasPasswordToggle={true}
          showPassword={showConfirmPassword}
          onTogglePassword={() => setShowConfirmPassword(!showConfirmPassword)}
        >
          {formData.confirmPassword && formData.password !== formData.confirmPassword && (
            <div className="password-mismatch">Passwords do not match</div>
          )}
        </FormField>

        <button 
          type="submit" 
          className="login-button" 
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
    </AuthLayout>
  );
};

export default Register;
