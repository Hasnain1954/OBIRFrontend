/**
 * Remote Routes Component
 * Purpose: Dynamic loading of remote micro frontend modules with persistent layout
 * Architecture: All remote modules render within shared DashboardLayout
 * Optimization: DashboardLayout is memoized to persist while modules change
 */
import { lazy, Suspense, useCallback } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import DashboardLayout from '../../../shared-ui/src/components/DashboardLayout';

// Lazy load remote modules
const AssessmentRoutes = lazy(() => import('assessmentApp/routes'));
const RangeRoutes = lazy(() => import('rangeApp/routes'));
const PlanRoutes = lazy(() => import('planApp/routes'));
const WorkflowRoutes = lazy(() => import('workflowApp/routes'));
const ReportingRoutes = lazy(() => import('reportingApp/routes'));
const AdminRoutes = lazy(() => import('adminApp/routes'));

export default function RemoteRoutes() {
  const navigate = useNavigate();
  const location = useLocation();

  // Memoize callback to prevent Sidebar re-renders
  const handleSidebarNavigation = useCallback((path: string) => {
    navigate(path);
  }, [navigate]);

  return (
    <DashboardLayout onSidebarNavigate={handleSidebarNavigation} currentPath={location.pathname}>
      <Suspense fallback={<div aria-busy="true">Loading module...</div>}>
        <Routes>
          {/* Assessment Module - Tier 2A, 3, 4, 6 */}
        <Route element={<ProtectedRoute allowedTiers={['2A', '3', '4', '6']} />}>
          <Route path="/assessments/*" element={<AssessmentRoutes />} />
        </Route>

        {/* Indicative Range Module - Tier 2B, 3, 4, 6 */}
        <Route element={<ProtectedRoute allowedTiers={['2B', '3', '4', '6']} />}>
          <Route path="/indicative-ranges/*" element={<RangeRoutes />} />
        </Route>

        {/* Funding Plan Module - Tier 2A, 2B, 3, 4, 6 */}
        <Route element={<ProtectedRoute allowedTiers={['2A', '2B', '3', '4', '6']} />}>
          <Route path="/funding-plans/*" element={<PlanRoutes />} />
        </Route>

        {/* Workflow Module - Tier 4, 6 */}
        <Route element={<ProtectedRoute allowedTiers={['4', '6']} />}>
          <Route path="/workflow/*" element={<WorkflowRoutes />} />
        </Route>

        {/* Reporting Module - All authenticated tiers */}
        <Route element={<ProtectedRoute allowedTiers={['2A', '2B', '3', '4', '5', '6']} />}>
          <Route path="/reports/*" element={<ReportingRoutes />} />
        </Route>

        {/* Admin Module - Tier 6 only */}
        <Route element={<ProtectedRoute allowedTiers={['6']} />}>
          <Route path="/admin/*" element={<AdminRoutes />} />
        </Route>
        </Routes>
      </Suspense>
    </DashboardLayout>
  );
}
