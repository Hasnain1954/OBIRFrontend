/**
 * Forbidden Page
 * Purpose: Access denied page styled to match DashboardLayout
 * Design: Consistent with dashboard theme and color palette
 */
import { Link } from 'react-router-dom';

export default function ForbiddenPage() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 'calc(100vh - 72px)',
      background: 'linear-gradient(135deg, #F5F7FA 0%, #EEF2F9 100%)',
      padding: '60px 20px',
    }}>
        {/* Main Content Container */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          padding: '60px 40px',
          textAlign: 'center',
          maxWidth: '600px',
          boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)',
        }}>
          {/* 403 Icon/Code */}
          <div style={{
            fontSize: '120px',
            fontWeight: '800',
            background: 'linear-gradient(135deg, #E24646 0%, #DC2626 100%)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '16px',
            lineHeight: '1',
          }}>
            403
          </div>

          {/* Main Heading */}
          <h1 style={{
            fontSize: '32px',
            fontWeight: '700',
            color: '#1D2530',
            margin: '0 0 12px 0',
            lineHeight: '1.2',
          }}>
            Access Forbidden
          </h1>

          {/* Subtitle */}
          <p style={{
            fontSize: '16px',
            color: '#627084',
            margin: '0 0 24px 0',
            lineHeight: '1.6',
          }}>
            You do not have permission to access this resource. Your current access level does not allow you to view this section.
          </p>

          {/* Info Box */}
          <div style={{
            background: '#FEF3C7',
            border: '1px solid #FCD34D',
            borderRadius: '8px',
            padding: '16px',
            marginBottom: '32px',
            textAlign: 'left',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ marginTop: '2px', flexShrink: 0 }}>
                <circle cx="12" cy="12" r="10" stroke="#F97415" strokeWidth="2" />
                <line x1="12" y1="8" x2="12" y2="12" stroke="#F97415" strokeWidth="2" />
                <circle cx="12" cy="16" r="1" fill="#F97415" />
              </svg>
              <div>
                <p style={{ margin: '0 0 4px 0', fontWeight: '600', color: '#92400E' }}>
                  Access Restriction
                </p>
                <p style={{ margin: '0', fontSize: '14px', color: '#B45309' }}>
                  If you believe you should have access, please contact your administrator.
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{
            display: 'flex',
            gap: '12px',
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}>
            <Link
              to="/dashboard"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 24px',
                background: 'linear-gradient(to right, #648A33 0%, #8ACC33 100%)',
                color: '#FFFFFF',
                textDecoration: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                fontSize: '14px',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'linear-gradient(to right, #5a7a2a 0%, #7ab830 100%)';
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(100, 138, 51, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'linear-gradient(to right, #648A33 0%, #8ACC33 100%)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" fill="currentColor" />
              </svg>
              Back to Dashboard
            </Link>

            <button
              onClick={() => window.history.back()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 24px',
                background: '#FFFFFF',
                color: '#4a5568',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                fontWeight: '600',
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#F7FAFC';
                e.currentTarget.style.borderColor = '#CBD5E0';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#FFFFFF';
                e.currentTarget.style.borderColor = '#E2E8F0';
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Go Back
            </button>
          </div>
        </div>

        {/* Footer Note */}
        <p style={{
          marginTop: '40px',
          fontSize: '12px',
          color: '#718096',
        }}>
          Error Code: 403 | If you need further assistance, contact support
        </p>
    </div>
  );
}
