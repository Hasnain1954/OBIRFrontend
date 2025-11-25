# OBIR Frontend Implementation Prompt — React + TypeScript

**Document Version:** 1.1  
**Last Updated:** November 20, 2025  
**Purpose:** Single-source implementation instruction for OBIR frontend engineering team  
**Architecture:** Micro Frontends via Module Federation from Phase 1

---

## Executive Summary

Build a **secure, accessible, and scalable** React + TypeScript frontend for the Outcomes Based Indicative Range (OBIR) system — a disability support assessment and funding platform serving NASCs and EGL sites across New Zealand. The frontend enforces **seven-tier role-based access control**, supports **offline assessment workflows**, integrates with a microservices backend via API Gateway, and meets **WCAG 2.1 AA** compliance standards.

### Key Deliverables

| Deliverable | Description |
|-------------|-------------|
| **Micro Frontends** | Phase 1: Micro Frontends via Module Federation with independently deployable modules |
| **Seven-Tier RBAC** | Organization-scoped data isolation for Tiers 1A–6 with route guards and component-level permissions |
| **Offline-First Assessment** | IndexedDB storage + background sync for offline assessment capability (Release 2) |
| **Real-Time Notifications** | SignalR/WebSocket for workflow updates, approval queues, and task notifications |
| **Accessible UI** | WCAG 2.1 AA compliant; keyboard navigation, ARIA, screen reader tested |
| **Secure Authentication** | Microsoft Entra ID + MFA (Release 1), SSO (Release 3), httpOnly cookies, no localStorage tokens |
| **Performance Budgets** | LCP < 2.5s, CLS < 0.1, route chunks < 180KB gzip |
| **Three-Phase Release** | Feb 2026 (Core), Apr 2026 (Enhanced), Jun 2026 (Advanced) |

---

## 1. Technology Stack

### Core Framework
- **React 18** + TypeScript (strict mode)
- **Webpack 5 with Module Federation** (micro frontends from Phase 1)
- **React Router v6** (role-aware route guards)
- **Vite** (local development only for individual modules)

### State Management
- **Redux Toolkit** (global state) + RTK Query (API caching)
- **React Query** (optional for complex cache scenarios)
- Clear all state on logout; isolate by user

### Forms & Validation
- **React Hook Form** + **Zod** (schema validation, TypeScript type inference)

### UI & Styling
- **CSS Modules** or **Tailwind CSS** (no inline styles)
- **Accessible component library** (MUI or Headless UI + design tokens)
- WCAG 2.1 AA compliant

### API Integration
- **Centralized Axios client** (`src/core/api/apiClient.ts`)
- **OpenAPI-generated types** or manual DTOs
- **httpOnly cookies** for session tokens
- **RTK Query slices** per domain

### Real-Time & Offline
- **SignalR/WebSocket** for notifications
- **IndexedDB** (Dexie.js) for offline data
- **Service Workers** (PWA) for offline capability
- Background sync API

### Testing
- **Jest + React Testing Library** (unit/integration, 85% coverage min)
- **Playwright or Cypress** (E2E)
- **axe-core + pa11y** (accessibility audits in CI)
- **MSW** (API mocking)

### Observability
- **OpenTelemetry JS** → Azure Application Insights
- **W3C Trace Context** (traceparent) propagated
- **Error boundaries** per module

---

## 2. Architecture & Folder Structure

### 2.1 Micro Frontend Architecture (Phase 1)

**Architecture Pattern:** Module Federation from Day 1
- **Shell App (Host):** Authentication, navigation, shared providers, route orchestration
- **Remote Apps (Modules):** Independently deployable feature modules
  - `assessment-app` — Assessment workflows and forms
  - `range-app` — Indicative range calculation and approval
  - `plan-app` — Funding plan creation and collaboration
  - `workflow-app` — Workflow approval queues
  - `reporting-app` — Reports, analytics, and dashboards
  - `admin-app` — System administration and configuration
- **Shared Libraries:** Common components, design tokens, utilities
- **Independent Deployments:** Each module can be deployed separately
- **Version Contracts:** Shared dependencies managed via semantic versioning

### 2.2 Micro Frontend Project Structure

