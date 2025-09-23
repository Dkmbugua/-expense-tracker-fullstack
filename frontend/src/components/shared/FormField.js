import React from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";

const FormField = ({
  label,
  id,
  name,
  type = "text",
  placeholder,
  value,
  onChange,
  required = false,
  minLength,
  maxLength,
  icon: Icon,
  showPassword,
  onTogglePassword,
  hasPasswordToggle = false,
  ariaDescribedby,
  children // for additional content like password strength
}) => {
  const wrapperClass = hasPasswordToggle ? "input-wrapper has-both-icons" : 
                      Icon ? "input-wrapper has-icon" : "input-wrapper";

  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      <div className={wrapperClass}>
        {Icon && (
          <span className="input-icon" role="img" aria-label={`${label} icon`}>
            <Icon />
          </span>
        )}
        <input
          type={hasPasswordToggle ? (showPassword ? "text" : "password") : type}
          id={id}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          minLength={minLength}
          maxLength={maxLength}
          aria-describedby={ariaDescribedby}
        />
        {hasPasswordToggle && (
          <button
            type="button"
            className="toggle-password"
            onClick={onTogglePassword}
            aria-label={showPassword ? "Hide password text" : "Show password text"}
          >
            <span role="img" aria-hidden="true">
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </button>
        )}
      </div>
      {children}
    </div>
  );
};

export default FormField;