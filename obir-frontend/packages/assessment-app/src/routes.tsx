/**
 * Assessment Routes
 * Purpose: Exported routes for shell app
 * Architecture: Module Federation export
 */
import { Routes, Route } from 'react-router-dom';
import AssessmentListPage from './pages/AssessmentListPage';
import CreateAssessmentPage from './pages/CreateAssessmentPage';
import EditAssessmentPage from './pages/EditAssessmentPage';
import ViewAssessmentPage from './pages/ViewAssessmentPage';

export default function AssessmentRoutes() {
  return (
    <Routes>
      <Route index element={<AssessmentListPage />} />
      <Route path="new" element={<CreateAssessmentPage />} />
      <Route path=":id/edit" element={<EditAssessmentPage />} />
      <Route path=":id" element={<ViewAssessmentPage />} />
    </Routes>
  );
}
