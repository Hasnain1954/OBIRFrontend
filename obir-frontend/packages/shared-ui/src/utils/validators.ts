/**
 * Validation Utilities
 * Purpose: Common validation functions
 * Security: Input validation patterns
 */

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isValidNHI(nhi: string): boolean {
  // NZ NHI format: 3 letters + 4 digits
  const nhiRegex = /^[A-Z]{3}\d{4}$/;
  return nhiRegex.test(nhi.toUpperCase());
}

export function isValidPhoneNZ(phone: string): boolean {
  // NZ phone formats: +64 or 0 prefix
  const phoneRegex = /^(\+64|0)[2-9]\d{7,9}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
}

export function isNumeric(value: string): boolean {
  return /^\d+$/.test(value);
}

export function isDecimal(value: string): boolean {
  return /^\d+\.?\d*$/.test(value);
}

export function hasMinLength(value: string, min: number): boolean {
  return value.length >= min;
}

export function hasMaxLength(value: string, max: number): boolean {
  return value.length <= max;
}
