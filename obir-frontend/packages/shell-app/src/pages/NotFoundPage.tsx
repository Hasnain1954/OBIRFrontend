/**
 * Not Found Page
 * Purpose: 404 error page
 */
export default function NotFoundPage() {
  return (
    <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
      <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>404</h1>
      <h2 style={{ marginBottom: '1rem' }}>Page Not Found</h2>
      <p style={{ color: 'var(--color-text-secondary)' }}>
        The page you are looking for does not exist.
      </p>
      <p style={{ marginTop: '2rem' }}>
        <a href="/dashboard" style={{ color: 'var(--color-primary)' }}>
          Return to Dashboard
        </a>
      </p>
    </div>
  );
}
