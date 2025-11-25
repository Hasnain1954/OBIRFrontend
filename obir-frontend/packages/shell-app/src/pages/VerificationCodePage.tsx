/**
 * Verification Code Page
 * Purpose: User enters verification code sent to their email
 * Step: 2 of 3 in password reset flow
 */
import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './LoginPage.module.css';

export default function VerificationCodePage() {
  const navigate = useNavigate();
  const [verificationCode, setVerificationCode] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      // API call to verify the code
      // const response = await api.post('/api/auth/verify-code', {
      //   verificationCode,
      // });

      // Navigate to Create New Password page with token
      navigate(`/create-password?token=${verificationCode}`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid verification code. Please try again.');
      console.error('Verification error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackToReset = () => {
    navigate('/reset-password');
  };

  const handleResendCode = () => {
    setError('');
    setVerificationCode('');
    // API call to resend verification code
  };

  return (
    <div className={styles.loginContainer}>
      {/* Back Link */}
      <div style={{ width: '100%', maxWidth: '480px' }}>
        <a href="#" className={styles.backLink} onClick={(e) => { e.preventDefault(); handleBackToReset(); }}>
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
        <h1 className={styles.title}>Verify Code</h1>
        <p className={styles.subtitle}>Enter the verification code sent to your email</p>
      </div>

      {/* Step Indicator */}
      <div className={styles.stepIndicator}>
        <div className={`${styles.stepCircle} ${styles.completed}`}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M20 6L9 17l-5-5" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div className={`${styles.stepLine} ${styles.completed}`}></div>
        <div className={`${styles.stepCircle} ${styles.active}`}>2</div>
        <div className={styles.stepLine}></div>
        <div className={`${styles.stepCircle} ${styles.inactive}`}>3</div>
      </div>

      {/* Verification Code Card */}
      <div className={styles.loginCard}>
        <div className={styles.cardHeader}>
          <svg className={styles.userIcon} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="3" y="5" width="18" height="14" rx="2" ry="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M3 7l9 6 9-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <h2 className={styles.cardTitle}>Enter Verification Code</h2>
        </div>

        <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>
          We've sent a 6-digit code to your email address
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

          {/* Verification Code Field */}
          <div className={styles.inputGroup}>
            <label htmlFor="verificationCode" className={styles.label}>Verification Code</label>
            <div className={styles.inputWrapper}>
              <svg className={styles.inputIcon} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="3" y="5" width="18" height="14" rx="2" ry="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M3 7l9 6 9-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <input
                type="text"
                id="verificationCode"
                className={styles.input}
                placeholder="Enter 6-digit code"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                required
                disabled={isSubmitting}
                autoComplete="off"
                aria-label="Verification code"
                maxLength={6}
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className={styles.submitButton}
            disabled={isSubmitting || verificationCode.length !== 6}
          >
            {isSubmitting ? 'Verifying...' : 'Verify Code'}
          </button>
        </form>

        {/* Resend Code Link */}
        <div style={{ textAlign: 'center', marginTop: '0.75rem' }}>
          <p style={{ fontSize: '0.85rem', color: '#9ca3af', margin: 0 }}>
            Didn't receive the code?{' '}
            <button
              onClick={handleResendCode}
              style={{
                color: '#5D9121',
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
        </div>

        {/* Sign in link */}
        <div className={styles.signInLink}>
          Remember your password?<a href="/login" onClick={(e) => { e.preventDefault(); navigate('/login'); }}>Sign in here</a>
        </div>
      </div>
    </div>
  );
}
