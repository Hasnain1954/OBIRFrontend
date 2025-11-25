# OBIR Frontend Architecture Proposal

Document Version: 1.0  
Last Updated: November 18, 2025  
Purpose: Define a scalable, secure, and maintainable frontend architecture aligned with OBIR’s microservices backend and domain requirements.

---

## 1. Objectives
- Support phased delivery (Phase 1 → Phase 2+, 30+ new APIs) without architectural rewrites.
- Enforce seven-tier RBAC and organization scoping at the UI level.
- Enable offline-first assessments, real-time notifications, and secure document handling.
- Maintain performance and accessibility standards across NASC/EGL usage.

## 2. Architectural Style
- Phase 1: Modular SPA (React + TypeScript) with strong feature boundaries per module.
- Phase 2+: Micro Frontends (Module Federation) for independently deployable UI modules where teams and cadence justify.
- Routing-driven composition (role-aware), with shared shell for authentication, navigation, and common services.

## 3. Technology Stack
- Framework: React 18 + TypeScript
- Router: React Router (role/organization-aware route guards)
- State: Redux Toolkit + RTK Query (API data) and React Query for complex cache scenarios
- Forms: React Hook Form + Zod/Yup for validation
- UI: A11y-first component library (e.g., MUI or headless UI with design tokens)
- Notifications: WebSocket/SignalR client
- Internationalization: i18next (optional, Phase 3)
- Build: Vite or Webpack 5 (Module Federation for micro frontends starting Phase 2)
- Testing: Jest + React Testing Library + Playwright (E2E)
- Telemetry: OpenTelemetry JS + browser logs shipped to centralized platform

## 4. Frontend–Backend Integration
- Edge: Azure Front Door placed in front of the Web App and API Gateway; Web Application Firewall (WAF) enabled; health probes and regional failover configured.
- API Gateway entrypoint with service routing; all calls include JWT with tier/org claims.
- Backend for Frontend (BFF): Web-specific endpoints that aggregate and shape data for core flows (assessment → indicative range → funding plan) to reduce client complexity and enforce resilience policies.
- Contract-first APIs using OpenAPI; client generation via openapi-typescript or axios wrappers.
- RTK Query service definitions per bounded context (Assessment, IndicativeRange, FundingPlan, etc.).
- WebSocket/SignalR hub for workflow/notification events.
- Document access via secure download endpoints and signed URLs where applicable.

## 5. Security & Compliance
- Auth: Microsoft Entra ID with MSAL for token acquisition; short-lived JWTs stored in memory; secure refresh; CSRF-safe patterns for SSO flows.
- RBAC: Route guards + component-level capability checks; hide UI for unauthorized functions.
- Org scoping: Queries include organization filters; UI reflects scope limits for Tier 1A–4; cross-org view for Tier 5/6.
- PII minimization: Render only necessary fields; mask sensitive identifiers; enforce redaction in display components.
- Transport: HTTPS/TLS only; Azure Front Door + WAF; CORS aligned to gateway policies.
- Documents: Enforce download permissions; prevent inline caching; display audit prompts when viewing sensitive docs.
- Secure headers: Strict CSP, HSTS, X-Content-Type-Options, and X-Frame-Options applied at the edge and app.

## 6. Offline & Sync Strategy (Assessment)
- Local persistence: IndexedDB for draft assessment data and response queues.
- Sync model: Background sync with conflict strategy (last-write-wins, server-side merge hints).
- UI cues: Offline badges, sync progress indicators, retry controls, version snapshot awareness.

## 7. Real-time Updates
- SignalR/WebSocket subscriptions for workflow changes, approval queue updates, and notification counts.
- Toasts, inbox panel, and badge counters integrated into the shell; user preferences fetched from Notification service.

## 8. Performance & Accessibility
- Performance: Code-splitting per route/module, lazy-loading, memoization; image/doc streaming optimizations.
- Edge and CDN: Serve static assets via CDN (Azure Front Door/Static Web Apps/Storage) with strong caching headers (Cache-Control, ETag), immutable filenames, and Brotli/Gzip compression; use prefetch/preload where appropriate.
- Accessibility: WCAG 2.1 AA; keyboard-first navigation; proper ARIA roles; high-contrast themes; screen-reader tested forms.

## 9. Error Handling & Observability
- Error boundaries per module; standardized error toasts and fallback views.
- Global request interceptors (auth refresh, rate-limit feedback, retry with backoff for transient failures).
- Telemetry: OpenTelemetry exports to Azure Application Insights; propagate W3C trace context (traceparent) and correlation IDs through client → gateway → services; enrich events with anonymized user tier/org.
- Resilience policies: Per feature/API slice define timeouts, retry/backoff, circuit breakers, and fallback views for degraded states.

