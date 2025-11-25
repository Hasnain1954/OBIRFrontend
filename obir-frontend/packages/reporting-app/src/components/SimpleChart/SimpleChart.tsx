/**
 * Simple Chart Component
 * Purpose: Basic bar/line chart visualization (no external library)
 */
import React from 'react';
import './SimpleChart.css';

export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

export interface SimpleChartProps {
  data: ChartDataPoint[];
  type?: 'bar' | 'line';
  title?: string;
  height?: number;
}

const SimpleChart: React.FC<SimpleChartProps> = ({
  data,
  type = 'bar',
  title,
  height = 250,
}) => {
  if (!data || data.length === 0) {
    return <div className="chart-empty">No data available</div>;
  }

  const maxValue = Math.max(...data.map(d => d.value));
  const chartHeight = height - 60; // Account for labels

  return (
    <div className="simple-chart">
      {title && <h4 className="chart-title">{title}</h4>}
      <div className="chart-container" style={{ height: `${height}px` }}>
        <div className="chart-y-axis">
          <span>{maxValue}</span>
          <span>{Math.round(maxValue / 2)}</span>
          <span>0</span>
        </div>
        <div className="chart-content">
          {type === 'bar' && (
            <div className="chart-bars">
              {data.map((point, index) => (
                <div key={index} className="bar-container">
                  <div className="bar-value">{point.value}</div>
                  <div
                    className="bar"
                    style={{
                      height: `${(point.value / maxValue) * chartHeight}px`,
                      backgroundColor: point.color || '#3b82f6',
                    }}
                  />
                  <div className="bar-label">{point.label}</div>
                </div>
              ))}
            </div>
          )}
          {type === 'line' && (
            <div className="chart-line-container" style={{ height: `${chartHeight}px` }}>
              <svg width="100%" height="100%">
                {/* Grid lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
                  <line
                    key={i}
                    x1="0"
                    y1={chartHeight * ratio}
                    x2="100%"
                    y2={chartHeight * ratio}
                    stroke="#e5e7eb"
                    strokeWidth="1"
                  />
                ))}
                {/* Line */}
                <polyline
                  points={data
                    .map((point, index) => {
                      const x = (index / (data.length - 1)) * 100;
                      const y = chartHeight - (point.value / maxValue) * chartHeight;
                      return `${x}%,${y}`;
                    })
                    .join(' ')}
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="2"
                />
                {/* Points */}
                {data.map((point, index) => {
                  const x = (index / (data.length - 1)) * 100;
                  const y = chartHeight - (point.value / maxValue) * chartHeight;
                  return (
                    <circle
                      key={index}
                      cx={`${x}%`}
                      cy={y}
                      r="4"
                      fill={point.color || '#3b82f6'}
                    />
                  );
                })}
              </svg>
              <div className="line-labels">
                {data.map((point, index) => (
                  <span key={index} className="line-label">
                    {point.label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SimpleChart;
