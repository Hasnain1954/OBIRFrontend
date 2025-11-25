# OBIR Frontend - Micro Frontend Architecture

## Project Overview

This is the OBIR (Outcomes Based Indicative Range) frontend application built with **React 18 + TypeScript** using a **Micro Frontend architecture via Webpack Module Federation** from Phase 1.

### Architecture

- **Shell App (Host):** Authentication, navigation, shared providers, route orchestration (Port 3000)
- **Remote Apps (Modules):** Independently deployable feature modules
  - `assessment-app` — Assessment workflows and forms (Port 3001)
  - `range-app` — Indicative range calculation and approval (Port 3002)
  - `plan-app` — Funding plan creation and collaboration (Port 3003)
  - `workflow-app` — Workflow approval queues (Port 3004)
  - `reporting-app` — Reports, analytics, and dashboards (Port 3005)
  - `admin-app` — System administration and configuration (Port 3006)
- **Shared UI Library:** Common components, design tokens, utilities

## Current Implementation Status

### ✅ Completed (Initial Setup)

| Component | Status | Description |
|-----------|--------|-------------|
| **Root Workspace** | ✅ | PNPM monorepo configuration |
| **Shell App** | ✅ | Host application with Module Federation |
| **Redux Store** | ✅ | Global state management (auth, UI) |
| **API Client** | ✅ | Axios with interceptors, correlation IDs |
| **Authentication** | ✅ | useAuth hook, login page, RBAC |
| **Routing** | ✅ | React Router with protected routes |
| **Telemetry** | ✅ | OpenTelemetry configuration |
| **Error Handling** | ✅ | Error boundaries |
| **Config Files** | ✅ | TypeScript, ESLint, Prettier |

### 🚧 Next Steps

| Task | Priority | Description |
|------|----------|-------------|
| **Install Dependencies** | HIGH | Run `pnpm install` in root and shell-app |
| **Create Remote Apps** | HIGH | Set up 6 remote modules with Module Federation |
| **Shared UI Library** | MEDIUM | Common components and design tokens |
| **Local Development** | MEDIUM | Set up concurrent dev server scripts |
| **Testing Setup** | MEDIUM | Jest, React Testing Library, Playwright |
| **CI/CD Pipelines** | LOW | GitHub Actions per module |

## Getting Started

### Prerequisites

- Node.js >= 18.0.0
- PNPM >= 8.0.0

```bash
# Install PNPM globally if you haven't
npm install -g pnpm
```

### Installation

```bash
# 1. Navigate to the project root
cd obir-frontend

# 2. Install dependencies for all packages
pnpm install

# 3. Install shell-app specific dependencies
cd packages/shell-app
pnpm install
cd ../..
```

### Development

#### Run Shell App Only

```bash
pnpm shell:dev
# Runs on http://localhost:3000
```

#### Run All Apps in Parallel (once remote apps are created)

```bash
pnpm dev
# Shell: http://localhost:3000
# Assessment: http://localhost:3001
# Range: http://localhost:3002
# Plan: http://localhost:3003
# Workflow: http://localhost:3004
# Reporting: http://localhost:3005
# Admin: http://localhost:3006
```

### Building for Production

```bash
# Build all packages
pnpm build

# Build shell app only
pnpm --filter shell-app build
```

### Code Quality

```bash
# Lint all packages
pnpm lint

# Type check
pnpm typecheck

# Run tests
pnpm test
```

## Project Structure

```
obir-frontend/
├── packages/
│   └── shell-app/              # ✅ Completed - Host application
│       ├── public/
│       │   └── index.html
│       ├── src/
│       │   ├── app/            # Main app components
│       │   │   ├── App.tsx
│       │   │   ├── AppShell.tsx
│       │   │   ├── AppRoutes.tsx
│       │   │   └── ErrorBoundary.tsx
│       │   ├── core/           # Core infrastructure
│       │   │   ├── api/        # API client
│       │   │   ├── auth/       # Authentication
│       │   │   ├── config/     # Configuration
│       │   │   └── telemetry/  # OpenTelemetry
│       │   ├── redux/          # Redux store & slices
│       │   ├── routes/         # Routing configuration
│       │   ├── pages/          # Page components
│       │   ├── index.tsx
│       │   └── index.css
│       ├── webpack.config.js   # Module Federation config
│       ├── package.json
│       └── tsconfig.json
│   ├── shared-ui/              # 🚧 To be created
│   ├── assessment-app/         # 🚧 To be created
│   ├── range-app/              # 🚧 To be created
│   ├── plan-app/               # 🚧 To be created
│   ├── workflow-app/           # 🚧 To be created
│   ├── reporting-app/          # 🚧 To be created
│   └── admin-app/              # 🚧 To be created
├── .env.example
├── .gitignore
├── .eslintrc.json
├── .prettierrc
├── pnpm-workspace.yaml
├── package.json
├── tsconfig.json
└── CHANGELOG.md
```

## Key Features

### Security
- ✅ **httpOnly Cookies:** Tokens stored securely, never in localStorage/Redux
- ✅ **RBAC:** Seven-tier role-based access control (Tiers 1A–6)
- ✅ **CORS:** withCredentials enabled
- ✅ **Correlation IDs:** W3C trace context propagation
- ✅ **Input Validation:** Client-side Zod schemas (to be added per module)

### Performance
- ✅ **Code Splitting:** React.lazy + Webpack Module Federation
- ✅ **Memoization:** useCallback, useMemo (to be applied per component)
- ⏳ **Virtualization:** For large lists (to be added in dashboard)
- ⏳ **Performance Budgets:** CI enforcement (to be configured)

