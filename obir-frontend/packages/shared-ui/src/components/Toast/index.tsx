/**
 * Toast Component
 * Purpose: Notification toast messages
 * Reuse: Success, error, warning messages
 */
import { useEffect } from 'react';
import './styles.css';

export interface ToastProps {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
  onClose: (id: string) => void;
}

export default function Toast({ id, type, message, duration = 5000, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(id);
    }, duration);

    return () => clearTimeout(timer);
  }, [id, duration, onClose]);

  return (
    <div className={`obir-toast obir-toast--${type}`} role="alert">
      <span className="obir-toast-message">{message}</span>
      <button
        className="obir-toast-close"
        onClick={() => onClose(id)}
        aria-label="Close notification"
      >
        ×
      </button>
    </div>
  );
}