```
obir-frontend/
├── packages/
│   ├── shell-app/                    # Host application (shell)
│   │   ├── public/
│   │   │   └── index.html
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── App.tsx           # Root with remote module loaders
│   │   │   │   ├── AppShell.tsx      # Navigation, header, footer
│   │   │   │   ├── AppRoutes.tsx     # Route orchestration
│   │   │   │   └── ErrorBoundary.tsx
│   │   │   ├── core/
│   │   │   │   ├── auth/             # Shared auth provider
│   │   │   │   │   ├── AuthProvider.tsx
│   │   │   │   │   ├── authClient.ts
│   │   │   │   │   └── useAuth.ts
│   │   │   │   ├── api/              # Shared API client
│   │   │   │   │   ├── apiClient.ts
│   │   │   │   │   └── interceptors.ts
│   │   │   │   ├── telemetry/
│   │   │   │   │   └── telemetry.ts
│   │   │   │   └── config/
│   │   │   │       ├── env.ts
│   │   │   │       └── constants.ts
│   │   │   ├── routes/
│   │   │   │   ├── ProtectedRoute.tsx
│   │   │   │   ├── remoteRoutes.tsx  # Dynamic remote loading
│   │   │   │   └── routes.config.ts
│   │   │   ├── redux/
│   │   │   │   ├── store.ts          # Global store
│   │   │   │   ├── hooks.ts
│   │   │   │   └── slices/
│   │   │   │       ├── authSlice.ts
│   │   │   │       └── uiSlice.ts
│   │   │   ├── index.tsx
│   │   │   └── index.css
│   │   ├── webpack.config.js         # Module Federation config
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── shared-ui/                    # Shared component library
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── Button/
│   │   │   │   ├── Input/
│   │   │   │   ├── Modal/
│   │   │   │   ├── Table/
│   │   │   │   ├── Toast/
│   │   │   │   └── index.ts
│   │   │   ├── hooks/
│   │   │   │   ├── useDebounce.ts
│   │   │   │   └── useNotifications.ts
│   │   │   ├── utils/
│   │   │   │   ├── validators.ts
│   │   │   │   ├── formatters.ts
│   │   │   │   └── helpers.ts
│   │   │   ├── types/
│   │   │   │   └── common.ts
│   │   │   └── index.ts
│   │   ├── styles/
│   │   │   ├── globals.css
│   │   │   └── tokens.css            # Design tokens
│   │   ├── webpack.config.js         # Exports shared components
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── assessment-app/               # Remote: Assessment module
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── AssessmentForm/
│   │   │   │   ├── QuestionRenderer/
│   │   │   │   ├── LikertScaleInput/
│   │   │   │   └── AttributionPanel/
│   │   │   ├── pages/
│   │   │   │   ├── CreateAssessmentPage.tsx
│   │   │   │   ├── EditAssessmentPage.tsx
│   │   │   │   └── ViewAssessmentPage.tsx
│   │   │   ├── hooks/
│   │   │   │   └── useAutosave.ts
│   │   │   ├── api/
│   │   │   │   └── assessmentApi.ts  # RTK Query slice
│   │   │   ├── offline/              # Offline sync logic
│   │   │   │   └── offlineStorage.ts
│   │   │   ├── routes.tsx            # Exported routes
│   │   │   ├── bootstrap.tsx         # Module entry point
│   │   │   └── types.ts
│   │   ├── webpack.config.js         # Exposes Assessment module
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── range-app/                    # Remote: Indicative Range module
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── CalculationView/
│   │   │   │   ├── AttributionReview/
│   │   │   │   ├── OverrideModal/
│   │   │   │   └── ServicePackageList/
│   │   │   ├── pages/
│   │   │   │   ├── CalculateRangePage.tsx
│   │   │   │   └── ApproveRangePage.tsx
│   │   │   ├── api/
│   │   │   │   └── rangeApi.ts
│   │   │   ├── routes.tsx
│   │   │   ├── bootstrap.tsx
│   │   │   └── types.ts
│   │   ├── webpack.config.js
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── plan-app/                     # Remote: Funding Plan module
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── PlanBuilder/
│   │   │   │   ├── PlanTable/
│   │   │   │   └── CollaborationPanel/
│   │   │   ├── pages/
│   │   │   │   ├── CreatePlanPage.tsx
│   │   │   │   └── EditPlanPage.tsx
│   │   │   ├── api/
│   │   │   │   └── planApi.ts
│   │   │   ├── routes.tsx
│   │   │   ├── bootstrap.tsx
│   │   │   └── types.ts
│   │   ├── webpack.config.js
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── workflow-app/                 # Remote: Workflow & Approval module
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── ApprovalQueue/
│   │   │   │   ├── WorkflowTimeline/
│   │   │   │   └── ApprovalModal/
│   │   │   ├── pages/
│   │   │   │   └── WorkflowQueuePage.tsx
│   │   │   ├── api/
│   │   │   │   └── workflowApi.ts
│   │   │   ├── routes.tsx
│   │   │   ├── bootstrap.tsx
│   │   │   └── types.ts
│   │   ├── webpack.config.js
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── reporting-app/                # Remote: Reporting & Analytics module
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── ReportBuilder/
│   │   │   │   ├── FilterPanel/
│   │   │   │   └── ChartViewer/
│   │   │   ├── pages/
│   │   │   │   └── ReportsPage.tsx
│   │   │   ├── api/
│   │   │   │   └── reportingApi.ts
│   │   │   ├── routes.tsx
│   │   │   ├── bootstrap.tsx
│   │   │   └── types.ts
│   │   ├── webpack.config.js
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── admin-app/                    # Remote: System Admin module
│       ├── src/
│       │   ├── components/
│       │   │   ├── UserManagement/
│       │   │   ├── WeightingConfig/
│       │   │   └── BusinessRuleEditor/
│       │   ├── pages/
│       │   │   ├── AdminDashboard.tsx
│       │   │   └── UserManagementPage.tsx
│       │   ├── api/
│       │   │   └── adminApi.ts
│       │   ├── routes.tsx
│       │   ├── bootstrap.tsx
│       │   └── types.ts
│       ├── webpack.config.js
│       ├── package.json
│       └── tsconfig.json
│
├── .env.example
├── package.json                      # Root workspace config
├── pnpm-workspace.yaml               # PNPM workspaces (or npm/yarn)
├── tsconfig.json                     # Shared TypeScript config
└── CHANGELOG.md
```

### 2.3 Module Federation Configuration

**Shell App (`packages/shell-app/webpack.config.js`):**

```js
const { ModuleFederationPlugin } = require('webpack').container;
const deps = require('./package.json').dependencies;

module.exports = {
  plugins: [
    new ModuleFederationPlugin({
      name: 'shell',
      remotes: {
        assessmentApp: 'assessmentApp@http://localhost:3001/remoteEntry.js',
        rangeApp: 'rangeApp@http://localhost:3002/remoteEntry.js',
        planApp: 'planApp@http://localhost:3003/remoteEntry.js',
        workflowApp: 'workflowApp@http://localhost:3004/remoteEntry.js',
        reportingApp: 'reportingApp@http://localhost:3005/remoteEntry.js',
        adminApp: 'adminApp@http://localhost:3006/remoteEntry.js',
      },
      shared: {
        react: { singleton: true, requiredVersion: deps.react },
        'react-dom': { singleton: true, requiredVersion: deps['react-dom'] },
        'react-router-dom': { singleton: true },
        '@reduxjs/toolkit': { singleton: true },
        'react-redux': { singleton: true },
      },
    }),
  ],
};
```

**Remote App Example (`packages/assessment-app/webpack.config.js`):**

```js
const { ModuleFederationPlugin } = require('webpack').container;
const deps = require('./package.json').dependencies;

module.exports = {
  plugins: [
    new ModuleFederationPlugin({
      name: 'assessmentApp',
      filename: 'remoteEntry.js',
      exposes: {
        './routes': './src/routes.tsx',
        './AssessmentForm': './src/components/AssessmentForm',
      },
      shared: {
        react: { singleton: true, requiredVersion: deps.react },
        'react-dom': { singleton: true, requiredVersion: deps['react-dom'] },
        'react-router-dom': { singleton: true },
        '@reduxjs/toolkit': { singleton: true },
        'react-redux': { singleton: true },
      },
    }),
  ],
};
```

