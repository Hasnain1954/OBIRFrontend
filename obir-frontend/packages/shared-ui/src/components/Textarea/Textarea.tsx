/**
 * Textarea Component
 * Purpose: Reusable multi-line text input
 */
import React, { forwardRef } from 'react';
import './Textarea.css';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  resize?: 'none' | 'vertical' | 'horizontal' | 'both';
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, helperText, resize = 'vertical', className = '', ...props }, ref) => {
    return (
      <div className={`textarea-wrapper ${className}`}>
        {label && (
          <label className="textarea-label" htmlFor={props.id || props.name}>
            {label}
            {props.required && <span className="required-mark">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          className={`textarea-input ${error ? 'textarea-error' : ''} resize-${resize}`}
          {...props}
        />
        {error && <span className="textarea-error-text">{error}</span>}
        {helperText && !error && <span className="textarea-helper-text">{helperText}</span>}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

export default Textarea;
