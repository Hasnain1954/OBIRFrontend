# Quick Contract — Best Practices, Folder Structure & Security (TL;DR)

**Best practices (always):**

* Build **separate, reusable components** for each UI section; **do not duplicate code**. If you spot duplication, **refactor**.
* Keep **pages** under `src/pages/**` (with subfolders per route) and **components** under `src/components/**` (with subfolders by domain). Use barrel exports for shared components.
* Use **Redux Toolkit** for state management; **clear all state on logout**; **isolate by user** so one user’s data never appears for another.
* **All HTTP requests live only in `src/js/api.ts`.** No `fetch`/`axios` in components, hooks, or slices.

  * **Stance:** We use a **central Axios layer** (not RTK Query) for consistency and security controls. Caching/dedupe/retry policies are defined in `api.ts` (see §4).
* **No hard-coded URLs or secrets.** Put runtime config in `.env` files. Maintain **separate** files for local, development, staging, and production, plus an updated `.env.example`. **Validate env** at boot (see §3).
* **CSS lives in CSS files** (CSS Modules). **No inline styles** or inline `<style>` blocks. **Do not duplicate CSS**. Create **new, unique class names per module** and **search first** to ensure the class doesn’t already exist.
* For every task, **update CHANGELOG.md** (ISO datetime, files changed, summary, why it aligns with rules, author/reviewer). Add top-of-file comments describing purpose/security for any **new files**.
* **TypeScript-first**: Prefer `*.ts`/`*.tsx` for all new code while keeping the **same folder structure**. Use strict mode, no `any` in new code. Derive types from Zod where possible.

**Security (OWASP-aligned):**

* Server-side auth & authorization are the source of truth (client guards are UX only).
* Use **httpOnly cookies** for sessions; never store tokens/PII in Redux, code, or `localStorage`.
* Validate inputs (Zod), sanitize any HTML with DOMPurify, avoid `dangerouslySetInnerHTML`.
* Enforce **CSP via server headers**, keep dependencies current, and block merges on security audit failures.

---

## Current Context

Before starting any task, read and understand **this guide** and the project **CHANGELOG.md** to understand goals, structure, and conventions. Implement strictly within these boundaries.

---

## CHANGELOG Management

**Mandatory for every task.** After completing any task (e.g., adding a component, fixing a bug), update CHANGELOG.md at the project root. Use semantic versioning (e.g., [v1.2.0]). Entries must include:

**Datetime:** ISO format (e.g., 2025-10-15T14:30:00Z).

**Files Affected:** List of modified/added files (e.g., src/components/user/UserProfile.tsx, src/redux/slices/userSlice.ts).

**Task Summary:** Brief description of work.

**Functionality Explanation:** High-level overview of changes and why they align with guidelines.

**Process:**

