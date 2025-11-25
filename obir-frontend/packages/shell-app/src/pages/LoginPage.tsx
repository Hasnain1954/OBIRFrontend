/**
 * Login Page
 * Purpose: User authentication with DSS Quality System design
 * Security: Credentials never stored, httpOnly cookies only
 * Design: Based on Figma specifications
 */
import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '@/redux/hooks';
import { loginSuccess, setLoading } from '@/redux/slices/authSlice';
import { api } from '@/core/api/apiClient';
import styles from './LoginPage.module.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    dispatch(setLoading(true));

    try {
      const response = await api.post('/api/auth/login', {
        username,
        password,
        rememberMe,
      });

      const { userId, tier, organizationId } = response.data;

      dispatch(
        loginSuccess({
          userId,
          tier,
          orgId: organizationId,
        })
      );

      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid username or password');
      console.error('Login error:', err);
    } finally {
      setIsSubmitting(false);
      dispatch(setLoading(false));
    }
  };

  const handleSSOLogin = () => {
    // Redirect to Microsoft SSO login
    window.location.href = '/api/auth/sso/microsoft';
  };

  const handleForgotPassword = () => {
    navigate('/reset-password');
  };

  return (
    <div className={styles.loginContainer}>
      {/* Header */}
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
        <h1 className={styles.title}>OBIR System</h1>
        <p className={styles.subtitle}>Secure access to quality assurance systems</p>
      </div>

      {/* Login Card */}
      <div className={styles.loginCard}>
        <div className={styles.cardHeader}>
          <svg className={styles.userIcon} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12 14C8.13401 14 5 17.134 5 21H19C19 17.134 15.866 14 12 14Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <h2 className={styles.cardTitle}>Login</h2>
        </div>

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

          {/* Username Field */}
          <div className={styles.inputGroup}>
            <label htmlFor="username" className={styles.label}>Username</label>
            <div className={styles.inputWrapper}>
              <svg className={styles.inputIcon} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M22 6l-10 7L2 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <input
                type="text"
                id="username"
                className={`${styles.input} ${error ? styles.error : ''}`}
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={isSubmitting}
                autoComplete="username"
                aria-label="Username"
              />
            </div>
          </div>

          {/* Password Field */}
          <div className={styles.inputGroup}>
            <label htmlFor="password" className={styles.label}>Password</label>
            <div className={styles.passwordWrapper}>
              <div className={styles.inputWrapper}>
                <svg className={styles.inputIcon} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M7 11V7a5 5 0 0110 0v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  className={`${styles.input} ${error ? styles.error : ''}`}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isSubmitting}
                  autoComplete="current-password"
                  aria-label="Password"
                  style={{ paddingRight: '3rem' }}
                />
                <button
                  type="button"
                  className={styles.togglePassword}
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  tabIndex={0}
                >
                  {showPassword ? (
                    <svg className={styles.eyeIcon} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  ) : (
                    <svg className={styles.eyeIcon} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Remember Me & Forgot Password */}
          <div className={styles.rememberRow}>
            <div className={styles.checkboxWrapper}>
              <input
                type="checkbox"
                id="rememberMe"
                className={styles.checkbox}
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={isSubmitting}
              />
              <label htmlFor="rememberMe" className={styles.checkboxLabel}>
                Remember me
              </label>
            </div>
            <a
              href="#"
              className={styles.forgotPassword}
              onClick={(e) => {
                e.preventDefault();
                handleForgotPassword();
              }}
            >
              Forgot password?
            </a>
          </div>

          {/* Sign In Button */}
          <button
            type="submit"
            className={styles.submitButton}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>

          {/* Divider */}
          <div className={styles.divider}>OR</div>

          {/* SSO Button */}
          <button
            type="button"
            className={styles.ssoButton}
            onClick={handleSSOLogin}
            disabled={isSubmitting}
          >
            <svg className={styles.microsoftIcon} viewBox="0 0 23 23" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M0 0h11v11H0z" fill="#f25022"/>
              <path d="M12 0h11v11H12z" fill="#00a4ef"/>
              <path d="M0 12h11v11H0z" fill="#7fba00"/>
              <path d="M12 12h11v11H12z" fill="#ffb900"/>
            </svg>
            Sign in with Microsoft SSO
          </button>
        </form>
      </div>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerLinks}>
          <a href="/public" className={styles.footerLink}>Public Portal</a>
          <span className={styles.separator}>•</span>
          <a href="/help" className={styles.footerLink}>Help & Support</a>
          <span className={styles.separator}>•</span>
          <a href="tel:111" className={styles.footerLink}>Emergency: 111</a>
        </div>
        <p className={styles.securityNotice}>Protected by enterprise-grade security and encryption</p>
      </footer>
    </div>
  );
}