### 2.4 Dynamic Remote Loading in Shell

```tsx
// packages/shell-app/src/routes/remoteRoutes.tsx
import React, { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

const AssessmentRoutes = lazy(() => import('assessmentApp/routes'));
const RangeRoutes = lazy(() => import('rangeApp/routes'));
const PlanRoutes = lazy(() => import('planApp/routes'));
const WorkflowRoutes = lazy(() => import('workflowApp/routes'));
const ReportingRoutes = lazy(() => import('reportingApp/routes'));
const AdminRoutes = lazy(() => import('adminApp/routes'));

export default function RemoteRoutes() {
  return (
    <Suspense fallback={<div aria-busy>Loading module...</div>}>
      <Routes>
        <Route element={<ProtectedRoute allowedTiers={['2A', '3', '4', '6']} />}>
          <Route path="/assessments/*" element={<AssessmentRoutes />} />
        </Route>
        
        <Route element={<ProtectedRoute allowedTiers={['2B', '3', '4', '6']} />}>
          <Route path="/indicative-ranges/*" element={<RangeRoutes />} />
        </Route>
        
        <Route element={<ProtectedRoute allowedTiers={['2A', '2B', '3', '4', '6']} />}>
          <Route path="/funding-plans/*" element={<PlanRoutes />} />
        </Route>
        
        <Route element={<ProtectedRoute allowedTiers={['4', '6']} />}>
          <Route path="/workflow/*" element={<WorkflowRoutes />} />
        </Route>
        
        <Route element={<ProtectedRoute allowedTiers={['2A', '2B', '3', '4', '5', '6']} />}>
          <Route path="/reports/*" element={<ReportingRoutes />} />
        </Route>
        
        <Route element={<ProtectedRoute allowedTiers={['6']} />}>
          <Route path="/admin/*" element={<AdminRoutes />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
```

### 2.5 Micro Frontend Benefits & Considerations

#### Benefits of Starting with Micro Frontends (Phase 1)

| Benefit | Description |
|---------|-------------|
| **Independent Deployments** | Deploy assessment updates without touching plan or reporting modules; faster release cycles |
| **Team Autonomy** | Separate teams can own and deploy modules independently; parallel development |
| **Technology Flexibility** | Different modules can use different versions of dependencies (within shared constraints) |
| **Failure Isolation** | If reporting module fails, assessment and plan modules continue working |
| **Scalability** | Each module can scale independently based on traffic (e.g., reporting during month-end) |
| **Incremental Migration** | Easier to upgrade or refactor individual modules without system-wide rewrites |
| **A/B Testing** | Test new features in one module without affecting others (e.g., new reporting UI) |
| **Build Performance** | Smaller module builds are faster than monolithic builds |
| **Code Ownership** | Clear boundaries and ownership per module; reduced merge conflicts |

#### Technical Considerations

| Challenge | Mitigation Strategy |
|-----------|---------------------|
| **Complexity** | Well-defined Module Federation config; shared documentation; starter templates |
| **Shared Dependency Versions** | Semantic versioning for shared-ui; singleton enforcement for React, Redux |
| **Cross-Module Communication** | Use Redux store in shell; event bus for module-to-module communication if needed |
| **Testing** | Integration tests in shell app; E2E tests cover cross-module workflows |
| **Initial Setup Overhead** | Invest upfront in tooling, CI/CD templates, and developer documentation |
| **Bundle Size** | Shared dependencies loaded once; code splitting within modules |
| **Runtime Performance** | Lazy loading of remotes; preload critical modules; monitor Core Web Vitals |
| **Version Drift** | Automated dependency updates; compatibility matrix; breaking change alerts |

#### Development Workflow

**Local Development:**
1. Run shell app: `pnpm --filter shell-app dev` (port 3000)
2. Run remote modules in parallel:
   ```bash
   pnpm --filter assessment-app dev  # port 3001
   pnpm --filter range-app dev       # port 3002
   pnpm --filter plan-app dev        # port 3003
   # ... etc
   ```
3. Shell app loads remotes from `localhost:300X`
4. Make changes to remote module → auto-reload in shell

**Production Workflow:**
1. Push change to remote module repo/folder
2. CI builds and deploys that module only
3. Shell app dynamically loads updated remote (no redeploy needed)
4. Rollback by reverting module deployment or updating shell env vars

#### When to Communicate Across Modules

| Scenario | Approach |
|----------|----------|
| **Shared Authentication** | Shell app provides auth context; remotes consume via React context |
| **Navigation** | Shell app handles routing; remotes export route components |
| **Global State** | Redux store in shell; remotes dispatch actions to global slices |
| **Module-to-Module** | Avoid direct dependencies; use global state or event bus |
| **Shared UI Components** | Import from `shared-ui` package; versioned via package.json |

---

## 3. Security & Compliance

### 3.1 Authentication & Authorization

**Auth Provider:** Microsoft Entra ID (MSAL.js)
- **Release 1:** Local auth + MFA (TOTP, SMS, email)
- **Release 3:** SSO (SAML 2.0 / OAuth 2.0 OIDC)

**Token Management:**
- **httpOnly cookies** (backend sets, frontend cannot access)
- Never store tokens in Redux/localStorage
- 401 → refresh token → retry request

**RBAC Route Guard:**

```tsx
// src/routes/ProtectedRoute.tsx
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/core/auth/useAuth';

interface ProtectedRouteProps {
  allowedTiers: string[]; // ['1A', '2A', '3', '4', '6']
}

export default function ProtectedRoute({ allowedTiers }: ProtectedRouteProps) {
  const { isAuthenticated, userTier, isLoading } = useAuth();

  if (isLoading) return <div aria-busy>Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!allowedTiers.includes(userTier)) return <Navigate to="/forbidden" replace />;

  return <Outlet />;
}
```

**Organization Scoping:**
- Tiers 1A-4: Own NASC/EGL org only
- Tier 5: View-only all orgs
- Tier 6: Full access all orgs
- Cross-org client lookup: NHI + agency name only

### 3.2 PII Protection

- Minimize PII in UI
- Mask sensitive data (e.g., `XXX-XXXX-1234`)
- Redaction capabilities
- Secure document handling
- Audit prompts for sensitive records

