import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import PlanRoutes from './routes';

const rootElement = document.getElementById('root');

if (rootElement) {
  const root = createRoot(rootElement);
  root.render(
    <StrictMode>
      <BrowserRouter>
        <div style={{ padding: '2rem' }}>
          <h1>Funding Plan Module (Standalone)</h1>
          <PlanRoutes />
        </div>
      </BrowserRouter>
    </StrictMode>
  );
}
