/**
 * Range Override Modal
 * Purpose: Override calculated range with justification
 */
import React, { useState } from 'react';
import { Modal, Input, Textarea, Button } from 'shared-ui';
import './OverrideModal.css';

export interface OverrideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOverride: (newMin: number, newMax: number, justification: string) => void;
  currentMin: number;
  currentMax: number;
}

const OverrideModal: React.FC<OverrideModalProps> = ({
  isOpen,
  onClose,
  onOverride,
  currentMin,
  currentMax,
}) => {
  const [newMin, setNewMin] = useState(currentMin);
  const [newMax, setNewMax] = useState(currentMax);
  const [justification, setJustification] = useState('');
  const [errors, setErrors] = useState<{ min?: string; max?: string; justification?: string }>({});

  const validate = () => {
    const newErrors: typeof errors = {};
    
    if (newMin <= 0) {
      newErrors.min = 'Minimum must be greater than 0';
    }
    if (newMax <= 0) {
      newErrors.max = 'Maximum must be greater than 0';
    }
    if (newMin >= newMax) {
      newErrors.min = 'Minimum must be less than maximum';
    }
    if (!justification.trim()) {
      newErrors.justification = 'Justification is required for overrides';
    }
    if (justification.trim().length < 20) {
      newErrors.justification = 'Please provide a detailed justification (minimum 20 characters)';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onOverride(newMin, newMax, justification);
      handleClose();
    }
  };

  const handleClose = () => {
    setNewMin(currentMin);
    setNewMax(currentMax);
    setJustification('');
    setErrors({});
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Override Indicative Range"
      size="medium"
    >
      <form onSubmit={handleSubmit} className="override-form">
        <div className="override-current">
          <p className="override-label">Current Calculated Range:</p>
          <p className="override-range">
            ${currentMin.toLocaleString()} - ${currentMax.toLocaleString()}
          </p>
        </div>

        <div className="override-inputs">
          <Input
            label="New Minimum ($)"
            type="number"
            value={newMin.toString()}
            onChange={(e) => setNewMin(Number(e.target.value))}
            error={errors.min}
            required
            min="0"
            step="100"
          />
          <Input
            label="New Maximum ($)"
            type="number"
            value={newMax.toString()}
            onChange={(e) => setNewMax(Number(e.target.value))}
            error={errors.max}
            required
            min="0"
            step="100"
          />
        </div>

        <Textarea
          label="Justification for Override"
          value={justification}
          onChange={(e) => setJustification(e.target.value)}
          error={errors.justification}
          helperText="Provide a detailed explanation for why this override is necessary"
          required
          rows={5}
          placeholder="Enter your justification here..."
        />

        <div className="override-warning">
          <strong>Note:</strong> Overriding the range may trigger an approval workflow.
          Please ensure your justification is comprehensive.
        </div>

        <div className="override-actions">
          <Button type="button" variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Apply Override
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default OverrideModal;