### 3.3 Input Validation & Sanitization

**Client-Side (UX):**

```tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AssessmentSchema } from '@/shared/utils/validators';

const { register, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(AssessmentSchema),
  mode: 'onBlur'
});
```

**Server-Side:** Source of truth; backend validates all inputs

**Sanitization:** DOMPurify for HTML; avoid `dangerouslySetInnerHTML`

### 3.4 Security Headers

**CSP:**

```
Content-Security-Policy: 
  default-src 'self'; 
  script-src 'self'; 
  style-src 'self' 'unsafe-inline'; 
  img-src 'self' data: https:; 
  connect-src 'self' https://api.obir.govt.nz; 
  font-src 'self'; 
  frame-ancestors 'none';
```

**Other Headers (Azure Front Door + backend):**
- `Strict-Transport-Security`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection`
- `Referrer-Policy: strict-origin-when-cross-origin`

### 3.5 WCAG 2.1 AA Compliance

**Requirements:**
- **Perceivable:** Alt text, color contrast ≥ 4.5:1, resizable text (200%)
- **Operable:** Keyboard accessible, no traps, skip links, visible focus
- **Understandable:** Clear labels, consistent nav, error ID + suggestions
- **Robust:** Valid HTML5/ARIA, assistive tech compatible

**Testing:**
- Automated: axe-core (dev), pa11y (CI)
- Manual: Keyboard nav, screen reader testing
- CI gate: No critical violations

---

## 4. API Integration & Data Flow

### 4.1 Centralized API Client

```ts
// src/core/api/apiClient.ts
import axios from 'axios';
import { ENV } from '@/core/config/env';

export const api = axios.create({
  baseURL: ENV.REACT_APP_API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor: Add correlation ID
api.interceptors.request.use((config) => {
  const correlationId = crypto.randomUUID();
  config.headers = {
    ...(config.headers ?? {}),
    'X-Correlation-ID': correlationId,
    'traceparent': `00-${correlationId}-${crypto.randomUUID().substring(0, 16)}-01`,
  };
  return config;
});

// Response interceptor: Handle 401 refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        await api.post('/api/auth/refresh-token');
        return api(originalRequest);
      } catch (refreshError) {
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);
```

### 4.2 RTK Query Service Slices

```ts
// src/features/assessment/api/assessmentApi.ts
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const assessmentApi = createApi({
  reducerPath: 'assessmentApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: process.env.REACT_APP_API_BASE_URL,
    credentials: 'include',
  }),
  tagTypes: ['Assessment'],
  endpoints: (builder) => ({
    getAssessment: builder.query<Assessment, string>({
      query: (id) => `/api/assessments/${id}`,
      providesTags: (result, error, id) => [{ type: 'Assessment', id }],
    }),
    createAssessment: builder.mutation<Assessment, AssessmentCreateRequest>({
      query: (body) => ({ url: '/api/assessments', method: 'POST', body }),
      invalidatesTags: ['Assessment'],
    }),
  }),
});

export const { useGetAssessmentQuery, useCreateAssessmentMutation } = assessmentApi;
```

### 4.3 Backend API Surface

**API Gateway:** `https://api.obir.govt.nz`

**Key Endpoints:**

| Module | Endpoints |
|--------|-----------|
| **Auth** | `POST /api/auth/login`, `POST /api/auth/mfa/verify`, `POST /api/auth/refresh-token` |
| **Dashboard** | `GET /api/dashboard/tasks`, `GET /api/dashboard/metrics` |
| **Assessment** | `POST /api/assessments`, `GET /api/assessments/{id}`, `POST /api/assessments/{id}/submit` |
| **Range** | `POST /api/indicative-ranges/calculate`, `POST /api/indicative-ranges/{id}/override` |
| **Plan** | `POST /api/funding-plans`, `POST /api/funding-plans/{id}/share` |
| **Workflow** | `GET /api/workflows/queue`, `POST /api/workflows/{id}/approve` |

### 4.4 Real-Time Updates (SignalR)

```ts
// src/features/notifications/hooks/useSignalR.ts
import { useEffect } from 'react';
import * as signalR from '@microsoft/signalr';
import { useAppDispatch } from '@/redux/hooks';
import { addNotification } from '@/redux/slices/uiSlice';

export function useSignalR() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${process.env.REACT_APP_API_BASE_URL}/hubs/notifications`, {
        withCredentials: true,
      })
      .withAutomaticReconnect()
      .build();

    connection.on('WorkflowStateChanged', (payload) => {
      dispatch(addNotification({ type: 'workflow', data: payload }));
    });

    connection.start().catch((err) => console.error('SignalR error:', err));

    return () => { connection.stop(); };
  }, [dispatch]);
}
```

---

## 5. Feature Implementation

### 5.1 Authentication Module

**Components:**
- `LoginForm`, `MfaVerifyForm`, `PasswordResetForm`, `SsoCallbackHandler`

**Pages:**
- `/login`, `/mfa`, `/password-reset`, `/auth/sso/callback`

**Auth Flow:**
1. Login → MFA (if required) → Dashboard
2. Logout → Clear Redux → Redirect to login

**State:**

```ts
// src/redux/slices/authSlice.ts
interface AuthState {
  isAuthenticated: boolean;
  userId: string | null;
  userTier: string | null;
  organizationId: string | null;
}

