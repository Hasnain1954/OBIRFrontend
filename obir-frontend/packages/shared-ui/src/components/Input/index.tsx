/**
 * Input Component
 * Purpose: Accessible form input with validation
 * Reuse: All forms across modules
 */
import { InputHTMLAttributes, forwardRef } from 'react';
import './styles.css';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, id, className = '', ...props }, ref) => {
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
    const hasError = Boolean(error);

    return (
      <div className={`obir-input-wrapper ${className}`}>
        {label && (
          <label htmlFor={inputId} className="obir-input-label">
            {label}
            {props.required && <span className="obir-input-required">*</span>}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`obir-input ${hasError ? 'obir-input--error' : ''}`}
          aria-invalid={hasError}
          aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
          {...props}
        />
        {error && (
          <span id={`${inputId}-error`} className="obir-input-error" role="alert">
            {error}
          </span>
        )}
        {helperText && !error && (
          <span id={`${inputId}-helper`} className="obir-input-helper">
            {helperText}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