### Accessibility (WCAG 2.1 AA)
- ✅ **Skip Links:** Keyboard navigation to main content
- ✅ **ARIA:** Role attributes, aria-busy, aria-label
- ✅ **Focus Visible:** Custom focus styles
- ⏳ **Screen Reader Testing:** NVDA, JAWS, VoiceOver
- ⏳ **Automated Testing:** axe-core, pa11y (to be integrated in CI)

### Observability
- ✅ **OpenTelemetry:** Distributed tracing setup
- ✅ **Error Boundaries:** Per-module error isolation
- ✅ **Correlation IDs:** Request tracking across services
- ⏳ **Azure Application Insights:** Integration (requires backend)

## Environment Variables

Create a `.env.local` file in the root for local development:

```env
# Copy from .env.example
REACT_APP_API_BASE_URL=http://localhost:5000

# Local remote modules
REACT_APP_ASSESSMENT_APP_URL=http://localhost:3001/remoteEntry.js
REACT_APP_RANGE_APP_URL=http://localhost:3002/remoteEntry.js
REACT_APP_PLAN_APP_URL=http://localhost:3003/remoteEntry.js
REACT_APP_WORKFLOW_APP_URL=http://localhost:3004/remoteEntry.js
REACT_APP_REPORTING_APP_URL=http://localhost:3005/remoteEntry.js
REACT_APP_ADMIN_APP_URL=http://localhost:3006/remoteEntry.js

# Feature flags
REACT_APP_FEATURE_OFFLINE=false
REACT_APP_FEATURE_SSO=false
REACT_APP_FEATURE_BI=false

NODE_ENV=development
```

## Module Federation Architecture

### How It Works

1. **Shell App (Host):**
   - Loads remote modules dynamically via Webpack Module Federation
   - Provides shared dependencies (React, Redux, Router)
   - Handles authentication, routing, global state

2. **Remote Apps:**
   - Independently deployable micro frontends
   - Export routes and components
   - Share dependencies with shell via Module Federation

3. **Shared Dependencies:**
   - React, React-DOM, React-Router, Redux → Singleton mode
   - Ensures only one instance loaded across all modules

### Benefits

✅ **Independent Deployments:** Deploy assessment module without touching other modules  
✅ **Team Autonomy:** Separate teams own separate modules  
✅ **Failure Isolation:** If reporting crashes, assessment still works  
✅ **Incremental Migration:** Upgrade modules one at a time  
✅ **Build Performance:** Faster builds (smaller modules)  

## Development Workflow

### Creating a New Remote Module

Example: Create assessment-app

```bash
# 1. Create module directory
mkdir -p packages/assessment-app/src

# 2. Create package.json with Module Federation
# 3. Create webpack.config.js (exposes routes)
# 4. Create src/routes.tsx (exported routes)
# 5. Create src/bootstrap.tsx (module entry)

# 6. Update shell-app webpack.config.js remotes
# 7. Update shell-app remoteRoutes.tsx imports
```

### Running Locally

```bash
# Terminal 1: Shell app
pnpm shell:dev

# Terminal 2: Assessment app (once created)
pnpm assessment:dev

# Or run all in parallel
pnpm dev
```

## Testing

### Unit Tests (Jest + React Testing Library)

```bash
pnpm test
```

### E2E Tests (Playwright - to be configured)

```bash
pnpm test:e2e
```

### Accessibility Tests (axe-core - to be configured)

```bash
pnpm test:a11y
```

## Release Roadmap

### Release 1 (Feb 2, 2026) — Core MVP
- ✅ Shell app with auth, navigation, RBAC
- ✅ Redux store, API client, telemetry
- 🚧 All 6 remote modules with basic functionality
- 🚧 Assessment workflows (create, edit, submit)
- 🚧 Range calculation and approval
- 🚧 Funding plan creation
- 🚧 Workflow approval queues
- 🚧 Basic reporting
- 🚧 Admin user management

### Release 2 (Apr 1, 2026) — Enhanced
- ⏳ Offline assessment + sync (IndexedDB)
- ⏳ Provider collaborative editing
- ⏳ Advanced reporting with filters
- ⏳ Self-service dashboards

### Release 3 (Jun 1, 2026) — Advanced
- ⏳ SSO integration (SAML/OAuth OIDC)
- ⏳ Automated reassessment triggers
- ⏳ Template parsing
- ⏳ Dictation support

## Troubleshooting

### TypeScript Errors (Missing Dependencies)

If you see errors like "Cannot find module 'react'":
```bash
# Install dependencies
pnpm install
```

### Module Federation Errors

If remote modules fail to load:
1. Ensure all remote apps are running
2. Check webpack.config.js remotes URLs
3. Verify CORS settings in backend API

### Build Errors

```bash
# Clean build artifacts
pnpm clean

# Reinstall dependencies
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

## Contributing

1. Follow the folder structure defined in OBIRFrontend.md
2. Update CHANGELOG.md for every change
3. Ensure 85% test coverage
4. Run linter and type checks before commit
5. Use conventional commits (feat, fix, chore)

## Resources

- [OBIRFrontend.md](../../obir-docs/OBIRFrontend.md) - Full implementation spec
- [OBIR_Architecture_Analysis.md](../../obir-docs/OBIR_Architecture_Analysis.md)
- [OBIR_Unified_Requirements.md](../../obir-docs/OBIR_Unified_Requirements.md)

## License

Proprietary - New Zealand Government

---

**Last Updated:** November 20, 2025  
**Version:** 1.0.0  
**Status:** Initial Setup Complete, Remote Modules Pending