const authSlice = createSlice({
  name: 'auth',
  initialState: { isAuthenticated: false, userId: null, userTier: null, organizationId: null },
  reducers: {
    loginSuccess(state, action) {
      state.isAuthenticated = true;
      state.userId = action.payload.userId;
      state.userTier = action.payload.tier;
      state.organizationId = action.payload.orgId;
    },
    logout() { return initialState; },
  },
});
```

### 5.2 Dashboard Module

**Components:**
- `TaskList`, `MetricsCard`, `CaseloadTable`, `TemplateLibrary`, `ReassessmentIndicators`

**Page:** `/dashboard`

**Features:**
- Tier-based views
- Real-time updates (SignalR)
- Search/filter (debounced)
- Server-side pagination

### 5.3 Assessment Module

**Components:**
- `AssessmentForm`, `QuestionRenderer`, `LikertScaleInput`, `AttributionPanel`, `DigitalSignature`

**Pages:**
- `/assessments/new`, `/assessments/:id/edit`, `/assessments/:id`

**Key Features:**

**Life Stage-Driven Questions:**

```tsx
// src/features/assessment/components/QuestionRenderer.tsx
export default function QuestionRenderer({ lifeStageId }: { lifeStageId: string }) {
  const { data: questions } = useGetQuestionsQuery(lifeStageId);

  return (
    <div>
      {questions?.map((q) => (
        <div key={q.id}>
          <label htmlFor={q.id}>{q.text}</label>
          {q.responseType === 'text' && <input type="text" id={q.id} />}
          {q.responseType === 'likert' && <LikertScaleInput questionId={q.id} />}
        </div>
      ))}
    </div>
  );
}
```

**Offline Capability (Release 2):**

```ts
// src/features/assessment/offline/offlineStorage.ts
import Dexie, { Table } from 'dexie';

interface OfflineAssessment {
  id: string;
  clientId: string;
  data: any;
  syncStatus: 'pending' | 'synced' | 'failed';
}

class AssessmentDatabase extends Dexie {
  assessments!: Table<OfflineAssessment>;
  constructor() {
    super('OBIRAssessments');
    this.version(1).stores({ assessments: 'id, syncStatus' });
  }
}

export const db = new AssessmentDatabase();
```

**Autosave:**

```tsx
// src/features/assessment/hooks/useAutosave.ts
import { useEffect } from 'react';
import { useUpdateAssessmentMutation } from '../api/assessmentApi';
import { useDebounce } from '@/shared/hooks/useDebounce';

export function useAutosave(assessmentId: string, formData: any) {
  const [updateAssessment] = useUpdateAssessmentMutation();
  const debouncedData = useDebounce(formData, 30000); // 30s

  useEffect(() => {
    if (debouncedData) {
      updateAssessment({ id: assessmentId, data: debouncedData });
    }
  }, [debouncedData, assessmentId, updateAssessment]);
}
```

### 5.4 Indicative Range Module

**Components:**
- `CalculationView`, `AttributionReview`, `OverrideModal`, `ServicePackageList`, `FunderAllocationForm`

**Pages:**
- `/indicative-ranges/calculate/:assessmentId`, `/indicative-ranges/:id/approve`

**Business Rule Triggers:**

```tsx
export function useRangeValidation(range: IndicativeRange) {
  const requiresApproval = 
    range.calculatedMaxAmount > 105000 || // BR-IR-01
    range.hasMultiFunder || // BR-IR-02
    range.isOverridden || // BR-IR-03
    range.hasTierXSelection; // BR-IR-04

  return { requiresApproval };
}
```

### 5.5 Funding Plan Module

**Components:**
- `PlanBuilder`, `PlanTable`, `CollaborationPanel`, `ProviderEditView`, `VersionTimeline`

**Pages:**
- `/funding-plans/new`, `/funding-plans/:id/edit`, `/funding-plans/:id/share`

**Provider Collaboration (Release 2):**

```tsx
export default function ProviderEditView({ planId }: { planId: string }) {
  const { userTier } = useAuth();
  const { data: plan } = useGetPlanQuery(planId);
  const isProvider = userTier === '1B';
  const editableSections = isProvider ? plan?.providerEditableSections : plan?.allSections;

  return <PlanTable sections={editableSections} readOnly={!isProvider} />;
}
```

### 5.6 Workflow & Approval Module

**Components:**
- `ApprovalQueue`, `WorkflowTimeline`, `ApprovalModal`

**Page:** `/workflow/queue`

**Approval Flow:**

```tsx
export default function WorkflowQueuePage() {
  const { data: queue } = useGetQueueQuery();
  const [approve] = useApproveMutation();

  const handleApprove = async (instanceId: string, comments: string) => {
    await approve({ instanceId, comments }).unwrap();
  };

  return (
    <table>
      {queue?.map((item) => (
        <tr key={item.id}>
          <td>{item.itemName}</td>
          <td><button onClick={() => handleApprove(item.id, '')}>Approve</button></td>
        </tr>
      ))}
    </table>
  );
}
```

### 5.7 Reporting Module

**Components:**
- `ReportBuilder`, `FilterPanel`, `ChartViewer`, `ExportButton`

**Pages:**
- `/reports`, `/dashboards` (self-service, Release 2)

### 5.8 System Admin Module

**Components:**
- `UserManagement`, `WeightingConfig`, `BusinessRuleEditor`, `AuditLogViewer`

**Pages:**
- `/admin`, `/admin/users`, `/admin/config`, `/admin/audit-logs`

**Access:** Tier 6 only

---

## 6. Performance & Optimization

### 6.1 Code Splitting & Lazy Loading

```tsx
import React, { Suspense, lazy } from 'react';

const DashboardPage = lazy(() => import('@/features/dashboard/pages/DashboardPage'));

export default function AppRoutes() {
  return (
    <Suspense fallback={<div aria-busy>Loading...</div>}>
      <Routes>
        <Route path="/dashboard" element={<DashboardPage />} />
      </Routes>
    </Suspense>
  );
}
```

### 6.2 Performance Budgets

| Metric | Target |
|--------|--------|
| **LCP** | < 2.5s |
| **CLS** | < 0.1 |
| **TBT** | < 300ms |
| **Route Chunk** | < 180KB gzip |

**CI Enforcement:** Build fails if exceeded

### 6.3 Memoization

```tsx
import { memo, useCallback, useMemo } from 'react';

const ExpensiveComponent = memo(({ data }) => { /* ... */ });

const handleClick = useCallback(() => { /* ... */ }, [dependencies]);

const sortedData = useMemo(() => data.sort((a, b) => a.value - b.value), [data]);
```

### 6.4 Virtualization

```tsx
import { useVirtualizer } from '@tanstack/react-virtual';

export default function CaseloadTable({ data }: { data: any[] }) {
  const parentRef = React.useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count: data.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 50,
  });

  return (
    <div ref={parentRef} style={{ height: '400px', overflow: 'auto' }}>
      {/* Virtual items */}
    </div>
  );
}
```

---

## 7. Testing Strategy

### 7.1 Unit Testing

**Framework:** Jest + React Testing Library

**Coverage:** 85% minimum

```tsx
// src/features/assessment/components/LikertScaleInput.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import LikertScaleInput from './LikertScaleInput';

