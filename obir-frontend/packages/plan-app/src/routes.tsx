import { Routes, Route } from 'react-router-dom';
import PlanListPage from './pages/PlanListPage';
import CreatePlanPage from './pages/CreatePlanPage';
import EditPlanPage from './pages/EditPlanPage';
import SharePlanPage from './pages/SharePlanPage';

export default function PlanRoutes() {
  return (
    <Routes>
      <Route index element={<PlanListPage />} />
      <Route path="create" element={<CreatePlanPage />} />
      <Route path=":id/edit" element={<EditPlanPage />} />
      <Route path=":id/share" element={<SharePlanPage />} />
    </Routes>
  );
}
