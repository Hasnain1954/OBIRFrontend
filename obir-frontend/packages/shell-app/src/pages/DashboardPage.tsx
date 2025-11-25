/**
 * Dashboard Page
 * Purpose: Main dashboard with analytics and metrics
 * Design: Based on OBIR Management System Figma design
 * Architecture: Uses DashboardLayout from shared-ui
 * Optimization: Memoized to maintain persistent layout while modules change
 */
import { useNavigate, useLocation } from 'react-router-dom';
import { useCallback, memo } from 'react';
import DashboardLayout from '../../../shared-ui/src/components/DashboardLayout';
import './DashboardPage.css';

const DashboardPage = memo(function DashboardPage() {
  const navigate = useNavigate();
  const location = useLocation();

  // Memoize callback to prevent Sidebar re-renders
  const handleSidebarNavigation = useCallback((path: string) => {
    navigate(path);
  }, [navigate]);
  
  return (
    <DashboardLayout onSidebarNavigate={handleSidebarNavigation} currentPath={location.pathname}>
      <div className="dashboard-content">
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">OBIR Dashboard</h1>
            <p className="dashboard-subtitle">Monitor, manage, and improve healthcare quality standards</p>
          </div>
          <div className="dashboard-actions">
            <button className="btn-secondary">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M3 3h14M3 7h14M3 11h14M3 15h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              View Reports
            </button>
            <button className="btn-primary">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              Query Builder
            </button>
          </div>
        </div>

        <div className="dashboard-metrics">
          <div className="metric-card">
            <div className="metric-content">
              <h3 className="metric-title">Assessment</h3>
              <div className="metric-value">24</div>
              <p className="metric-change metric-change--positive">+5 this week</p>
            </div>
            <div className="metric-icon metric-icon--blue">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
              </svg>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-content">
              <h3 className="metric-title">Range</h3>
              <div className="metric-value">18</div>
              <p className="metric-change metric-change--positive">+2 this week</p>
            </div>
            <div className="metric-icon metric-icon--orange">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
                <path d="M13 2v7h7" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
              </svg>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-content">
              <h3 className="metric-title">Plan</h3>
              <div className="metric-value">15</div>
              <p className="metric-change metric-change--warning">+1 urgent</p>
            </div>
            <div className="metric-icon metric-icon--red">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
                <path d="M9 12h6M9 16h6" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
              </svg>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-content">
              <h3 className="metric-title">Workflow</h3>
              <div className="metric-value">9</div>
              <p className="metric-change metric-change--negative">3 pending</p>
            </div>
            <div className="metric-icon metric-icon--green">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
              </svg>
            </div>
          </div>
        </div>

        <div className="dashboard-charts">
          <div className="chart-card chart-card--large">
            <div className="chart-header">
              <h3 className="chart-title">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M2 12l6-6 4 4 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Case Trend Analytics
              </h3>
            </div>
            <div className="chart-placeholder">
              <div className="case-trend-chart">
                <div className="chart-y-axis">
                  <span>60</span>
                  <span>45</span>
                  <span>30</span>
                  <span>15</span>
                  <span>0</span>
                </div>
                <div className="chart-svg-container">
                  <svg viewBox="0 0 900 400" preserveAspectRatio="xMidYMid meet" className="trend-chart-svg">
                  <defs>
                      {/* Gradient fills for each series, top-to-bottom */}
                      <linearGradient id="trendGrad1" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="5%" style={{stopColor: '#3C83F6', stopOpacity: 0.8}} />
                        <stop offset="95%" style={{stopColor: '#3C83F6', stopOpacity: 0.1}} />
                      </linearGradient>
                      
                      <linearGradient id="trendGrad2" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="5%" style={{stopColor: '#F97415', stopOpacity: 0.3}} />
                        <stop offset="95%" style={{stopColor: '#F97415', stopOpacity: 0.05}} />
                      </linearGradient>
                      
                      <linearGradient id="trendGrad3" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" style={{stopColor: '#E24646', stopOpacity: 0.3}} />
                        <stop offset="100%" style={{stopColor: '#E24646', stopOpacity: 0.05}} />
                      </linearGradient>
                      
                      <linearGradient id="trendGrad4" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" style={{stopColor: '#16A249', stopOpacity: 0.35}} />
                        <stop offset="100%" style={{stopColor: '#16A249', stopOpacity: 0.05}} />
                      </linearGradient>
                    </defs>
                    
                    {/* Horizontal grid lines */}
                    <line x1="80" y1="330" x2="900" y2="330" stroke="#E5E7EB" strokeWidth="1" />
                    <line x1="80" y1="250" x2="900" y2="250" stroke="#E5E7EB" strokeWidth="1" />
                    <line x1="80" y1="170" x2="900" y2="170" stroke="#E5E7EB" strokeWidth="1" />
                    <line x1="80" y1="90" x2="900" y2="90" stroke="#E5E7EB" strokeWidth="1" />
                    
                    {/* Vertical line at Feb for tooltip */}
                    <line x1="240" y1="70" x2="240" y2="360" stroke="#D1D5DB" strokeWidth="2" strokeDasharray="5,5" />
                    
                    {/* Base layer: Complaints (Blue) */}
                    <path d="M 0 260 Q 160 240 240 250 Q 320 260 400 280 Q 480 300 560 280 Q 640 260 720 240 Q 800 220 900 250 L 900 360 L 0 360 Z" 
                          fill="url(#trendGrad1)" stroke="#3C83F6" strokeWidth="1" strokeLinejoin="round" strokeLinecap="round"/>
                    
                    {/* Layer 2: Incidents (Orange) - stacked on top of Complaints */}
                    <path d="M 0 240 Q 160 225 240 230 Q 320 240 400 260 Q 480 280 560 265 Q 640 245 720 225 Q 800 205 900 235 L 900 360 L 0 360 Z" 
                          fill="url(#trendGrad2)" stroke="#F97316" strokeWidth="1" strokeLinejoin="round" strokeLinecap="round"/>
                    
                    {/* Layer 3: Deaths (Red) - thin, stacked on top */}
                    <path d="M 0 235 Q 160 222 240 227 Q 320 237 400 255 Q 480 275 560 262 Q 640 242 720 222 Q 800 202 900 232 L 900 360 L 0 360 Z" 
                          fill="url(#trendGrad3)" stroke="#E24646" strokeWidth="1" strokeLinejoin="round" strokeLinecap="round"/>
                    
                    {/* Top layer: Audits (Green) - largest, at the top */}
                    <path d="M 0 160 Q 160 140 240 160 Q 320 190 400 220 Q 480 250 560 220 Q 640 180 720 140 Q 800 110 900 160 L 900 360 L 0 360 Z" 
                          fill="url(#trendGrad4)" stroke="#16A34A" strokeWidth="1" strokeLinejoin="round" strokeLinecap="round"/>
                    
                    {/* X-axis labels */}
                    <text x="80" y="385" fontSize="14" fill="#6B7280" textAnchor="middle" fontWeight="500">Jan</text>
                    <text x="240" y="385" fontSize="14" fill="#6B7280" textAnchor="middle" fontWeight="500">Feb</text>
                    <text x="400" y="385" fontSize="14" fill="#6B7280" textAnchor="middle" fontWeight="500">Mar</text>
                    <text x="560" y="385" fontSize="14" fill="#6B7280" textAnchor="middle" fontWeight="500">Apr</text>
                    <text x="720" y="385" fontSize="14" fill="#6B7280" textAnchor="middle" fontWeight="500">May</text>
                    <text x="880" y="385" fontSize="14" fill="#6B7280" textAnchor="middle" fontWeight="500">Jun</text>
                    
                    {/* Data points (circles) at each month */}
                    <circle cx="80" cy="260" r="3.5" fill="#3C83F6" stroke="white" strokeWidth="1.5" />
                    <circle cx="240" cy="250" r="3.5" fill="#3C83F6" stroke="white" strokeWidth="1.5" />
                    <circle cx="400" cy="280" r="3.5" fill="#3C83F6" stroke="white" strokeWidth="1.5" />
                    <circle cx="560" cy="280" r="3.5" fill="#3C83F6" stroke="white" strokeWidth="1.5" />
                    <circle cx="720" cy="240" r="3.5" fill="#3C83F6" stroke="white" strokeWidth="1.5" />
                    <circle cx="900" cy="250" r="3.5" fill="#3C83F6" stroke="white" strokeWidth="1.5" />
                  </svg>
                  
                  {/* Tooltip at Feb */}
                  <div className="chart-tooltip">
                    <div className="tooltip-header">Feb</div>
                    <div className="tooltip-item tooltip-item--blue">Assessments : 18</div>
                    <div className="tooltip-item tooltip-item--orange">Ranges : 3</div>
                    <div className="tooltip-item tooltip-item--red">Plans : 0</div>
                    <div className="tooltip-item tooltip-item--green">Workflows : 12</div>
                  </div>
                </div>
              </div>
              
              {/* Chart Legend */}
              <div className="chart-legend-trend">
                <div className="legend-item-trend">
                  <svg width="16" height="16" viewBox="0 0 16 16" style={{marginRight: '6px'}}>
                    <line x1="2" y1="14" x2="14" y2="2" stroke="#3C83F6" strokeWidth="2.5" strokeLinecap="round"/>
                    <circle cx="14" cy="2" r="2.5" fill="#3C83F6"/>
                  </svg>
                  <span className="legend-label-trend" style={{color: '#3C83F6'}}>Assessments</span>
                </div>
                <div className="legend-item-trend">
                  <svg width="16" height="16" viewBox="0 0 16 16" style={{marginRight: '6px'}}>
                    <line x1="2" y1="14" x2="14" y2="2" stroke="#F97316" strokeWidth="2.5" strokeLinecap="round"/>
                    <circle cx="14" cy="2" r="2.5" fill="#F97316"/>
                  </svg>
                  <span className="legend-label-trend" style={{color: '#F97316'}}>Ranges</span>
                </div>
                <div className="legend-item-trend">
                  <svg width="16" height="16" viewBox="0 0 16 16" style={{marginRight: '6px'}}>
                    <line x1="2" y1="14" x2="14" y2="2" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round"/>
                    <circle cx="14" cy="2" r="2.5" fill="#DC2626"/>
                  </svg>
                  <span className="legend-label-trend" style={{color: '#DC2626'}}>Plans</span>
                </div>
                <div className="legend-item-trend">
                  <svg width="16" height="16" viewBox="0 0 16 16" style={{marginRight: '6px'}}>
                    <line x1="2" y1="14" x2="14" y2="2" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round"/>
                    <circle cx="14" cy="2" r="2.5" fill="#16A34A"/>
                  </svg>
                  <span className="legend-label-trend" style={{color: '#16A34A'}}>Workflows</span>
                </div>
              </div>
            </div>
          </div>

          <div className="chart-card">
            <div className="chart-header">
              <h3 className="chart-title">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16z" stroke="currentColor" strokeWidth="2"/>
                </svg>
                Performance
              </h3>
            </div>
            <div className="chart-placeholder chart-placeholder--small">
              <div className="performance-container">
                <div className="performance-gauge-wrapper">
                  <svg viewBox="0 0 200 200" className="performance-gauge-svg">
                    <defs>
                      <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style={{stopColor: '#16A34A'}} />
                        <stop offset="100%" style={{stopColor: '#F97415'}} />
                      </linearGradient>
                    </defs>
                    
                    {/* Background circle */}
                    <circle cx="100" cy="100" r="85" fill="none" stroke="#E5E7EB" strokeWidth="8" />
                    
                    {/* Progress arc - 87% */}
                    <circle
                      cx="100"
                      cy="100"
                      r="85"
                      fill="none"
                      stroke="url(#gaugeGradient)"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray="467.6 538.78"
                      transform="rotate(-90 100 100)"
                      style={{
                        transition: 'stroke-dasharray 0.5s ease'
                      }}
                    />
                    
                    {/* Center text background */}
                    <circle cx="100" cy="100" r="60" fill="#FFFFFF" />
                  </svg>
                  
                  {/* Center text */}
                  <div className="gauge-center-text">
                    <div className="gauge-value">87%</div>
                    <div className="gauge-label">Good</div>
                  </div>
                </div>
              </div>
              
              {/* KPI Indicators */}
              <div className="performance-kpis">
                <div className="kpi-item">
                  <div className="kpi-content">
                    <span className="kpi-name">Response Time</span>
                    <span className="kpi-value">92%</span>
                  </div>
                  <svg width="20" height="20" viewBox="0 0 24 24" className="kpi-arrow" style={{color: '#16A34A'}}>
                    <path d="M7 16l5-5 5 5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                
                <div className="kpi-item">
                  <div className="kpi-content">
                    <span className="kpi-name">Resolution Rate</span>
                    <span className="kpi-value">85%</span>
                  </div>
                  <svg width="20" height="20" viewBox="0 0 24 24" className="kpi-arrow" style={{color: '#16A34A'}}>
                    <path d="M7 16l5-5 5 5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                
                <div className="kpi-item">
                  <div className="kpi-content">
                    <span className="kpi-name">Compliance</span>
                    <span className="kpi-value">94%</span>
                  </div>
                  <svg width="20" height="20" viewBox="0 0 24 24" className="kpi-arrow" style={{color: '#16A34A'}}>
                    <path d="M7 16l5-5 5 5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                
                <div className="kpi-item">
                  <div className="kpi-content">
                    <span className="kpi-name">User Satisfaction</span>
                    <span className="kpi-value">78%</span>
                  </div>
                  <svg width="20" height="20" viewBox="0 0 24 24" className="kpi-arrow" style={{color: '#16A34A'}}>
                    <path d="M7 16l5-5 5 5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="dashboard-bottom-grid">
          <div className="cases-section">
            <div className="section-header">
              <h3 className="section-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" fill="currentColor"/>
                </svg>
                Recent Cases
              </h3>
              <a href="#" className="view-all-link">View All →</a>
            </div>
            <p className="section-subtitle">Latest submissions requiring attention</p>
            
            <div className="cases-list">
              <div className="case-item">
                <div className="case-type case-type--complaint">Complaint</div>
                <div className="case-details">
                  <p className="case-title">Poor communication during consultation</p>
                  <p className="case-meta">CMP-234567 • Due: 1/25/2024</p>
                </div>
                <span className="case-badge case-badge--medium">Medium</span>
                <button className="case-action-btn">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  View
                </button>
              </div>

              <div className="case-item">
                <div className="case-type case-type--incident">Incident</div>
                <div className="case-details">
                  <p className="case-title">Patient fall in Ward 3</p>
                  <p className="case-meta">INC-789012 • Due: 1/22/2024</p>
                </div>
                <span className="case-badge case-badge--high">High</span>
                <button className="case-action-btn">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  View
                </button>
              </div>

              <div className="case-item">
                <div className="case-type case-type--death">Death</div>
                <div className="case-details">
                  <p className="case-title">Unexpected death notification</p>
                  <p className="case-meta">DTH-345678 • Due: 1/23/2024</p>
                </div>
                <span className="case-badge case-badge--critical">Critical</span>
                <button className="case-action-btn">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  View
                </button>
              </div>
            </div>
          </div>

          <div className="tasks-section">
            <div className="section-header">
              <h3 className="section-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Pending Tasks
              </h3>
              <a href="#" className="view-all-link">View All</a>
            </div>
            <p className="section-subtitle">Actions requiring immediate attention</p>
            
            <div className="tasks-list">
              <div className="task-item">
                <div className="task-content">
                  <p className="task-title">Review RCA for incident INC-789012</p>
                  <p className="task-date">Due: 1/22/2024</p>
                </div>
                <span className="task-badge task-badge--high">High</span>
              </div>

              <div className="task-item">
                <div className="task-content">
                  <p className="task-title">Complete audit follow-up AUD-456789</p>
                  <p className="task-date">Due: 1/24/2024</p>
                </div>
                <span className="task-badge task-badge--medium">Medium</span>
              </div>

              <div className="task-item">
                <div className="task-content">
                  <p className="task-title">Send acknowledgment letter CMP-234567</p>
                  <p className="task-date">Due: 1/21/2024</p>
                </div>
                <span className="task-badge task-badge--high">High</span>
              </div>
            </div>
          </div>
        </div>

        <div className="activity-flow-section">
          <div className="section-header">
            <h3 className="section-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <polyline points="13 2 13 9 20 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Activity Flow
            </h3>
          </div>
          <p className="activity-flow-subtitle">Case activity distribution over time</p>
          
          <div className="activity-flow-chart">
            <div className="chart-y-axis">
              <span>32</span>
              <span>24</span>
              <span>16</span>
              <span>8</span>
              <span>0</span>
            </div>
            <div className="chart-container">
              <svg viewBox="0 0 1000 300" preserveAspectRatio="xMidYMid meet" className="activity-chart-svg">
                <defs>
                  <linearGradient id="grad1" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style={{stopColor: '#3C83F6', stopOpacity: 0.4}} />
                    <stop offset="100%" style={{stopColor: '#3C83F6', stopOpacity: 0.05}} />
                  </linearGradient>
                  <linearGradient id="grad2" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style={{stopColor: '#F97316', stopOpacity: 0.4}} />
                    <stop offset="100%" style={{stopColor: '#F97316', stopOpacity: 0.05}} />
                  </linearGradient>
                  <linearGradient id="grad3" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style={{stopColor: '#16A34A', stopOpacity: 0.4}} />
                    <stop offset="100%" style={{stopColor: '#16A34A', stopOpacity: 0.05}} />
                  </linearGradient>
                  <linearGradient id="grad4" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style={{stopColor: '#A855F7', stopOpacity: 0.4}} />
                    <stop offset="100%" style={{stopColor: '#A855F7', stopOpacity: 0.05}} />
                  </linearGradient>
                </defs>
                
                {/* Grid lines */}
                <line x1="0" y1="240" x2="1000" y2="240" stroke="#E2E8F0" strokeWidth="1" />
                <line x1="0" y1="180" x2="1000" y2="180" stroke="#E2E8F0" strokeWidth="1" />
                <line x1="0" y1="120" x2="1000" y2="120" stroke="#E2E8F0" strokeWidth="1" />
                <line x1="0" y1="60" x2="1000" y2="60" stroke="#E2E8F0" strokeWidth="1" />
                
                {/* Vertical line at 3PM for tooltip */}
                <line x1="570" y1="40" x2="570" y2="280" stroke="#D1D5DB" strokeWidth="2" strokeDasharray="5,5" />
                
                {/* Base layer: Complaints (Blue) */}
                <path d="M 0 220 Q 125 210 250 190 Q 375 170 500 160 Q 625 150 750 170 Q 875 190 1000 220 L 1000 280 L 0 280 Z" 
                      fill="url(#grad1)" stroke="#3C83F6" strokeWidth="1" strokeLinejoin="round" strokeLinecap="round"/>
                
                {/* Layer 2: Incidents (Orange) - stacked */}
                <path d="M 0 210 Q 125 195 250 170 Q 375 155 500 145 Q 625 140 750 160 Q 875 180 1000 210 L 1000 280 L 0 280 Z" 
                      fill="url(#grad2)" stroke="#F97316" strokeWidth="1" strokeLinejoin="round" strokeLinecap="round"/>
                
                {/* Layer 3: Audits (Green) - stacked */}
                <path d="M 0 200 Q 125 180 250 150 Q 375 130 500 120 Q 625 120 750 145 Q 875 170 1000 200 L 1000 280 L 0 280 Z" 
                      fill="url(#grad3)" stroke="#16A34A" strokeWidth="1" strokeLinejoin="round" strokeLinecap="round"/>
                
                {/* Top layer: Resolved (Purple) - stacked */}
                <path d="M 0 180 Q 125 160 250 130 Q 375 110 500 100 Q 625 110 750 130 Q 875 160 1000 180 L 1000 280 L 0 280 Z" 
                      fill="url(#grad4)" stroke="#A855F7" strokeWidth="1" strokeLinejoin="round" strokeLinecap="round"/>
                
                {/* X-axis labels */}
                <text x="0" y="270" fontSize="13" fill="#6B7280" textAnchor="middle" fontWeight="500">6AM</text>
                <text x="143" y="270" fontSize="13" fill="#6B7280" textAnchor="middle" fontWeight="500">9AM</text>
                <text x="286" y="270" fontSize="13" fill="#6B7280" textAnchor="middle" fontWeight="500">12PM</text>
                <text x="430" y="270" fontSize="13" fill="#6B7280" textAnchor="middle" fontWeight="500">3PM</text>
                <text x="570" y="270" fontSize="13" fill="#6B7280" textAnchor="middle" fontWeight="500">3PM</text>
                <text x="714" y="270" fontSize="13" fill="#6B7280" textAnchor="middle" fontWeight="500">6PM</text>
                <text x="857" y="270" fontSize="13" fill="#6B7280" textAnchor="middle" fontWeight="500">9PM</text>
                <text x="1000" y="270" fontSize="13" fill="#6B7280" textAnchor="middle" fontWeight="500">12AM</text>
              </svg>
              
              {/* Tooltip at 3PM */}
              <div className="activity-tooltip">
                <div className="tooltip-header">3PM</div>
                <div className="tooltip-item tooltip-item--blue">Assessments : 18</div>
                <div className="tooltip-item tooltip-item--orange">Ranges : 3</div>
                <div className="tooltip-item tooltip-item--green">Plans : 12</div>
                <div className="tooltip-item tooltip-item--purple">Workflows : 0</div>
              </div>
            </div>
          </div>

          <div className="activity-legend">
            <div className="legend-item">
              <span className="legend-dot legend-dot--blue"></span>
              <span className="legend-label">Assessments</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot legend-dot--orange"></span>
              <span className="legend-label">Ranges</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot legend-dot--green"></span>
              <span className="legend-label">Plans</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot legend-dot--purple"></span>
              <span className="legend-label">Workflows</span>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
});

export default DashboardPage;
