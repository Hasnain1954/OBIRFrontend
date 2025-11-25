/**
 * Metrics Card Component
 * Displays a single metric with icon, label, value, and change info
 */
import React from 'react';
import styles from './MetricsCard.module.css';

export type MetricIconColor = 'blue' | 'orange' | 'purple' | 'red';

export interface MetricsCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  change?: string;
  iconColor?: MetricIconColor;
}

export const MetricsCard: React.FC<MetricsCardProps> = ({
  icon,
  label,
  value,
  change,
  iconColor = 'blue',
}) => {
  return (
    <div className={styles['metric-card']}>
      <div className={`${styles['metric-icon']} ${styles[`metric-icon--${iconColor}`]}`}>
        {icon}
      </div>
      <div className={styles['metric-content']}>
        <p className={styles['metric-label']}>{label}</p>
        <h3 className={styles['metric-value']}>{value}</h3>
        {change && <p className={styles['metric-change']}>{change}</p>}
      </div>
    </div>
  );
};

export default MetricsCard;
