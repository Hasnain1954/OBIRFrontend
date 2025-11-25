/**
 * DatePicker Component
 * Purpose: Date selection input (basic HTML5 date input wrapper)
 */
import React, { forwardRef } from 'react';
import './DatePicker.css';

export interface DatePickerProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  error?: string;
  helperText?: string;
}

const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(
  ({ label, error, helperText, className = '', ...props }, ref) => {
    return (
      <div className={`datepicker-wrapper ${className}`}>
        {label && (
          <label className="datepicker-label" htmlFor={props.id || props.name}>
            {label}
            {props.required && <span className="required-mark">*</span>}
          </label>
        )}
        <input
          ref={ref}
          type="date"
          className={`datepicker-input ${error ? 'datepicker-error' : ''}`}
          {...props}
        />
        {error && <span className="datepicker-error-text">{error}</span>}
        {helperText && !error && <span className="datepicker-helper-text">{helperText}</span>}
      </div>
    );
  }
);

DatePicker.displayName = 'DatePicker';

export default DatePicker;
