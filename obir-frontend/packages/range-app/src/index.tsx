import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import RangeRoutes from './routes';

const rootElement = document.getElementById('root');

if (rootElement) {
  const root = createRoot(rootElement);
  root.render(
    <StrictMode>
      <BrowserRouter>
        <div style={{ padding: '2rem' }}>
          <h1>Indicative Range Module (Standalone)</h1>
          <RangeRoutes />
        </div>
      </BrowserRouter>
    </StrictMode>
  );
}
