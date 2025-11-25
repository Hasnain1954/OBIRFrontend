/**
 * Constants
 * Purpose: Application-wide constants
 */
export const ACCESS_TIERS = {
  TIER_1A: '1A', // NASC Assessor
  TIER_1B: '1B', // Service Provider
  TIER_2A: '2A', // NASC Planner
  TIER_2B: '2B', // NASC Calculator
  TIER_3: '3', // NASC Supervisor
  TIER_4: '4', // NASC Manager
  TIER_5: '5', // National Viewer
  TIER_6: '6', // System Administrator
} as const;

export const API_TIMEOUT = 15000; // 15 seconds

export const AUTOSAVE_INTERVAL = 30000; // 30 seconds

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 25,
  PAGE_SIZE_OPTIONS: [10, 25, 50, 100],
} as const;
