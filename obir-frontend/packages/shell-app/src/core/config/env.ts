/**
 * Environment Configuration
 * Purpose: Centralized environment variable access
 * Security: No sensitive data exposed to client
 */
export const ENV = {
  REACT_APP_API_BASE_URL: process.env.REACT_APP_API_BASE_URL || 'https://api.obir.govt.nz',
  REACT_APP_ASSESSMENT_APP_URL:
    process.env.REACT_APP_ASSESSMENT_APP_URL ||
    'https://assessment.obir.govt.nz/remoteEntry.js',
  REACT_APP_RANGE_APP_URL:
    process.env.REACT_APP_RANGE_APP_URL || 'https://range.obir.govt.nz/remoteEntry.js',
  REACT_APP_PLAN_APP_URL:
    process.env.REACT_APP_PLAN_APP_URL || 'https://plan.obir.govt.nz/remoteEntry.js',
  REACT_APP_WORKFLOW_APP_URL:
    process.env.REACT_APP_WORKFLOW_APP_URL || 'https://workflow.obir.govt.nz/remoteEntry.js',
  REACT_APP_REPORTING_APP_URL:
    process.env.REACT_APP_REPORTING_APP_URL || 'https://reporting.obir.govt.nz/remoteEntry.js',
  REACT_APP_ADMIN_APP_URL:
    process.env.REACT_APP_ADMIN_APP_URL || 'https://admin.obir.govt.nz/remoteEntry.js',
  REACT_APP_FEATURE_OFFLINE: process.env.REACT_APP_FEATURE_OFFLINE === 'true',
  REACT_APP_FEATURE_SSO: process.env.REACT_APP_FEATURE_SSO === 'true',
  REACT_APP_FEATURE_BI: process.env.REACT_APP_FEATURE_BI === 'true',
  NODE_ENV: process.env.NODE_ENV || 'development',
} as const;
