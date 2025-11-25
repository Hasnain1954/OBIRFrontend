import { Routes, Route } from 'react-router-dom';
import RangeListPage from './pages/RangeListPage';
import CalculateRangePage from './pages/CalculateRangePage';
import ApproveRangePage from './pages/ApproveRangePage';

export default function RangeRoutes() {
  return (
    <Routes>
      <Route index element={<RangeListPage />} />
      <Route path="calculate/:assessmentId?" element={<CalculateRangePage />} />
      <Route path=":id/approve" element={<ApproveRangePage />} />
    </Routes>
  );
}
