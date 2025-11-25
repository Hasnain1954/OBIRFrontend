/**
 * Likert Scale Component
 * Purpose: 1-7 rating scale for assessment questions
 */
import React from 'react';
import './LikertScale.css';

export interface LikertScaleProps {
  questionId: string;
  value?: number;
  onChange: (value: number) => void;
  label?: string;
  error?: string;
  disabled?: boolean;
  showLabels?: boolean;
  minLabel?: string;
  maxLabel?: string;
}

const LikertScale: React.FC<LikertScaleProps> = ({
  questionId,
  value,
  onChange,
  label,
  error,
  disabled = false,
  showLabels = true,
  minLabel = 'Strongly Disagree',
  maxLabel = 'Strongly Agree',
}) => {
  const scales = [1, 2, 3, 4, 5, 6, 7];

  return (
    <div className="likert-scale-wrapper">
      {label && <label className="likert-label">{label}</label>}
      
      <div className="likert-scale">
        {showLabels && <span className="likert-end-label">{minLabel}</span>}
        
        <div className="likert-options">
          {scales.map((scale) => (
            <div key={scale} className="likert-option">
              <input
                type="radio"
                id={`${questionId}-${scale}`}
                name={questionId}
                value={scale}
                checked={value === scale}
                onChange={() => onChange(scale)}
                disabled={disabled}
                className="likert-input"
              />
              <label htmlFor={`${questionId}-${scale}`} className="likert-option-label">
                {scale}
              </label>
            </div>
          ))}
        </div>
        
        {showLabels && <span className="likert-end-label">{maxLabel}</span>}
      </div>
      
      {error && <span className="likert-error">{error}</span>}
    </div>
  );
};

export default LikertScale;
