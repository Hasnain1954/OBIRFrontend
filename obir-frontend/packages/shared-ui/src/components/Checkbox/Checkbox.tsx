/**
 * Checkbox Component
 * Purpose: Reusable checkbox input
 */
import React, { forwardRef } from 'react';
import './Checkbox.css';

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  error?: string;
  helperText?: string;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, error, helperText, className = '', ...props }, ref) => {
    return (
      <div className={`checkbox-wrapper ${className}`}>
        <div className="checkbox-container">
          <input
            ref={ref}
            type="checkbox"
            className={`checkbox-input ${error ? 'checkbox-error' : ''}`}
            {...props}
          />
          {label && (
            <label className="checkbox-label" htmlFor={props.id || props.name}>
              {label}
            </label>
          )}
        </div>
        {error && <span className="checkbox-error-text">{error}</span>}
        {helperText && !error && <span className="checkbox-helper-text">{helperText}</span>}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';

export default Checkbox;
