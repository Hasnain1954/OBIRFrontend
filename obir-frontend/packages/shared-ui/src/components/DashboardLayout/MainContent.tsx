/**
 * MainContent Component
 * Purpose: Content area where remote modules are rendered
 * Features: Scrollable, responsive, proper spacing
 */
import { ReactNode } from 'react';

export interface MainContentProps {
  children: ReactNode;
  className?: string;
}

export default function MainContent({ children, className = '' }: MainContentProps) {
  return (
    <main className={`obir-dashboard-main ${className}`}>
      <div className="obir-dashboard-main__container">
        {children}
      </div>
    </main>
  );
}
