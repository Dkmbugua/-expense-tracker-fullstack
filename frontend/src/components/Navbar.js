import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { getToken } from "../utils/tokenMigration";
import { logoutUser } from "../utils/auth";
import { 
  FaHome, 
  FaFileInvoice, 
  FaBrain, 
  FaSignInAlt, 
  FaUserPlus, 
  FaSignOutAlt,
  FaBars,
  FaTimes
} from "react-icons/fa";
import "./Navbar.css";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const token = getToken();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logoutUser();
    navigate("/login");
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const isActive = (path) => {
    return location.pathname === path || (path === "/Dashboard" && location.pathname === "/dashboard");
  };

  return (
    <nav className="navbar">
      {/* Logo */}
      <div className="navbar-logo">
        <span className="logo-icon">💰</span>
        <h1>Expense Tracker</h1>
      </div>

      {/* Mobile Menu Toggle */}
      <button 
        className="mobile-menu-toggle"
        onClick={toggleMobileMenu}
        aria-label="Toggle navigation menu"
      >
        {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
      </button>

      {/* Navigation Links */}
      <div className={`navbar-links ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
        <Link 
          to="/Dashboard" 
          className={`navbar-link ${isActive("/Dashboard") ? 'active' : ''}`}
          onClick={closeMobileMenu}
          aria-label="Go to Dashboard"
        >
          <FaHome className="nav-icon" />
          <span>Dashboard</span>
        </Link>
        
        <Link 
          to="/subscription" 
          className={`navbar-link ${isActive("/subscription") ? 'active' : ''}`}
          onClick={closeMobileMenu}
          aria-label="Go to Subscriptions"
        >
          <FaFileInvoice className="nav-icon" />
          <span>Subscriptions</span>
        </Link>
        
        <Link 
          to="/ai-insights" 
          className={`navbar-link ${isActive("/ai-insights") ? 'active' : ''}`}
          onClick={closeMobileMenu}
          aria-label="Go to AI Insights"
        >
          <FaBrain className="nav-icon" />
          <span>AI Insights</span>
        </Link>

        {!token ? (
          <>
            <Link 
              to="/login" 
              className={`navbar-link ${isActive("/login") ? 'active' : ''}`}
              onClick={closeMobileMenu}
              aria-label="Go to Login"
            >
              <FaSignInAlt className="nav-icon" />
              <span>Login</span>
            </Link>
            <Link 
              to="/register" 
              className={`navbar-link ${isActive("/register") ? 'active' : ''}`}
              onClick={closeMobileMenu}
              aria-label="Go to Register"
            >
              <FaUserPlus className="nav-icon" />
              <span>Register</span>
            </Link>
          </>
        ) : (
          <button 
            onClick={handleLogout} 
            className="logout-btn"
            aria-label="Logout from account"
          >
            <FaSignOutAlt className="nav-icon" />
            <span>Logout</span>
          </button>
        )}
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="mobile-menu-overlay" onClick={closeMobileMenu}></div>
      )}
    </nav>
  );
};

export default Navbar;
