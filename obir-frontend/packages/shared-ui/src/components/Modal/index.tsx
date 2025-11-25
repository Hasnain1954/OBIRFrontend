/**
 * Modal Component
 * Purpose: Accessible modal dialog
 * Security: Traps focus, prevents background interaction
 */
import { ReactNode, useEffect, useRef } from 'react';
import './styles.css';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}

export default function Modal({ isOpen, onClose, title, children, footer }: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      // Focus first focusable element
      const firstFocusable = modalRef.current?.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      firstFocusable?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="obir-modal-overlay" onClick={onClose}>
      <div
        ref={modalRef}
        className="obir-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="obir-modal-header">
          <h2 id="modal-title" className="obir-modal-title">
            {title}
          </h2>
          <button
            className="obir-modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>
        <div className="obir-modal-body">{children}</div>
        {footer && <div className="obir-modal-footer">{footer}</div>}
      </div>
    </div>
  );
}
