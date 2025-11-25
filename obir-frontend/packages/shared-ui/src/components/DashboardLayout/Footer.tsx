/**
 * Footer Component
 * Purpose: Bottom footer with copyright and links
 * Features: Minimal, consistent across all modules
 * Architecture: Memoized to prevent re-renders when modules change
 */
import { memo } from 'react';

const Footer = memo(function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="obir-dashboard-footer">
      <div className="obir-dashboard-footer__container">
        <div className="obir-dashboard-footer__left">
          <p className="obir-dashboard-footer__copyright">
            © {currentYear} Disability Support Services. All rights reserved.
          </p>
        </div>

        <div className="obir-dashboard-footer__right">
          <a href="/privacy" className="obir-dashboard-footer__link">Privacy Policy</a>
          <a href="/terms" className="obir-dashboard-footer__link">Terms of Service</a>
          <a href="/help" className="obir-dashboard-footer__link">Help</a>
        </div>
      </div>
    </footer>
  );
});

export default Footer;
