/**
 * Reset Password Page
 * Purpose: Password reset request flow
 * Security: Email-based password reset with token validation
 */
import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/core/api/apiClient';
import styles from './LoginPage.module.css';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await api.post('/api/auth/reset-password', { email });
      setIsSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send reset link. Please try again.');
      console.error('Reset password error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackToLogin = () => {
    navigate('/login');
  };

  return (
    <div className={styles.loginContainer}>
      {/* Logo and Title */}
      <div className={styles.loginHeader}>
        <div className={styles.logo}>
          <svg className={styles.logoIcon} viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Outer Circle */}
            <circle cx="100" cy="100" r="95" fill="#5D9121" />
            
            {/* Top Leaf */}
            <ellipse cx="100" cy="40" rx="18" ry="35" fill="#E8F5E9" opacity="0.9" />
            
            {/* Right Leaf */}
            <ellipse cx="160" cy="100" rx="18" ry="35" fill="#E8F5E9" opacity="0.9" transform="rotate(90 160 100)" />
            
            {/* Bottom Leaf */}
            <ellipse cx="100" cy="160" rx="18" ry="35" fill="#E8F5E9" opacity="0.9" />
            
            {/* Left Leaf */}
            <ellipse cx="40" cy="100" rx="18" ry="35" fill="#E8F5E9" opacity="0.9" transform="rotate(90 40 100)" />
          </svg>
        </div>
        <h1 className={styles.title}>Reset Password</h1>
        <p className={styles.subtitle}>Enter your email to receive a reset code</p>
      </div>

      {/* Step Indicator */}
      <div className={styles.stepIndicator}>
        <div className={`${styles.stepCircle} ${styles.active}`}>1</div>
        <div className={styles.stepLine}></div>
        <div className={`${styles.stepCircle} ${styles.inactive}`}>2</div>
        <div className={styles.stepLine}></div>
        <div className={`${styles.stepCircle} ${styles.inactive}`}>3</div>
      </div>

      {/* Reset Password Card */}
      <div className={styles.loginCard}>
        {!isSuccess ? (
          <>
            <div className={styles.cardHeader}>
              <svg className={styles.userIcon} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M22 6l-10 7L2 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <h2 className={styles.cardTitle}>Enter Email Address</h2>
            </div>

            <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>
              We'll send you a verification code to reset your password
            </p>

            <form className={styles.form} onSubmit={handleSubmit}>
              {/* Error Alert */}
              {error && (
                <div className={styles.errorAlert} role="alert">
                  <svg className={styles.errorIcon} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                  </svg>
                  <span>{error}</span>
                </div>
              )}

              {/* Email Field */}
              <div className={styles.inputGroup}>
                <label htmlFor="email" className={styles.label}>Email Address</label>
                <div className={styles.inputWrapper}>
                  <svg className={styles.inputIcon} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M22 6l-10 7L2 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <input
                    type="email"
                    id="email"
                    className={`${styles.input} ${error ? styles.error : ''}`}
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={isSubmitting}
                    autoComplete="email"
                    aria-label="Email address"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className={styles.submitButton}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Sending...' : 'Send Reset Code'}
              </button>
            </form>
          </>
        ) : (
          <>
            <div className={styles.cardHeader}>
              <svg className={styles.userIcon} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M22 4L12 14.01l-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <h2 className={styles.cardTitle}>Check Your Email</h2>
            </div>

            <div style={{ padding: '1rem 0' }}>
              <p style={{ fontSize: '0.95rem', color: '#374151', marginBottom: '1rem', lineHeight: '1.6' }}>
                We've sent a password reset code to:
              </p>
              <p style={{ fontSize: '1rem', color: '#1f2937', fontWeight: '600', marginBottom: '1.5rem' }}>
                {email}
              </p>
              <p style={{ fontSize: '0.9rem', color: '#6b7280', lineHeight: '1.6' }}>
                Please check your inbox and enter the code to reset your password. The code will expire in 1 hour.
              </p>
            </div>

            <button
              type="button"
              className={styles.submitButton}
              onClick={handleBackToLogin}
              style={{ marginTop: '0.75rem' }}
            >
              Back to Login
            </button>

            <p style={{ fontSize: '0.85rem', color: '#9ca3af', marginTop: '0.75rem', textAlign: 'center' }}>
              Didn't receive the code?{' '}
              <button
                onClick={() => setIsSuccess(false)}
                style={{
                  color: '#6b8e23',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  padding: 0
                }}
              >
                Resend
              </button>
            </p>
          </>
        )}

        {/* Sign in link */}
        {!isSuccess && (
          <div className={styles.signInLink}>
            Remember your password?<a href="/login" onClick={(e) => { e.preventDefault(); handleBackToLogin(); }}>Sign in here</a>
          </div>
        )}
      </div>
    </div>
  );
}
