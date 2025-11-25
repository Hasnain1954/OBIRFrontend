import { Routes, Route } from 'react-router-dom';
import AdminDashboard from './pages/AdminDashboard';
import UserManagementPage from './pages/UserManagementPage';
import ConfigurationPage from './pages/ConfigurationPage';
import AuditLogPage from './pages/AuditLogPage';

export default function AdminRoutes() {
  return (
    <Routes>
      <Route index element={<AdminDashboard />} />
      <Route path="users" element={<UserManagementPage />} />
      <Route path="config" element={<ConfigurationPage />} />
      <Route path="audit-logs" element={<AuditLogPage />} />
    </Routes>
  );
}
