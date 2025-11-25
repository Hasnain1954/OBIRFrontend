/**
 * Formatting Utilities
 * Purpose: Common data formatting functions
 */

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-NZ', {
    style: 'currency',
    currency: 'NZD',
  }).format(amount);
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('en-NZ').format(d);
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('en-NZ', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
}

export function formatNHI(nhi: string): string {
  // Format: ABC1234 → ABC-1234
  if (nhi.length === 7) {
    return `${nhi.slice(0, 3)}-${nhi.slice(3)}`.toUpperCase();
  }
  return nhi.toUpperCase();
}

export function formatPhoneNZ(phone: string): string {
  // Format: 0212345678 → 021 234 5678
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10 && cleaned.startsWith('0')) {
    return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
  }
  return phone;
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
}
