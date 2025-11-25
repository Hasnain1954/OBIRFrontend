/**
 * Radio Component
 * Purpose: Reusable radio button input
 */
import React, { forwardRef } from 'react';
import './Radio.css';

export interface RadioOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface RadioProps {
  name: string;
  options: RadioOption[];
  value?: string | number;
  onChange?: (value: string | number) => void;
  label?: string;
  error?: string;
  helperText?: string;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

const Radio = forwardRef<HTMLDivElement, RadioProps>(
  (
    {
      name,
      options,
      value,
      onChange,
      label,
      error,
      helperText,
      orientation = 'vertical',
      className = '',
    },
    ref
  ) => {
    const handleChange = (optionValue: string | number) => {
      onChange?.(optionValue);
    };

    return (
      <div ref={ref} className={`radio-wrapper ${className}`}>
        {label && <span className="radio-group-label">{label}</span>}
        <div className={`radio-group radio-${orientation}`}>
          {options.map((option) => (
            <div key={option.value} className="radio-option">
              <input
                type="radio"
                id={`${name}-${option.value}`}
                name={name}
                value={option.value}
                checked={value === option.value}
                onChange={() => handleChange(option.value)}
                disabled={option.disabled}
                className={`radio-input ${error ? 'radio-error' : ''}`}
              />
              <label htmlFor={`${name}-${option.value}`} className="radio-label">
                {option.label}
              </label>
            </div>
          ))}
        </div>
        {error && <span className="radio-error-text">{error}</span>}
        {helperText && !error && <span className="radio-helper-text">{helperText}</span>}
      </div>
    );
  }
);

Radio.displayName = 'Radio';

export default Radio;
