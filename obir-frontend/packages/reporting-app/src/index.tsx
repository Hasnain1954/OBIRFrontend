import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import ReportingRoutes from './routes';

const rootElement = document.getElementById('root');

if (rootElement) {
  const root = createRoot(rootElement);
  root.render(
    <StrictMode>
      <BrowserRouter>
        <div style={{ padding: '2rem' }}>
          <h1>Reporting Module (Standalone)</h1>
          <ReportingRoutes />
        </div>
      </BrowserRouter>
    </StrictMode>
  );
}