test('calls onChange when option selected', () => {
  const handleChange = jest.fn();
  render(<LikertScaleInput questionId="q1" onChange={handleChange} />);
  fireEvent.click(screen.getByLabelText('3'));
  expect(handleChange).toHaveBeenCalledWith(3);
});
```

### 7.2 Integration Testing

```tsx
import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { setupServer } from 'msw/node';
import { rest } from 'msw';
import EditAssessmentPage from './EditAssessmentPage';

const server = setupServer(
  rest.get('/api/assessments/:id', (req, res, ctx) => {
    return res(ctx.json({ id: '1', clientId: '123' }));
  })
);

beforeAll(() => server.listen());
afterAll(() => server.close());

test('loads assessment', async () => {
  render(<Provider store={store}><EditAssessmentPage /></Provider>);
  await waitFor(() => expect(screen.getByText(/Client 123/i)).toBeInTheDocument());
});
```

### 7.3 E2E Testing

**Framework:** Playwright or Cypress

```ts
// tests/e2e/assessment-workflow.spec.ts
import { test, expect } from '@playwright/test';

test('create and submit assessment', async ({ page }) => {
  await page.goto('/login');
  await page.fill('input[name="username"]', 'assessor@nasc.govt.nz');
  await page.fill('input[name="password"]', 'Password123!');
  await page.click('button[type="submit"]');

  await page.click('text=Create Assessment');
  await page.selectOption('select[name="lifeStageId"]', 'adult');
  await page.fill('input[name="question1"]', 'Test response');
  await page.click('button:has-text("Submit Assessment")');

  await expect(page.locator('text=Assessment submitted')).toBeVisible();
});
```

### 7.4 Accessibility Testing

```tsx
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

