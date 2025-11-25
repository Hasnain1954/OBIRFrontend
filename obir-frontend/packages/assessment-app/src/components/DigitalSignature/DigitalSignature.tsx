/**
 * Digital Signature Component
 * Purpose: Capture signature for assessment approval
 */
import React, { useRef, useState, useEffect } from 'react';
import { Button } from 'shared-ui';
import './DigitalSignature.css';

export interface DigitalSignatureProps {
  onSign: (signature: string) => void;
  onClear?: () => void;
  signature?: string;
  disabled?: boolean;
  label?: string;
  helperText?: string;
  error?: string;
}

const DigitalSignature: React.FC<DigitalSignatureProps> = ({
  onSign,
  onClear,
  signature,
  disabled = false,
  label = 'Digital Signature',
  helperText = 'Please sign below to confirm this assessment',
  error,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(!!signature);

  useEffect(() => {
    if (signature && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.onload = () => {
        ctx?.drawImage(img, 0, 0);
      };
      img.src = signature;
      setHasSignature(true);
    }
  }, [signature]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (disabled) return;
    setIsDrawing(true);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx && canvas) {
      const rect = canvas.getBoundingClientRect();
      ctx.beginPath();
      ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || disabled) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx && canvas) {
      const rect = canvas.getBoundingClientRect();
      ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    setHasSignature(true);
    const canvas = canvasRef.current;
    if (canvas) {
      const signatureData = canvas.toDataURL('image/png');
      onSign(signatureData);
    }
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setHasSignature(false);
      onClear?.();
    }
  };

  return (
    <div className="signature-wrapper">
      {label && <label className="signature-label">{label}</label>}
      {helperText && <p className="signature-helper">{helperText}</p>}
      
      <div className={`signature-canvas-container ${error ? 'signature-error-border' : ''}`}>
        <canvas
          ref={canvasRef}
          width={600}
          height={200}
          className="signature-canvas"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
        />
        {!hasSignature && !disabled && (
          <div className="signature-placeholder">Sign here</div>
        )}
      </div>
      
      {hasSignature && !disabled && (
        <Button variant="secondary" size="sm" onClick={clearSignature}>
          Clear Signature
        </Button>
      )}
      
      {error && <span className="signature-error">{error}</span>}
    </div>
  );
};

export default DigitalSignature;
