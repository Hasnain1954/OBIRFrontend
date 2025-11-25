/**
 * KPI Card Component
 * Purpose: Display key performance indicator metrics
 */
import React from 'react';
import { Card } from 'shared-ui';
import './KPICard.css';

export interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  icon?: string;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
}

const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  subtitle,
  trend,
  icon,
  variant = 'default',
}) => {
  const getVariantClass = () => {
    switch (variant) {
      case 'primary': return 'kpi-primary';
      case 'success': return 'kpi-success';
      case 'warning': return 'kpi-warning';
      case 'error': return 'kpi-error';
      default: return 'kpi-default';
    }
  };

  return (
    <Card className={`kpi-card ${getVariantClass()}`} padding="medium">
      <div className="kpi-content">
        <div className="kpi-header">
          <h3 className="kpi-title">{title}</h3>
          {icon && <span className="kpi-icon">{icon}</span>}
        </div>
        <div className="kpi-value">{value}</div>
        {subtitle && <div className="kpi-subtitle">{subtitle}</div>}
        {trend && (
          <div className={`kpi-trend ${trend.isPositive ? 'trend-up' : 'trend-down'}`}>
            <span className="trend-arrow">{trend.isPositive ? '↑' : '↓'}</span>
            <span className="trend-value">{Math.abs(trend.value)}%</span>
            <span className="trend-label">vs last period</span>
          </div>
        )}
      </div>
    </Card>
  );
};

export default KPICard;
