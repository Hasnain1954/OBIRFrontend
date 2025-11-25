/**
 * Create New Password Page
 * Purpose: Set new password after reset token validation
 * Security: Token-based password reset confirmation
 */
import { useState, FormEvent, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '@/core/api/apiClient';
import styles from './LoginPage.module.css';

export default function CreatePasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Token validation can be added later when backend is ready
    // For now, fields are enabled
  }, [token]);

  const validatePassword = (password: string): boolean => {
    return (
      password.length >= 8 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /[0-9]/.test(password) &&
      /[!@#$%^&*(),.?":{}|<>]/.test(password)
    );
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    // Validate passwords match
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // Validate password strength
    if (!validatePassword(newPassword)) {
      setError('Password does not meet security requirements');
      return;
    }

    setIsSubmitting(true);

    try {
      await api.post('/api/auth/create-password', {
        token,
        newPassword,
      });
      setIsSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to reset password. Please try again.');
      console.error('Create password error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackToLogin = () => {
    navigate('/verify-code');
  };

  return (
    <div className={styles.loginContainer}>
      {/* Back Link */}
      <div style={{ width: '100%', maxWidth: '480px' }}>
        <a href="/login" className={styles.backLink} onClick={(e) => { e.preventDefault(); handleBackToLogin(); }}>
          <svg className={styles.backArrow} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Back
        </a>
      </div>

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
        <h1 className={styles.title}>Create New Password</h1>
        <p className={styles.subtitle}>Choose a strong password for your account</p>
      </div>

      {/* Step Indicator */}
      <div className={styles.stepIndicator}>
        <div className={`${styles.stepCircle} ${styles.completed}`}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M20 6L9 17l-5-5" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div className={`${styles.stepLine} ${styles.completed}`}></div>
        <div className={`${styles.stepCircle} ${styles.completed}`}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M20 6L9 17l-5-5" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div className={`${styles.stepLine} ${styles.completed}`}></div>
        <div className={`${styles.stepCircle} ${styles.completed}`}>3</div>
      </div>
      <div className={styles.loginCard}>
        {!isSuccess ? (
          <>
            <div className={styles.cardHeader}>
              <svg className={styles.userIcon} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                <path d="M7 11V7a5 5 0 0110 0v4" stroke="currentColor" strokeWidth="2"/>
              </svg>
              <h2 className={styles.cardTitle}>Create New Password</h2>
            </div>

            <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>
              Choose a strong password for your account
            </p>

            <form className={styles.form} onSubmit={handleSubmit}>
              {/* Error Alert */}
              {error && (
                <div className={styles.errorAlert} role="alert">
                  <svg className={styles.errorIcon} viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                  </svg>
                  <span>{error}</span>
                </div>
              )}

              {/* New Password Field */}
              <div className={styles.inputGroup}>
                <label htmlFor="newPassword" className={styles.label}>New Password</label>
                <div className={styles.passwordWrapper}>
                  <div className={styles.inputWrapper}>
                    <svg className={styles.inputIcon} viewBox="0 0 24 24" fill="none">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                      <path d="M7 11V7a5 5 0 0110 0v4" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      id="newPassword"
                      className={styles.input}
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      disabled={isSubmitting}
                      autoComplete="new-password"
                      aria-label="New password"
                      style={{ paddingRight: '3rem' }}
                    />
                    <button
                      type="button"
                      className={styles.togglePassword}
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                    >
                      {showNewPassword ? (
                        <svg className={styles.eyeIcon} viewBox="0 0 24 24" fill="none">
                          <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" stroke="currentColor" strokeWidth="2"/>
                          <line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                      ) : (
                        <svg className={styles.eyeIcon} viewBox="0 0 24 24" fill="none">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="2"/>
                          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Confirm Password Field */}
              <div className={styles.inputGroup}>
                <label htmlFor="confirmPassword" className={styles.label}>Confirm Password</label>
                <div className={styles.passwordWrapper}>
                  <div className={styles.inputWrapper}>
                    <svg className={styles.inputIcon} viewBox="0 0 24 24" fill="none">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                      <path d="M7 11V7a5 5 0 0110 0v4" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      id="confirmPassword"
                      className={styles.input}
                      placeholder="Confirm new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      disabled={isSubmitting}
                      autoComplete="new-password"
                      aria-label="Confirm password"
                      style={{ paddingRight: '3rem' }}
                    />
                    <button
                      type="button"
                      className={styles.togglePassword}
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    >
                      {showConfirmPassword ? (
                        <svg className={styles.eyeIcon} viewBox="0 0 24 24" fill="none">
                          <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" stroke="currentColor" strokeWidth="2"/>
                          <line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                      ) : (
                        <svg className={styles.eyeIcon} viewBox="0 0 24 24" fill="none">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="2"/>
                          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Password Requirements Info Box */}
              <div className={styles.infoBox}>
                <p className={styles.infoTitle}><b>Password Requirements:</b> Minimum 8 characters with uppercase, lowercase, numbers, and special characters.</p>                
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className={styles.submitButton}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Resetting Password...' : 'Reset Password'}
              </button>
            </form>

            {/* Sign in link */}
            <div className={styles.signInLink}>
              Remember your password?<a href="/login" onClick={(e) => { e.preventDefault(); handleBackToLogin(); }}>Sign in here</a>
            </div>
          </>
        ) : (
          <>
            <div className={styles.cardHeader}>
              <svg className={styles.userIcon} viewBox="0 0 24 24" fill="none">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14" stroke="currentColor" strokeWidth="2"/>
                <path d="M22 4L12 14.01l-3-3" stroke="currentColor" strokeWidth="2"/>
              </svg>
              <h2 className={styles.cardTitle}>Password Reset Successful</h2>
            </div>

            <div style={{ padding: '1rem 0' }}>
              <p style={{ fontSize: '0.95rem', color: '#374151', marginBottom: '1rem', lineHeight: '1.6' }}>
                Your password has been successfully reset. You can now login with your new password.
              </p>
            </div>

            <button
              type="button"
              className={styles.submitButton}
              onClick={handleBackToLogin}
            >
              Continue to Login
            </button>
          </>
        )}
      </div>
    </div>
  );
}
