/**
 * Select Component
 * Purpose: Reusable dropdown select input
 */
import React, { forwardRef } from 'react';
import './Select.css';

export interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
  label?: string;
  error?: string;
  helperText?: string;
  options: SelectOption[];
  placeholder?: string;
  onChange?: (value: string) => void;
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, helperText, options, placeholder, onChange, className = '', ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      onChange?.(e.target.value);
    };

    return (
      <div className={`select-wrapper ${className}`}>
        {label && (
          <label className="select-label" htmlFor={props.id || props.name}>
            {label}
            {props.required && <span className="required-mark">*</span>}
          </label>
        )}
        <select
          ref={ref}
          className={`select-input ${error ? 'select-error' : ''}`}
          onChange={handleChange}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
        {error && <span className="select-error-text">{error}</span>}
        {helperText && !error && <span className="select-helper-text">{helperText}</span>}
      </div>
    );
  }
);

Select.displayName = 'Select';

export default Select;
