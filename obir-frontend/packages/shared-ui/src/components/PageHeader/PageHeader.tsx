/**
 * Page Header Component
 * Reusable header component for list and detail pages
 * Displays title, subtitle, and action buttons
 */
import React from 'react';
import styles from './PageHeader.module.css';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, actions }) => {
  return (
    <div className={styles['page-header']}>
      <div className={styles['header-text']}>
        <h1 className={styles['page-title']}>{title}</h1>
        {subtitle && <p className={styles['page-subtitle']}>{subtitle}</p>}
      </div>
      {actions && <div className={styles['header-actions']}>{actions}</div>}
    </div>
  );
};

export default PageHeader;