Perform task using Cursor → Test locally (unit/integration/security) → Update CHANGELOG.md → Reference the changelog in task notes (e.g., “refactor: optimize API calls [see CHANGELOG.md #45]”).

**Sample entry:**

```md
## [Unreleased]
- [2025-10-15T10:00:00Z] feat: add ProtectedRoute + API auth base
  - Files: src/app/main.tsx, src/app/store.ts, src/js/api.ts, src/routes/ProtectedRoute.tsx
  - Task: Implemented Router v6 protected routes and centralized Axios API base with refresh.
  - Why: Aligns with single data layer policy; removes localStorage token usage; server-driven auth.
  - Author: Dev1 | Reviewer: Dev2
```

**CI enforcement:** Build fails if no CHANGELOG entry touches files changed in the PR.

**Purpose (read me first):** This **single markdown file** is the master instruction set you (the AI coder) must follow to write and refactor React code for a 10-developer team doing “vibe coding” in Cursor. Treat this as the source of truth.

---

## 1) Core Rules — Follow / Avoid

**Follow (always):**

* Reuse components and logic; extract shared code; keep imports organized; use barrel exports for shared modules.
* Keep **pages** in `src/pages/` with subfolders; keep **components** in `src/components/` with subfolders; create **separate components per section** and reuse them.
* Centralize **all HTTP calls** in **`src/js/api.ts`** only. **Never** call `fetch`/`axios` from components, hooks, or slices.
* Use **Redux Toolkit** for app state; scope sensitive state **per user**; **clear all state on logout**; never leak one user’s data to another.
* Put all runtime configuration (URLs, flags) in **`.env` files** (local/dev/staging/prod). **No hard-coded URLs or secrets** in code.
* Put **all CSS in CSS files** (CSS Modules or scoped CSS). **No inline styles** or inline `<style>` blocks.
* Create **new, unique CSS classes per module** (BEM-ish + Modules hashing); **search first** to avoid duplicates.
* Update **CHANGELOG.md** for every task; include file list, rationale, and author/reviewer.
* Run lint, tests, a11y, and security checks; code merges only if CI is green.
* **TypeScript-first:** `"strict": true`; no `any` in new code; prefer Zod-derived types; narrow unions.

**Avoid (always):**

* Code duplication; copy-paste between pages/components; unreviewed util functions.
* Inline styles or scripts; `dangerouslySetInnerHTML` (unless sanitized + justified).
* Storing tokens/secrets in code, Redux, or `localStorage`.
* Direct DOM manipulation; bypassing React state; global mutable singletons.
* Cross-user data access via stale Redux caches; forgetting to clear state.

**Vibe Coding Ethos:** Prototype fast → harden: lint → test → a11y → perf → docs → CHANGELOG.

---

## Styling (CSS)

CSS-Only Approach: vanilla CSS or CSS Modules. No inline styles, no styled-components (unless approved).

Rules:

* **Dedicated Files:** Styles in `src/css/` (global) or page/component subfolders (e.g., `UserPage.module.css`).
* **No Duplication:** Extract shared styles to `globals.css`. Use Cursor to detect duplicates.
* **Unique Classes per Module:** Prefix with module (e.g., `.user-profile-card`, `.admin-dashboard-table`).
* **Modules:** `import styles from './User.module.css'`.

Example:

```css
/* src/css/modules/user.module.css */
.user-profile-header { background: #f0f0f0; padding: 1rem; }
```

---

## 2) Folder & File Structure (authoritative)

> **Note:** We keep the **same folder structure**. Prefer `.ts/.tsx` for new or edited files; filenames may remain `.js/.jsx` where legacy code exists.

```
project-root/
├─ public/
│  └─ index.html
├─ src/
│  ├─ pages/
│  │  ├─ home/
│  │  │  ├─ HomePage.tsx
│  │  │  └─ HomePage.test.tsx
│  │  ├─ auth/
│  │  │  ├─ LoginPage.tsx
│  │  │  └─ LoginPage.test.tsx
│  │  └─ dashboard/
│  │     └─ DashboardPage.tsx
│  ├─ components/
│  │  ├─ common/
│  │  │  ├─ Button.tsx
│  │  │  ├─ Button.test.tsx
│  │  │  └─ index.ts          # Barrel exports
│  │  └─ user/
│  │     ├─ UserCard.tsx
│  │     └─ UserCard.test.tsx
│  ├─ redux/
│  │  ├─ store.ts
│  │  ├─ hooks.ts
│  │  └─ slices/
│  │     ├─ authSlice.ts
│  │     └─ userSlice.ts
│  ├─ js/                      # **Only** services/utilities (no UI)
│  │  ├─ api.ts                # **All API calls live here**
│  │  ├─ validators.ts         # Zod schemas, input validation helpers
│  │  ├─ env.ts                # Env validation (Zod)
│  │  └─ utils.ts              # Pure utilities (formatting, dates, etc.)
│  ├─ styles/
│  │  ├─ globals.css
│  │  ├─ modules/
│  │  │  └─ UserCard.module.css
│  │  └─ components/
│  ├─ routes/
│  │  ├─ router.tsx
│  │  └─ ProtectedRoute.tsx
│  ├─ hooks/
│  │  └─ useAuth.ts
│  ├─ App.tsx                  # Providers, Router, ErrorBoundary
│  ├─ index.tsx                # React 18 createRoot
│  └─ index.css
├─ tests/
├─ .env.local
├─ .env.development
├─ .env.staging
├─ .env.production
├─ .env.example
├─ tsconfig.json
├─ .eslintrc.js
├─ .prettierrc
├─ jest.config.js
├─ package.json
├─ README.md
└─ CHANGELOG.md
```

**Structure rules:** same as before; TS preferred.

---

## 3) Environment Config (.env)

**Template (`.env.example`):**

```
REACT_APP_API_BASE_URL=https://api.example.com
REACT_APP_FEATURE_FLAGS=beta
NODE_ENV=development
```

**Rules:**

* Only commit `.env.example`.
* `REACT_APP_*` values are **public**; never put secrets in the client.
* Local: `REACT_APP_API_BASE_URL=http://localhost:3001`.
* CI injects env for staging/prod. Components read via `process.env.REACT_APP_*`.
* **Env Validation at boot:**

```ts
// src/js/env.ts
import { z } from 'zod';

const EnvSchema = z.object({
  REACT_APP_API_BASE_URL: z.string().url(),
  REACT_APP_FEATURE_FLAGS: z.string().optional(),
  NODE_ENV: z.enum(['development', 'test', 'production']),
});

export type AppEnv = z.infer<typeof EnvSchema>;
export const ENV: AppEnv = EnvSchema.parse({
  REACT_APP_API_BASE_URL: process.env.REACT_APP_API_BASE_URL,
  REACT_APP_FEATURE_FLAGS: process.env.REACT_APP_FEATURE_FLAGS,
  NODE_ENV: process.env.NODE_ENV,
});
```

---

## 4) API Layer — `src/js/api.ts` (single source of truth)

**Policy:** All network logic lives here. Components/hooks/slices call **only** exported functions.

```ts
// src/js/api.ts
/* Purpose: Centralized HTTP client and typed endpoint wrappers.
   Security: httpOnly cookies; no tokens from localStorage; controlled retries; optional in-memory cache.
*/
import axios, { AxiosRequestConfig } from 'axios';
import { ENV } from './env';

export const api = axios.create({
  baseURL: ENV.REACT_APP_API_BASE_URL,
  withCredentials: true,           // send httpOnly cookies
  timeout: 15000,
});

// Request interceptor: add headers (no tokens read from localStorage)
api.interceptors.request.use((config) => {
  config.headers = {
    ...(config.headers ?? {}),
    'X-Locale': navigator.language || 'en-US',
  };
  return config;
});

// Response interceptor: handle 401/5xx with opt-in retry for idempotent GETs
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const status = err?.response?.status as number | undefined;
    const cfg: AxiosRequestConfig & { _retryCount?: number } = err.config || {};
    const isIdempotentGet = (cfg.method ?? 'get').toLowerCase() === 'get';

    if (isIdempotentGet && [502, 503, 504].includes(status ?? 0) && (cfg._retryCount ?? 0) < 2) {
      cfg._retryCount = (cfg._retryCount ?? 0) + 1;
      await new Promise((r) => setTimeout(r, 300 * Math.pow(2, cfg._retryCount)));
      return api(cfg);
    }

    if (status === 401) {
      // TODO: dispatch logout via a safe event bus if needed
    }
    return Promise.reject(err);
  }
);

// --- Simple in-memory cache for GETs (opt-in) ---
type CacheEntry<T> = { d: T; t: number };
const cache = new Map<string, CacheEntry<unknown>>();

export async function cachedGet<T = unknown>(url: string, { ttlMs = 30000, key = url }: { ttlMs?: number; key?: string } = {}): Promise<T> {
  const hit = cache.get(key) as CacheEntry<T> | undefined;
  const now = Date.now();
  if (hit && now - hit.t < ttlMs) return hit.d;
  const { data } = await api.get<T>(url);
  cache.set(key, { d: data, t: now });
  return data;
}

// --- Example domain types ---
export interface User { id: string; name: string; email: string; role: 'guest'|'user'|'admin'; }

// --- Typed wrappers — **only place** to call endpoints ---
export async function getUser(userId: string): Promise<User> {
  const { data } = await api.get<User>(`/users/${userId}`);
  return data;
}

export interface LoginRequest { email: string; password: string; }
export interface LoginResponse { id: string; role: User['role']; }
export async function login(payload: LoginRequest): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>('/login', payload);
  return data;
}
```

**Never do:** `fetch(...)` or `axios.(...)` outside this file.
**Dedupe:** identical GETs within 30s should use `cachedGet` or a shared cache key.
**Error surface:** Wrap API errors into a domain-safe shape at call sites if needed.

---

## 5) Redux Toolkit — State Management & User Isolation

**Store & typed hooks:**

```ts
// src/redux/store.ts
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import userReducer from './slices/userSlice';

export const store = configureStore({
  reducer: { auth: authReducer, users: userReducer },
  middleware: (gdm) => gdm({ serializableCheck: true }),
  devTools: process.env.NODE_ENV !== 'production',
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// src/redux/hooks.ts
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from './store';
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
```

**Auth slice (clear all on logout):**

```ts
// src/redux/slices/authSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { login as apiLogin, type LoginRequest, type LoginResponse } from '@/js/api';

export interface AuthState { isAuthed: boolean; userId: string | null; role: 'guest'|'user'|'admin'; }
const initialState: AuthState = { isAuthed: false, userId: null, role: 'guest' };

export const login = createAsyncThunk<LoginResponse, LoginRequest>('auth/login', apiLogin);

const slice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) { state.isAuthed = false; state.userId = null; state.role = 'guest'; },
    clearAllStates: () => initialState,
    setRole(state, action: PayloadAction<AuthState['role']>) { state.role = action.payload; },
  },
  extraReducers: (b) => {
    b.addCase(login.fulfilled, (s, a) => { s.isAuthed = true; s.userId = a.payload.id; s.role = a.payload.role; });
  }
});

export const { logout, clearAllStates, setRole } = slice.actions;
export default slice.reducer;
```

**User slice (isolate by userId):**

```ts
// src/redux/slices/userSlice.ts
import { createSlice, createEntityAdapter, PayloadAction } from '@reduxjs/toolkit';
import type { User } from '@/js/api';

const adapter = createEntityAdapter<User>({ selectId: (u) => u.id });

interface UsersState {
  byUser: Record<string, unknown>; // per-user scoped blobs if needed
  // entity state from adapter:
  ids: string[];
  entities: Record<string, User|undefined>;
}

const initial = adapter.getInitialState({ byUser: {} }) as UsersState;

const slice = createSlice({
  name: 'users',
  initialState: initial,
  reducers: {
    setUserData(state, { payload }: PayloadAction<{ userId: string; data: unknown }>) {
      state.byUser[payload.userId] = payload.data;
    },
    upsertUser: adapter.upsertOne,
    upsertUsers: adapter.upsertMany,
    clearUsers(state) {
      state.byUser = {};
      adapter.removeAll(state);
    },
  },
});

export const { setUserData, upsertUser, upsertUsers, clearUsers } = slice.actions;
export default slice.reducer;
```

**On logout:** dispatch `clearUsers()` and `clearAllStates()`.

---

## 6) Styling — CSS Only (No Inline)

* Use **CSS Modules** (`Component.module.css`) or files under `src/styles/modules/`.
* **No inline styles** or `<style>` tags.
* **Unique classes**: BEM-ish (`.card__header`, `.user-form__field`) + module hashing.
* Global tokens in `styles/globals.css`:

```css
:root { --color-primary: #0d6efd; --space-1: 4px; --space-2: 8px; }
```

---

## 7) Security — Complete OWASP Top 10 (Frontend Focus)

Non-negotiables remain the same (CSP, DOMPurify, Zod, audits, no secrets in client). See original table and headers; unchanged.

---

## 8) Routing (React Router v6) & App Entry (React 18)

**ProtectedRoute:**

```tsx
// src/routes/ProtectedRoute.tsx
import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '@/redux/hooks';

export default function ProtectedRoute({ roles }: { roles?: Array<'guest'|'user'|'admin'> }) {
  const { isAuthed, role } = useAppSelector((s) => s.auth);
  if (!isAuthed) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(role)) return <Navigate to="/forbidden" replace />;
  return <Outlet />;
}
```

**Code-splitting & chunk guidance:**

* Use `React.lazy` + `Suspense` for routes.
* Name chunks via dynamic import comments.
* Optionally preload next-route chunks on nav hover.

```tsx
const DashboardPage = React.lazy(() => import(/* webpackChunkName: "route-dashboard" */ '@/pages/dashboard/DashboardPage'));
```

**Error boundaries & Suspense fallbacks:**

```tsx
// src/App.tsx
import React, { Suspense } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from '@/redux/store';

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(err: unknown) { console.error(err); }
  render() { return this.state.hasError ? <div>Something went wrong.</div> : this.props.children; }
}

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <ErrorBoundary>
          <Suspense fallback={<div aria-busy>Loading…</div>}>
            {/* Router component here */}
          </Suspense>
        </ErrorBoundary>
      </BrowserRouter>
    </Provider>
  );
}
```

**App entry:**

```tsx
// src/index.tsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

---

## 9) Best Practices — “Complete” Checklist

**Code quality**

* ESLint (Airbnb + hooks + jsx-a11y + security) and Prettier on pre-commit (Husky + lint-staged).
* Names: PascalCase components, camelCase vars, kebab-case CSS files.
* Comments: JSDoc for exported fns/components; explain non-obvious logic.
* Path aliases: `@/` → `src/`.
* **TypeScript:** `"strict": true`; no `any` in new code; use `z.infer` for DTOs.

**Performance**

* Lazy-load routes; split large components; virtualize long lists.
* Memoize with `React.memo`/`useCallback`/`useMemo` when profiling shows benefit.
* Budgets: First route < **180KB** gzip; LCP < **2.5s**; CLS < **0.1**; TBT < **300ms**.
* Bundle analysis in CI; vendor splitting rules.

**Accessibility (WCAG 2.1 AA)**

* Semantic HTML; labels; keyboard navigation; visible focus rings.
* `aria-*` where needed; skip links; correct roles for modals/menus.
* **Automation:** `@axe-core/react` in dev; axe/pa11y in CI; **no critical violations** allowed.

**Testing**

* Unit: Jest + RTL; **85%** coverage min.
* Integration: include Redux store; mock network via **MSW** (since API is centralized).
* E2E: Cypress/Playwright for auth, dashboard, forms.
* Security: `npm audit`/Snyk in CI; block on high severity.
* **Error cases:** Add tests for API 401/403/5xx and cache fallbacks.

**CI/CD**

* Pipeline: install → typecheck → lint → test → build → audit → (optional Lighthouse) → deploy.
* **Fail** if lint/tests/coverage/security/CHANGELOG gates fail.

---

## 10) Documentation & Task Workflow (what to produce every time)

**CHANGELOG.md (mandatory)** — ISO datetime, files, task summary, functionality explanation, author/reviewer.

**Task Notes (in PR):**

* What changed (paths + why), new files created, how it works.
* For **every new file**, add a top-of-file comment:

```ts
/* Purpose: Renders User Profile card.
   Reuse: Button, Avatar.
   Security: Validates props; no inline styles; no direct DOM.
*/
```

**Architecture snapshot** when structure changes: update this markdown’s “Folder & File Structure” section (names only; **structure remains the same**).

---

## 11) Developer / AI Coder Checklist (paste into PR)

* [ ] Pages under `src/pages/*` with subfolders; components under `src/components/*`
* [ ] **All** network calls via `src/js/api.ts`; no fetch/axios elsewhere
* [ ] No hard-coded URLs/secrets; `.env.*` updated; `.env.example` edited; **env validated**
* [ ] Redux slices only in `src/redux/slices`; logout clears **all** user data
* [ ] **TypeScript strict**; no `any` in new code; Zod types used
* [ ] CSS in files only; no inline styles; new unique classes; no duplicates
* [ ] Linted, **typechecked**, tested (unit/integration/e2e), a11y checked
* [ ] CHANGELOG updated with files + rationale

---

## 12) Quick Examples (TypeScript)

**Using API in a thunk or component helper:**

```ts
// in some component or thunk usage
import { getUser } from '@/js/api';
import { upsertUser } from '@/redux/slices/userSlice';

export async function loadUser(userId: string, dispatch: (a: unknown) => void) {
  const user = await getUser(userId);
  dispatch(upsertUser(user));
}
```

**Zod validators with inferred types:**

```ts
// src/js/validators.ts
import { z } from 'zod';

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export type LoginFormValues = z.infer<typeof LoginSchema>;
```

**react-hook-form + Zod:**

```tsx
// src/pages/auth/LoginPage.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LoginSchema, type LoginFormValues } from '@/js/validators';
import { login } from '@/js/api';
import { useAppDispatch } from '@/redux/hooks';
import { login as loginThunk } from '@/redux/slices/authSlice';

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<LoginFormValues>({ resolver: zodResolver(LoginSchema), mode: 'onSubmit' });

  const onSubmit = async (values: LoginFormValues) => {
    // direct API is acceptable here only if wrapped by thunk; otherwise dispatch thunk
    await dispatch(loginThunk(values) as unknown as any);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <label>Email<input type="email" {...register('email')} /></label>
      {errors.email && <span role="alert">{errors.email.message}</span>}
      <label>Password<input type="password" {...register('password')} /></label>
      {errors.password && <span role="alert">{errors.password.message}</span>}
      <button disabled={isSubmitting} type="submit">Log in</button>
    </form>
  );
}
```

**CSS Module:**

```css
/* src/styles/modules/UserCard.module.css */
.user-card {}
.user-card__title { font-weight: 600; }
```

**Lazy route:**

```tsx
const DashboardPage = React.lazy(() => import('@/pages/dashboard/DashboardPage'));
```

---

## 13) Review Cadence

* Review this file quarterly or after major framework/library upgrades.
* Keep examples updated to match the enforced patterns above.

> **Final note:** If any generated code conflicts with this file, **this file wins**. Do not proceed until conflicts are resolved in your output.