## 10. UI Composition & Folder Structure (Phase 1)
```
obir-web/
  src/
    app/            # App shell, providers, global layout, nav, route guards
    core/           # Auth client, api client, telemetry, storage, config
    shared/         # Common components, hooks, utilities, design tokens
    features/
      auth/
      dashboard/
      assessment/
      indicativeRange/
      fundingPlan/
      workflow/
      businessRules/
      reporting/
      systemAdmin/
      client/
      documents/
      notifications/
    pages/          # Top-level routes
    assets/         # Icons, images
  tests/
  public/
```
- Each feature encapsulates routes, components, hooks, api slice (RTK Query), and tests.

## 11. Micro Frontends (Phase 2+)
- Shell app hosts common providers (auth, telemetry, theme, route guards).
- Feature apps built as federated modules (e.g., assessment-app, range-app, plan-app, reporting-app).
- Versioning contracts (OpenAPI) and shared UI tokens ensure consistent UX.
- Deployment: Independent pipelines per feature; canary releases for higher-risk modules (reporting).

## 12. Module-specific UI Notes
- Authentication & Identity: MFA flows, password reset, SSO callbacks, profile; strict validation and rate-limit feedback.
- Dashboard: Task lists, caseload, metrics (org-aware); search with tier filtering and pagination.
- Assessment: Dynamic questionnaire renderer (life-stage-driven), Likert inputs, attributions, draft autosave, signatures.
- Indicative Range: Calculation view, attribution breakdown, override modal with rationale; approval submission.
- Funding Plan: Structured table (purpose–support–cost), collaboration mode (Tier 1B), version timeline, finalize/sign.
- Review & Reassessment: History view, version diff UI, outcomes capture, triggers panel (Socrates events).
- Reporting & Analytics: Filters, templates, trends/timelines; export flows; BI/OData/GraphQL integration views.
- System Administration: Weightings/rules/workflows editors; audit viewer; life stage management; user/tier/org admin.
- Workflow: Queue, approve/reject, history timeline; reassignment; SLA indicators.
- Documents: Upload/download, version list, secure previews; archive indicators.
- Audit Logging: Search, export, timeline views; entity-centric audit panels.
- Client Management: NHI validation, org-scoped views; cross-org lookup showing NHI + agency only.
- Notifications: Inbox, preferences, real-time badges; batching feedback.

## 13. Build & Deployment
- CI/CD: Lint, type-check, unit/e2e tests, bundle analysis; environment config per environment.
- Environments: Dev/Staging/Prod with gateway URLs from appsettings-style JSON.
- Edge & failover: Azure Front Door with WAF in front of the web app and API Gateway; configure health probes and automatic regional failover; use deployment slots/blue-green for the web app and canary releases for micro frontends.
- Feature flags: Toggle phase features (offline, collaboration, BI exposure) without redeploying shell.

## 14. Risks & Mitigations
- Fragmentation (micro frontends): Use shared design tokens and central auth client; contract testing for APIs.
- Performance regressions: Enforce budgets; lazy-load modules; monitor RUM metrics.
- Offline complexity: Begin with assessment-only offline; expand based on usage telemetry.
- Security drift: Regular audits; pen-testing; CSP and secure headers; dependency scanning.

## 15. Roadmap Alignment
- Phase 1: Modular SPA delivering core flows (assessment → range → plan), dashboard, admin, documents, notifications.
- Phase 2: Introduce micro frontends for reporting, audit, notifications; add offline sync and provider collaboration.
- Phase 3: SSO integration, mobile-friendly responsive optimizations, BI self-service dashboards; i18n.

---

## 16. Reliable Web App Alignment & Resilience Policies
- BFF endpoints: Implement web-specific endpoints for core flows (assessment → indicative range → funding plan) behind the API Gateway to reduce client complexity and enforce policy-driven behaviors.
- Resilience: Define timeouts, retry with backoff, circuit breakers, and bulkheads where applicable; provide fallback views per feature slice for degraded or offline states.
- Edge: Place Azure Front Door with WAF in front of the web app and API Gateway; configure routing, health probes, and regional failover.
- Assets: Serve static assets via CDN with strong caching headers (Cache-Control, ETag), compression (Brotli/Gzip), and immutable versioned filenames.
- Identity: Adopt Microsoft Entra ID with MSAL in Phase 1/2 to standardize token acquisition and renewal flows.
- Observability: Wire OpenTelemetry to Application Insights and propagate correlation IDs end-to-end.

End of OBIR Frontend Architecture Proposal