test('has no a11y violations', async () => {
  const { container } = render(<AssessmentForm />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

---

## 8. Release Roadmap

### Release 1 (Feb 2, 2026) — Core MVP with Micro Frontends

**Modules Deployed:**
- ✅ Shell App (host) with authentication, navigation, and shared providers
- ✅ Assessment App (remote) — Assessment workflows and forms
- ✅ Range App (remote) — Indicative range calculation and approval
- ✅ Plan App (remote) — Funding plan creation
- ✅ Workflow App (remote) — Approval queues
- ✅ Reporting App (remote) — Basic reporting and timeline tracking
- ✅ Admin App (remote) — User management and system configuration
- ✅ Shared UI library — Common components and design tokens

**Features per Module:**
- **Shell:** Auth (local + MFA), seven-tier RBAC, navigation, error boundaries
- **Assessment:** Create, edit, submit, draft management, autosave
- **Range:** Calculate, review, override, approval workflow
- **Plan:** Create, edit, share with providers (view-only in R1)
- **Workflow:** Approval queue for Tier 4 managers
- **Reporting:** Timeline tracking, KPIs
- **Admin:** User CRUD, weighting config (Tier 6 only)

**Deployment Strategy:**
- Independent CI/CD pipelines per module
- Shell app deployed to production with remote URLs configured
- Each remote app deployed to separate Azure Static Web Apps or App Services
- Versioned contracts for shared dependencies

### Release 2 (Apr 1, 2026) — Enhanced Features

**New Capabilities:**
- ✅ Offline assessment + sync (Assessment App)
- ✅ Provider collaborative editing (Plan App)
- ✅ Advanced reporting with filters (Reporting App)
- ✅ BI integration (Reporting App — new endpoints)
- ✅ Self-service dashboards (new Dashboard App or within Reporting)

**Deployment:**
- Update existing remote apps independently
- Deploy new Dashboard App if separated from shell
- Canary releases for Reporting App (high-risk due to BI integration)

### Release 3 (Jun 1, 2026) — Advanced Features

**New Capabilities:**
- ✅ SSO integration (Shell App — auth upgrade)
- ✅ Automated reassessment triggers (Assessment App)
- ✅ Template parsing (Assessment App)
- ✅ Dictation support (Assessment App)

**Deployment:**
- Shell app update for SSO (blue-green deployment)
- Assessment App update for new features
- Backward compatibility maintained via shared dependency versions

**Feature Flags:**

```ts
export const FEATURE_FLAGS = {
  OFFLINE_ASSESSMENT: process.env.REACT_APP_FEATURE_OFFLINE === 'true',
  SSO_LOGIN: process.env.REACT_APP_FEATURE_SSO === 'true',
  BI_INTEGRATION: process.env.REACT_APP_FEATURE_BI === 'true',
};
```

---

## 9. Error Handling & Observability

### 9.1 Error Boundaries

```tsx
export default class ErrorBoundary extends Component<Props, State> {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <div role="alert">Something went wrong</div>;
    }
    return this.props.children;
  }
}
```

### 9.2 Telemetry

```ts
// src/core/telemetry/telemetry.ts
import { WebTracerProvider } from '@opentelemetry/sdk-trace-web';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';

const provider = new WebTracerProvider();
const exporter = new OTLPTraceExporter({
  url: `${process.env.REACT_APP_API_BASE_URL}/v1/traces`,
});

provider.addSpanProcessor(new BatchSpanProcessor(exporter));
provider.register();
```

---

## 10. Developer Workflow

### 10.1 Code Quality

**Linting:** ESLint (Airbnb + React + a11y + security)  
**Formatting:** Prettier (auto-format on save)  
**Pre-commit:** Husky (lint + typecheck + tests)

**Naming:**
- Components: PascalCase
- Hooks: camelCase with `use` prefix
- CSS: kebab-case
- Constants: UPPER_SNAKE_CASE

**File Headers:**

```ts
/**
 * Purpose: Assessment form with life stage-driven questions
 * Reuse: QuestionRenderer, LikertScaleInput, Button
 * Security: Zod validation, no direct DOM manipulation
 */
```

### 10.2 Git & CHANGELOG

**Commit Format:**

```
<type>(<scope>): <short summary>

<body>

Refs: #issue
```

**CHANGELOG.md (mandatory):**

```md
## [Unreleased]
- [2025-11-20T10:00:00Z] feat: add offline assessment sync
  - Files: src/features/assessment/offline/offlineStorage.ts
  - Task: IndexedDB storage + background sync
  - Why: Release 2 offline capability (FR3.19, NFR-REL-03)
  - Author: Dev1 | Reviewer: Dev2
```

### 10.3 PR Checklist

**General:**
- [ ] Correct folder structure (monorepo with packages/)
- [ ] All HTTP calls in API layer (shared or module-specific)
- [ ] No hard-coded URLs/secrets
- [ ] Redux state cleared on logout
- [ ] TypeScript strict, no `any`
- [ ] CSS in external files
- [ ] 85% test coverage
- [ ] Accessibility tested
- [ ] CHANGELOG updated
- [ ] CI passing

**Micro Frontend Specific:**
- [ ] Module Federation config updated if adding new remote
- [ ] Shared dependencies specified correctly (singleton: true for React, Redux)
- [ ] Remote module exposes routes/components correctly
- [ ] Shell app imports remote correctly
- [ ] Environment variables updated for new remote URLs
- [ ] Independent deployment pipeline configured
- [ ] Version compatibility verified with shared-ui
- [ ] Cross-module integration tested (if applicable)

---

## 11. Environment Configuration

### 11.1 Shell App Environment Variables

**`.env.example` (Shell App):**

```env
# API Gateway URL
REACT_APP_API_BASE_URL=https://api.obir.govt.nz

# Remote Module URLs (Module Federation)
REACT_APP_ASSESSMENT_APP_URL=https://assessment.obir.govt.nz/remoteEntry.js
REACT_APP_RANGE_APP_URL=https://range.obir.govt.nz/remoteEntry.js
REACT_APP_PLAN_APP_URL=https://plan.obir.govt.nz/remoteEntry.js
REACT_APP_WORKFLOW_APP_URL=https://workflow.obir.govt.nz/remoteEntry.js
REACT_APP_REPORTING_APP_URL=https://reporting.obir.govt.nz/remoteEntry.js
REACT_APP_ADMIN_APP_URL=https://admin.obir.govt.nz/remoteEntry.js

# Feature Flags
REACT_APP_FEATURE_OFFLINE=false
REACT_APP_FEATURE_SSO=false
REACT_APP_FEATURE_BI=false

# Auth
REACT_APP_AUTH_PROVIDER=msal
REACT_APP_MSAL_CLIENT_ID=your-client-id
REACT_APP_MSAL_AUTHORITY=https://login.microsoftonline.com/your-tenant-id

# Environment
NODE_ENV=development
```

**`.env.local` (Local Development):**

```env
REACT_APP_API_BASE_URL=http://localhost:5000

# Local remote modules
REACT_APP_ASSESSMENT_APP_URL=http://localhost:3001/remoteEntry.js
REACT_APP_RANGE_APP_URL=http://localhost:3002/remoteEntry.js
REACT_APP_PLAN_APP_URL=http://localhost:3003/remoteEntry.js
REACT_APP_WORKFLOW_APP_URL=http://localhost:3004/remoteEntry.js
REACT_APP_REPORTING_APP_URL=http://localhost:3005/remoteEntry.js
REACT_APP_ADMIN_APP_URL=http://localhost:3006/remoteEntry.js

REACT_APP_FEATURE_OFFLINE=true
NODE_ENV=development
```

**`.env.production` (Production):**

```env
REACT_APP_API_BASE_URL=https://api.obir.govt.nz

REACT_APP_ASSESSMENT_APP_URL=https://assessment.obir.govt.nz/remoteEntry.js
REACT_APP_RANGE_APP_URL=https://range.obir.govt.nz/remoteEntry.js
REACT_APP_PLAN_APP_URL=https://plan.obir.govt.nz/remoteEntry.js
REACT_APP_WORKFLOW_APP_URL=https://workflow.obir.govt.nz/remoteEntry.js
REACT_APP_REPORTING_APP_URL=https://reporting.obir.govt.nz/remoteEntry.js
REACT_APP_ADMIN_APP_URL=https://admin.obir.govt.nz/remoteEntry.js

REACT_APP_FEATURE_OFFLINE=true
REACT_APP_FEATURE_SSO=true
NODE_ENV=production
```

### 11.2 Remote Module Environment Variables

Each remote module has its own `.env` file with minimal configuration:

```env
# API Gateway URL (shared)
REACT_APP_API_BASE_URL=https://api.obir.govt.nz

# Module-specific feature flags
REACT_APP_MODULE_VERSION=1.0.0

# Environment
NODE_ENV=production
```

---

## 12. Accessibility Guidelines (WCAG 2.1 AA)

### Color Contrast

- **Text:** ≥ 4.5:1 (normal), ≥ 3:1 (large 18pt+)
- **UI Components:** ≥ 3:1
- **No color-only info**

### Keyboard Navigation

- All interactive elements keyboard accessible
- Visible focus indicators
- Logical tab order
- No keyboard traps
- Skip links for main content

### ARIA & Semantic HTML

```tsx
<button aria-label="Close modal" onClick={handleClose}>×</button>
<div role="alert" aria-live="assertive">{errorMessage}</div>
<nav aria-label="Main navigation">...</nav>
```

### Screen Reader Testing

- NVDA (Windows)
- JAWS (Windows)
- VoiceOver (macOS/iOS)

---

## 13. Security Best Practices

### Input Sanitization

```tsx
import DOMPurify from 'dompurify';

const sanitized = DOMPurify.sanitize(userInput);
```

### No Secrets in Client

```ts
// ❌ Never do this
const API_KEY = 'sk_live_1234567890';

// ✅ Use env vars (public-safe)
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;
```

### httpOnly Cookies

```ts
// Backend sets cookies; frontend never accesses tokens
// No localStorage.setItem('token', ...)
```

### CSP Enforcement

Configured by Azure Front Door + backend headers

---

## 14. Deployment & CI/CD

### 14.1 Micro Frontend CI/CD Pipeline

**Per-Module Pipeline (Example: Assessment App):**

```yaml
name: Assessment App CI/CD
on:
  push:
    branches: [main, develop]
    paths:
      - 'packages/assessment-app/**'
  pull_request:
    paths:
      - 'packages/assessment-app/**'

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'pnpm'
      
      - name: Install dependencies
        run: pnpm install --filter assessment-app
      
      - name: Type check
        run: pnpm --filter assessment-app run typecheck
      
      - name: Lint
        run: pnpm --filter assessment-app run lint
      
      - name: Test
        run: pnpm --filter assessment-app run test -- --coverage
      
      - name: Build
        run: pnpm --filter assessment-app run build
        env:
          REACT_APP_API_BASE_URL: ${{ secrets.API_BASE_URL }}
      
      - name: Security Audit
        run: pnpm audit --filter assessment-app
      
      - name: Deploy to Azure Static Web Apps
        if: github.ref == 'refs/heads/main'
        uses: Azure/static-web-apps-deploy@v1
        with:
          azure_static_web_apps_api_token: ${{ secrets.AZURE_STATIC_WEB_APPS_API_TOKEN_ASSESSMENT }}
          repo_token: ${{ secrets.GITHUB_TOKEN }}
          action: 'upload'
          app_location: 'packages/assessment-app/dist'
          api_location: ''
          output_location: ''
```

**Shell App Pipeline:**

```yaml
name: Shell App CI/CD
on:
  push:
    branches: [main, develop]
    paths:
      - 'packages/shell-app/**'
      - 'packages/shared-ui/**'

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'pnpm'
      
      - name: Install dependencies
        run: pnpm install
      
      - name: Build shared-ui
        run: pnpm --filter shared-ui run build
      
      - name: Build shell-app
        run: pnpm --filter shell-app run build
        env:
          REACT_APP_API_BASE_URL: ${{ secrets.API_BASE_URL }}
          REACT_APP_ASSESSMENT_APP_URL: ${{ secrets.ASSESSMENT_APP_URL }}
          REACT_APP_RANGE_APP_URL: ${{ secrets.RANGE_APP_URL }}
          REACT_APP_PLAN_APP_URL: ${{ secrets.PLAN_APP_URL }}
          REACT_APP_WORKFLOW_APP_URL: ${{ secrets.WORKFLOW_APP_URL }}
          REACT_APP_REPORTING_APP_URL: ${{ secrets.REPORTING_APP_URL }}
          REACT_APP_ADMIN_APP_URL: ${{ secrets.ADMIN_APP_URL }}
      
      - name: Deploy to Azure App Service
        if: github.ref == 'refs/heads/main'
        uses: azure/webapps-deploy@v2
        with:
          app-name: 'obir-shell-app'
          publish-profile: ${{ secrets.AZURE_WEBAPP_PUBLISH_PROFILE }}
          package: 'packages/shell-app/dist'
```

### 14.2 Deployment Architecture

| Module | Hosting | URL | Port (Local) |
|--------|---------|-----|-------------|
| **Shell App** | Azure App Service | https://obir.govt.nz | 3000 |
| **Assessment App** | Azure Static Web Apps | https://assessment.obir.govt.nz | 3001 |
| **Range App** | Azure Static Web Apps | https://range.obir.govt.nz | 3002 |
| **Plan App** | Azure Static Web Apps | https://plan.obir.govt.nz | 3003 |
| **Workflow App** | Azure Static Web Apps | https://workflow.obir.govt.nz | 3004 |
| **Reporting App** | Azure Static Web Apps | https://reporting.obir.govt.nz | 3005 |
| **Admin App** | Azure Static Web Apps | https://admin.obir.govt.nz | 3006 |
| **Shared UI** | NPM Package | N/A | N/A |

### 14.3 Deployment Environments per Module

| Environment | Shell URL | Remote Base URL | Branch |
|-------------|-----------|-----------------|--------|
| **Local** | http://localhost:3000 | http://localhost:300X | feature/* |
| **Development** | https://dev.obir.govt.nz | https://X.dev.obir.govt.nz | develop |
| **Staging** | https://staging.obir.govt.nz | https://X.staging.obir.govt.nz | staging |
| **Production** | https://obir.govt.nz | https://X.obir.govt.nz | main |

### 14.4 Independent Module Deployments

**Key Benefits:**
- Deploy remote modules independently without redeploying shell
- Rollback individual modules without affecting others
- A/B testing and canary releases per module
- Team autonomy (different teams own different modules)

**Deployment Process:**
1. Developer pushes to remote module repo/folder
2. CI pipeline runs tests for that module only
3. Module builds and deploys to Azure Static Web Apps
4. Shell app dynamically loads updated module via Module Federation
5. No shell rebuild required unless shared dependencies change

**Version Management:**
- Semantic versioning for shared-ui package
- Remote modules specify compatible shared-ui version ranges
- Shell app specifies compatible remote module versions (optional versioned URLs)

### 14.5 Blue-Green Deployment Strategy

**Shell App:**
- Use Azure App Service deployment slots
- Deploy to staging slot → test → swap to production
- Zero-downtime deployments

**Remote Modules:**
- Deploy new version to versioned URL (e.g., `/v2/remoteEntry.js`)
- Update shell app environment variables to point to new version
- Old version remains available for rollback

---

## 15. Documentation Requirements

### README.md

- Project overview
- Tech stack
- Getting started (install, run, test)
- Build & deploy
- Contributing guidelines

### Inline Code Comments

- JSDoc for exported functions/components
- Explain non-obvious logic
- Security/performance notes

### CHANGELOG.md

Mandatory for every PR (see §10.2)

---

## 16. Conclusion

This document is the **single source of truth** for OBIR frontend implementation. All code must align with these guidelines. Any deviations require explicit approval and documentation.

**Next Steps:**
1. Review this document with the team
2. Set up monorepo with PNPM workspaces (or npm/yarn)
3. Configure Webpack Module Federation for shell and remote apps
4. Set up independent CI/CD pipelines per module
5. Deploy shell app and all remote modules for Release 1 (Feb 2026)
6. Iterate based on user feedback with independent module updates

**Questions?** Contact the technical lead or refer to:
- OBIR_Unified_Requirements.md
- OBIR_Architecture_Analysis.md
- OBIR_Frontend_Architecture.md
- OBIR_Backend_Modules.md
- OBIR_API_Surface_Specification.md

---

**End of Document**
