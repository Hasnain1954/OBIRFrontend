/**
 * Metrics Grid Component
 * Grid container for displaying multiple metric cards
 */
import React from 'react';
import styles from './MetricsGrid.module.css';

export interface MetricsGridProps {
  children: React.ReactNode;
}

export const MetricsGrid: React.FC<MetricsGridProps> = ({ children }) => {
  return <div className={styles['metrics-grid']}>{children}</div>;
};

export default MetricsGrid;
