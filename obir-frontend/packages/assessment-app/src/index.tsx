/**
 * Assessment Module Entry (Standalone Mode)
 * Purpose: For local development/testing
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import AssessmentRoutes from './routes';

const rootElement = document.getElementById('root');

if (rootElement) {
  const root = createRoot(rootElement);
  root.render(
    <StrictMode>
      <BrowserRouter>
        <div style={{ padding: '2rem' }}>
          <h1>Assessment Module (Standalone)</h1>
          <AssessmentRoutes />
        </div>
      </BrowserRouter>
    </StrictMode>
  );
}
