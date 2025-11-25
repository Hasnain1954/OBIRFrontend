import { Routes, Route } from 'react-router-dom';
import ReportsPage from './pages/ReportsPage';

export default function ReportingRoutes() {
  return (
    <Routes>
      <Route index element={<ReportsPage />} />
    </Routes>
  );
}
