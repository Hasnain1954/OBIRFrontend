import { Routes, Route } from 'react-router-dom';
import WorkflowQueuePage from './pages/WorkflowQueuePage';

export default function WorkflowRoutes() {
  return (
    <Routes>
      <Route index element={<WorkflowQueuePage />} />
    </Routes>
  );
}
