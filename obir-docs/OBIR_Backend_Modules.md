# OBIR Backend Modules Specification

**Document Version:** 1.0  
**Source Document:** OBIR_Architecture_Analysis.md  
**Last Updated:** November 18, 2025  
**Purpose:** Backend module definitions for technical implementation

---

## Backend Modules Overview

| Module Name | Responsibilities | Key APIs Needed | Dependencies on Other Modules | Required Data Entities | Edge Cases / Special Behaviors |
|-------------|------------------|-----------------|------------------------------|------------------------|-------------------------------|
| **Authentication & Identity Module** | • Multi-factor authentication (MFA)<br>• Single sign-on (SSO) integration<br>• Seven-tier RBAC engine<br>• User provisioning/de-provisioning<br>• Session management<br>• Password reset/account recovery<br>• Token management (access/refresh)<br>• Cross-org user lookup (NHI-based) | • POST /api/auth/login<br>• POST /api/auth/logout<br>• POST /api/auth/mfa/verify<br>• POST /api/auth/sso/callback<br>• POST /api/auth/refresh-token<br>• POST /api/auth/password-reset<br>• GET /api/users/{userId}<br>• POST /api/users/create<br>• PUT /api/users/{userId}/tier<br>• GET /api/users/lookup?nhi={nhi} | • Workflow Engine (for approval flows)<br>• Audit Logging (for all auth events)<br>• External SSO Provider (Release 3)<br>• NHI Registry (for client lookup) | • User<br>• UserTier<br>• UserOrganization<br>• Organization<br>• UserSession<br>• AuditLog | • SSO fallback to local auth if provider unavailable<br>• MFA bypass for emergency admin access<br>• Session timeout handling with refresh<br>• Concurrent session management<br>• Account lockout after failed attempts<br>• Cross-org lookup returns NHI + agency only<br>• Tier changes effective immediately |
| **Homepage/Dashboard Module** | • Personalized task list engine<br>• Caseload management<br>• KPI calculation/display<br>• Search, sort, filter engine<br>• Template library management<br>• Action item notifications<br>• Real-time workflow updates | • GET /api/dashboard/tasks<br>• GET /api/dashboard/metrics<br>• GET /api/dashboard/caseload<br>• GET /api/dashboard/search?query={q}<br>• GET /api/templates<br>• GET /api/templates/{templateId}/download<br>• GET /api/notifications | • Assessment Module (for task data)<br>• Indicative Range Module (for metrics)<br>• Workflow Engine (for pending approvals)<br>• Reporting Module (for KPIs)<br>• Authentication Module (for user context) | • Assessment<br>• IndicativeRange<br>• FundingPlan<br>• WorkflowInstance<br>• ApprovalQueue<br>• PlanTemplate<br>• Client | • Tier-based data filtering (only own org data for Tier 1A-4)<br>• Real-time updates via WebSocket/SignalR<br>• Performance optimization for large datasets<br>• Cache invalidation on workflow state changes<br>• Template version management<br>• Notification batching to avoid spam |
| **Assessment Module** | • Assessment creation/editing<br>• Life stage configuration<br>• Dynamic question presentation<br>• Contextual question rendering<br>• Likert scale rating interface<br>• Non-sequential workflow navigation<br>• Draft management<br>• Mandatory field validation<br>• Offline sync capability<br>• Attribution tracking<br>• Score override with rationale<br>• Digital signature integration<br>• Assessment versioning | • POST /api/assessments<br>• GET /api/assessments/{assessmentId}<br>• PUT /api/assessments/{assessmentId}<br>• DELETE /api/assessments/{assessmentId}<br>• POST /api/assessments/{assessmentId}/draft<br>• GET /api/assessments/{assessmentId}/questions<br>• POST /api/assessments/{assessmentId}/responses<br>• POST /api/assessments/{assessmentId}/likert-ratings<br>• POST /api/assessments/{assessmentId}/attributions<br>• POST /api/assessments/{assessmentId}/override<br>• POST /api/assessments/{assessmentId}/submit<br>• POST /api/assessments/{assessmentId}/sign<br>• GET /api/assessments/{assessmentId}/versions<br>• POST /api/assessments/sync | • Workflow Engine (submission routing)<br>• Business Rules Engine (validation)<br>• Document Storage (PDF generation)<br>• Digital Signature Service<br>• Client Management (client data)<br>• Authentication Module (user context) | • Assessment<br>• AssessmentSection<br>• AssessmentQuestion<br>• AssessmentResponse<br>• LikertRating<br>• AssessmentAttribution<br>• LifeStage<br>• PlanTemplate<br>• QuestionTemplate<br>• Client<br>• Domain | • Draft can be deleted only if not completed (BR-ASMT-02)<br>• Completed assessment soft-deleted (BR-ASMT-03)<br>• Non-sequential section completion<br>• Autosave every 30 seconds<br>• Offline data sync conflict resolution (last-write-wins)<br>• Life stage determines question set dynamically<br>• Mandatory field enforcement before submission<br>• Assessment update post-calculation flagged (BR-ASMT-01)<br>• Version snapshot on each submission<br>• Contractor (Tier 1A) sees only own assessments |
| **Indicative Range Module** | • Calculation engine with configurable weightings<br>• Attribution review interface<br>• Service package recommendation<br>• Override with reason capture<br>• Multi-funder allocation splitting<br>• Tool reliability capture<br>• Business rule evaluation<br>• Approval workflow orchestration<br>• Printable document generation | • POST /api/indicative-ranges/calculate<br>• GET /api/indicative-ranges/{rangeId}<br>• PUT /api/indicative-ranges/{rangeId}<br>• POST /api/indicative-ranges/{rangeId}/override<br>• GET /api/indicative-ranges/{rangeId}/attributions<br>• PUT /api/indicative-ranges/{rangeId}/attributions<br>• GET /api/indicative-ranges/{rangeId}/service-packages<br>• POST /api/indicative-ranges/{rangeId}/funder-allocations<br>• POST /api/indicative-ranges/{rangeId}/tool-reliability<br>• POST /api/indicative-ranges/{rangeId}/submit-approval<br>• GET /api/indicative-ranges/{rangeId}/document | • Assessment Module (input data)<br>• Business Rules Engine (flagging logic)<br>• Workflow Engine (approval routing)<br>• System Admin Module (weighting config)<br>• Document Storage (PDF generation)<br>• Funding Plan Module (data flow) | • IndicativeRange<br>• RangeAttribution<br>• ServicePackage<br>• RangeServicePackage<br>• FunderAllocation<br>• ToolReliability<br>• CalculationWeighting<br>• Assessment<br>• ApprovalQueue<br>• WorkflowInstance | • Range > $105K triggers manager approval (BR-IR-01)<br>• Multi-funder allocation triggers approval (BR-IR-02)<br>• Manual override triggers approval (BR-IR-03)<br>• Tier X selection triggers approval (BR-IR-04)<br>• Weighting changes don't affect historical ranges (BR-IR-05)<br>• Calculation uses effective date for weightings<br>• Service package recommendations based on criteria matching<br>• Attribution override requires rationale<br>• Printable document generation on-demand<br>• Timeline tracking from calculation to approval |
| **MyDSS Funding Plan Module** | • Funding plan creation<br>• Structured plan builder (purpose-support-cost)<br>• Free text editor integration<br>• Draft/version management<br>• Provider collaboration/sharing<br>• Plan approval workflow<br>• Document download/export<br>• Pre-population from indicative range | • POST /api/funding-plans<br>• GET /api/funding-plans/{planId}<br>• PUT /api/funding-plans/{planId}<br>• POST /api/funding-plans/{planId}/draft<br>• POST /api/funding-plans/{planId}/items<br>• PUT /api/funding-plans/{planId}/items/{itemId}<br>• DELETE /api/funding-plans/{planId}/items/{itemId}<br>• POST /api/funding-plans/{planId}/share<br>• PUT /api/funding-plans/{planId}/collaborate<br>• POST /api/funding-plans/{planId}/finalize<br>• GET /api/funding-plans/{planId}/download<br>• GET /api/funding-plans/{planId}/versions | • Indicative Range Module (pre-population)<br>• Workflow Engine (approval flow)<br>• Document Storage (PDF generation)<br>• Authentication Module (provider access)<br>• Digital Signature Service | • FundingPlan<br>• FundingPlanItem<br>• PlanCollaboration<br>• PlanVersion<br>• IndicativeRange<br>• Client<br>• Assessment<br>• User | • Pre-populate from approved indicative range<br>• Provider (Tier 1B) can only edit designated sections (Release 2)<br>• Version snapshot on each save<br>• Collaboration requires share action first<br>• Multiple providers can collaborate simultaneously<br>• Draft can be saved at any time<br>• Table structure: purpose-support-cost format<br>• Free text sections alongside structured data<br>• Digital signature before finalization<br>• Plan state: Draft → Shared → Approved<br>• Access logs for shared plans |
| **Review & Reassessment Module** | • Historical assessment storage/retrieval<br>• Assessment version comparison<br>• Reassessment workflow<br>• Outcome tracking<br>• Impact measurement across domains<br>• Trigger management (Socrates integration) | • GET /api/reassessments/due<br>• GET /api/assessments/{assessmentId}/history<br>• GET /api/assessments/{assessmentId}/compare?version1={v1}&version2={v2}<br>• POST /api/reassessments<br>• POST /api/reassessments/{reassessmentId}/outcomes<br>• GET /api/reassessments/triggers<br>• POST /api/reassessments/triggers (Socrates webhook) | • Assessment Module (reassessment workflow)<br>• Socrates System (trigger notifications)<br>• Indicative Range Module (recalculation)<br>• Dashboard Module (due indicators)<br>• Business Rules Engine (BR-IR-05 enforcement) | • Assessment (versioned)<br>• AssessmentVersion<br>• LikertRating<br>• IndicativeRange<br>• Domain<br>• WorkflowInstance | • Socrates integration: Release 1 manual, Release 3 automated<br>• Historical assessment comparison UI<br>• Outcome tracking using Likert scales<br>• Previous indicative range preserved (BR-IR-05)<br>• Reassessment follows standard assessment flow<br>• Post-calculation updates flagged on 2nd range (BR-ASMT-01)<br>• Trigger notifications via webhook/event<br>• Version comparison shows changes only<br>• Impact measurement across all domains |
| **Reporting & Analytics Module** | • Report generation engine<br>• Custom report builder with filters<br>• Standard report templates<br>• BI tool data exposure API<br>• Self-service dashboard builder<br>• Trend analysis engine<br>• Timeline/milestone tracking<br>• Cross-org reporting (tier-based)<br>• Data export to DSS Snowflake | • GET /api/reports/standard/{reportType}<br>• POST /api/reports/custom<br>• GET /api/reports/{reportId}/export<br>• GET /api/reports/templates<br>• GET /api/analytics/trends<br>• GET /api/analytics/timelines<br>• GET /api/analytics/metrics?org={orgId}<br>• GET /api/bi/data (OData/GraphQL)<br>• POST /api/exports/snowflake<br>• GET /api/dashboards/self-service | • Assessment Module (data source)<br>• Indicative Range Module (data source)<br>• Funding Plan Module (data source)<br>• Authentication Module (tier-based filtering)<br>• DSS Snowflake (data export)<br>• BI Tools (data exposure) | • Assessment<br>• IndicativeRange<br>• FundingPlan<br>• WorkflowInstance<br>• AuditLog<br>• Client<br>• Organization<br>• TimelineMetrics | • Tier-based data filtering (Tier 1A/1B own work, Tier 2-4 org-specific, Tier 5/6 cross-org)<br>• Report caching for performance<br>• Scheduled exports to Snowflake (nightly/weekly)<br>• BI tool rate limiting<br>• Timeline metrics: assessment → range → plan<br>• Trend analysis over time periods<br>• Custom filters: date range, status, org<br>• Export formats: PDF, Excel, CSV, JSON<br>• Self-service dashboards (Release 2)<br>• OData/GraphQL for BI tools (Release 2) |
| **System Administration Module** | • Weighting configuration dashboard<br>• Business rule management<br>• Workflow definition<br>• User/organization management<br>• Access tier assignment<br>• Life stage configuration<br>• Audit log viewer<br>• System configuration<br>• Client record transfer between orgs | • GET /api/admin/weightings<br>• PUT /api/admin/weightings/{weightingId}<br>• POST /api/admin/weightings<br>• GET /api/admin/business-rules<br>• PUT /api/admin/business-rules/{ruleId}<br>• POST /api/admin/business-rules<br>• GET /api/admin/workflows<br>• PUT /api/admin/workflows/{workflowId}<br>• POST /api/admin/users<br>• PUT /api/admin/users/{userId}/organization<br>• PUT /api/admin/users/{userId}/tier<br>• GET /api/admin/life-stages<br>• POST /api/admin/life-stages<br>• GET /api/admin/audit-logs<br>• POST /api/admin/clients/{clientId}/transfer<br>• GET /api/admin/config<br>• PUT /api/admin/config | • Authentication Module (Tier 6 only)<br>• Business Rules Engine (rule management)<br>• Workflow Engine (workflow config)<br>• Assessment Module (life stage config)<br>• Indicative Range Module (weighting config)<br>• Audit Logging (log viewer) | • CalculationWeighting<br>• BusinessRule<br>• WorkflowDefinition<br>• User<br>• UserTier<br>• UserOrganization<br>• Organization<br>• LifeStage<br>• QuestionTemplate<br>• Client<br>• ClientTransfer<br>• AuditLog<br>• SystemConfig | • Tier 6 access only<br>• Weighting changes: effective date determines usage<br>• Historical ranges not affected (BR-IR-05, FR8.5)<br>• Business rule versioning on changes<br>• Life stage additions without development (FR8.15)<br>• User tier changes effective immediately<br>• Client transfer requires full audit trail (FR8.2)<br>• Configuration hot-reload capability<br>• Audit log immutable and 7-year retention<br>• Workflow changes don't affect in-progress instances<br>• Can manage Tier 1-4 users only |
| **Workflow Engine** | • Predefined workflow templates<br>• Dynamic workflow routing based on business rules<br>• Approval queue management<br>• Workflow state tracking<br>• Notification/alert system<br>• Escalation management | • POST /api/workflows/start<br>• GET /api/workflows/{instanceId}<br>• PUT /api/workflows/{instanceId}/advance<br>• GET /api/workflows/queue?assignedTo={userId}<br>• POST /api/workflows/{instanceId}/approve<br>• POST /api/workflows/{instanceId}/reject<br>• GET /api/workflows/{instanceId}/history<br>• POST /api/workflows/{instanceId}/reassign<br>• GET /api/workflows/definitions<br>• POST /api/workflows/definitions | • Business Rules Engine (routing decisions)<br>• Authentication Module (user assignments)<br>• Notification Service (alerts)<br>• All entity modules (workflow triggers)<br>• System Admin Module (workflow config) | • WorkflowDefinition<br>• WorkflowInstance<br>• WorkflowStep<br>• ApprovalQueue<br>• User<br>• Assessment<br>• IndicativeRange<br>• FundingPlan | • Workflow states: Initiated → In Progress → Pending Approval → Approved/Rejected → Completed<br>• Manager (Tier 4) approval for flagged items<br>• Assessment completion routes to coordinator<br>• Indicative range flagging routes to manager<br>• Approval queue filtered by tier<br>• Workflow pause on pending approval<br>• Notification on workflow state change<br>• Escalation if approval delayed (TBD SLA)<br>• Workflow instance immutable history<br>• Can reassign to different approver<br>• Timestamp all workflow steps (FR8.14) |
| **Business Rules Engine** | • Rule definition/configuration<br>• Rule evaluation at runtime<br>• Conditional flagging for manager review<br>• Rule audit logging<br>• Historical rule versioning | • GET /api/business-rules<br>• POST /api/business-rules/evaluate<br>• GET /api/business-rules/{ruleId}<br>• GET /api/business-rules/{ruleId}/versions<br>• POST /api/business-rules/{ruleId}/trigger (internal) | • Indicative Range Module (BR-IR-01 to BR-IR-05)<br>• Assessment Module (BR-ASMT-01 to BR-ASMT-03)<br>• Workflow Engine (flagging/routing)<br>• System Admin Module (rule management)<br>• Audit Logging (rule trigger logs) | • BusinessRule<br>• IndicativeRange<br>• Assessment<br>• ApprovalQueue<br>• AuditLog<br>• CalculationWeighting | • BR-IR-01: Range > $105K → flag for manager<br>• BR-IR-02: Multi-funder → flag for manager<br>• BR-IR-03: Manual override → flag for manager<br>• BR-IR-04: Tier X selection → flag for manager<br>• BR-IR-05: Weighting changes don't affect historical<br>• BR-ASMT-01: Post-calc update → flag on 2nd range<br>• BR-ASMT-02: Draft can be deleted<br>• BR-ASMT-03: Completed assessment soft-delete<br>• Rule priority determines execution order<br>• Multiple rules can trigger simultaneously<br>• Rule version effective dates<br>• All triggers logged with context |
| **Document Storage Module** | • Document upload/download<br>• Version management<br>• PDF generation<br>• Document encryption<br>• Access control<br>• Hot/warm/cold storage management<br>• Document search/retrieval | • POST /api/documents/upload<br>• GET /api/documents/{documentId}<br>• GET /api/documents/{documentId}/download<br>• POST /api/documents/generate-pdf<br>• GET /api/documents/search?query={q}<br>• DELETE /api/documents/{documentId}<br>• GET /api/documents/{documentId}/versions<br>• POST /api/documents/{documentId}/archive | • Assessment Module (assessment PDFs)<br>• Indicative Range Module (range documents)<br>• Funding Plan Module (plan PDFs)<br>• Authentication Module (access control)<br>• Audit Logging (document access logs) | • Document (metadata)<br>• DocumentVersion<br>• Assessment<br>• IndicativeRange<br>• FundingPlan<br>• PlanTemplate<br>• AuditLog | • Encryption at rest (AES-256)<br>• Encryption in transit (TLS 1.2+)<br>• Tier-based access control<br>• Document access logged (FR8.12)<br>• Version retention: all versions kept<br>• Storage tiers: hot (<6 months), warm (6mo-3yr), cold (>3yr)<br>• PDF generation: assessments, ranges, plans<br>• Template library for downloads<br>• Digital signature file storage<br>• Soft delete with retention period<br>• Estimated volume: ~2.5MB per assessment |
| **Audit Logging Module** | • Comprehensive audit trail capture<br>• User activity logging<br>• Data access logging<br>• Data modification logging<br>• Administrative action logging<br>• Workflow/approval logging<br>• Log storage/retrieval<br>• Log analysis/alerting | • POST /api/audit/log (internal)<br>• GET /api/audit/logs?userId={userId}<br>• GET /api/audit/logs?entityType={type}&entityId={id}<br>• GET /api/audit/logs/search<br>• GET /api/audit/logs/export<br>• GET /api/audit/logs/timeline | • All modules (log all actions)<br>• Authentication Module (auth events)<br>• System Admin Module (log viewer)<br>• Reporting Module (audit reports) | • AuditLog<br>• User<br>• Assessment<br>• IndicativeRange<br>• FundingPlan<br>• Client<br>• All entities | • All user access logged (FR8.12)<br>• Client record views logged<br>• Immutable audit trail<br>• 7-year retention requirement<br>• Log fields: timestamp, user, tier, org, event type, entity type/id, old/new values, IP, device<br>• Async logging to avoid performance impact<br>• Centralized logging (ELK/Splunk)<br>• Real-time alerting for security events<br>• Timeline tracking (FR7.7, NFR-LOG-02)<br>• PII in logs must be encrypted<br>• Business rule triggers logged<br>• Approval decisions logged with rationale (FR8.14) |
| **Client Management Module** | • Client record CRUD<br>• NHI validation<br>• Cross-org client lookup<br>• Client transfer between orgs<br>• Client demographic management<br>• Client status management | • POST /api/clients<br>• GET /api/clients/{clientId}<br>• PUT /api/clients/{clientId}<br>• DELETE /api/clients/{clientId}<br>• GET /api/clients/search?nhi={nhi}<br>• GET /api/clients/lookup-cross-org?nhi={nhi}<br>• POST /api/clients/{clientId}/transfer<br>• GET /api/clients?organizationId={orgId} | • NHI Registry (validation)<br>• Authentication Module (org-based access)<br>• System Admin Module (transfer authority)<br>• Assessment Module (client data)<br>• Audit Logging (access logs) | • Client<br>• ClientTransfer<br>• Organization<br>• Assessment<br>• FundingPlan<br>• AuditLog | • NHI is primary identifier and must be unique<br>• Cross-org lookup returns NHI + agency only (FR1.4b)<br>• Client belongs to single org at a time<br>• Transfer requires Tier 6 authority (FR8.2)<br>• Transfer includes full assessment history<br>• Client states: Active → Transferred → Archived<br>• All client access logged (FR8.12)<br>• NHI validation via external registry<br>• Soft delete for archived clients<br>• Org-based data isolation (Tier 1A-4)<br>• PII encryption required |
| **Notification Service Module** | • Email notifications<br>• In-app notifications<br>• Real-time alerts (WebSocket/SignalR)<br>• Notification templates<br>• Notification delivery tracking<br>• Notification preferences | • POST /api/notifications/send (internal)<br>• GET /api/notifications<br>• PUT /api/notifications/{notificationId}/read<br>• DELETE /api/notifications/{notificationId}<br>• GET /api/notifications/preferences<br>• PUT /api/notifications/preferences | • Workflow Engine (workflow state changes)<br>• Business Rules Engine (flagged items)<br>• Assessment Module (assessment routing)<br>• Funding Plan Module (collaboration invites)<br>• Review Module (reassessment due)<br>• Authentication Module (user contacts) | • Notification<br>• NotificationPreference<br>• User<br>• WorkflowInstance<br>• ApprovalQueue | • Real-time via WebSocket/SignalR<br>• Email notifications with templates<br>• Notification batching to avoid spam<br>• User preference management<br>• Notification types: workflow change, approval needed, reassessment due, collaboration invite<br>• Delivery tracking and retry logic<br>• Unread notification count in dashboard<br>• Mark as read/delete functionality<br>• Escalation notifications if approval delayed<br>• Tier-appropriate notification filtering |

---

## Module Dependencies Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     Authentication & Identity Module                     │
│                        (Foundation for all modules)                      │
└──────────────────────────────┬──────────────────────────────────────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
              ▼                ▼                ▼
┌─────────────────────┐ ┌────────────┐ ┌──────────────────┐
│  Client Management  │ │  Workflow  │ │ Business Rules   │
│      Module         │ │   Engine   │ │     Engine       │
└──────┬──────────────┘ └─────┬──────┘ └────────┬─────────┘
       │                      │                  │
       │         ┌────────────┼──────────────────┤
       │         │            │                  │
       ▼         ▼            ▼                  ▼
┌─────────────────────────────────────────────────────────┐
│                   Assessment Module                      │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│              Indicative Range Module                     │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│           MyDSS Funding Plan Module                      │
└─────────────────────────────────────────────────────────┘

         ┌──────────────────────┐
         │ Review & Reassessment│──────┐
         │      Module          │      │
         └──────────────────────┘      │
                                       │
┌──────────────────────────────────────┼───────────────────┐
│                                      │                   │
▼                                      ▼                   ▼
┌─────────────────┐      ┌────────────────────┐  ┌────────────────┐
│    Dashboard    │      │   Reporting &      │  │   Document     │
│     Module      │      │   Analytics        │  │    Storage     │
└─────────────────┘      └────────────────────┘  └────────────────┘

┌─────────────────────────────────────────────────────────┐
│           System Administration Module                   │
│        (Manages configuration for all modules)           │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│              Audit Logging Module                        │
│          (Captures events from all modules)              │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│           Notification Service Module                    │
│        (Triggered by workflow and business events)       │
└─────────────────────────────────────────────────────────┘
```

---

## Module Implementation Priority

### Release 1 (February 2, 2026) - Core Modules
1. **Authentication & Identity Module** - Foundation
2. **Client Management Module** - Client data
3. **Audit Logging Module** - Compliance
4. **Business Rules Engine** - Core logic
5. **Workflow Engine** - Process orchestration
6. **Assessment Module** - Primary workflow
7. **Indicative Range Module** - Calculation engine
8. **MyDSS Funding Plan Module** - Plan management
9. **Dashboard Module** - User interface
10. **Document Storage Module** - Document management
11. **Notification Service Module** - User alerts
12. **System Administration Module** - Configuration
13. **Reporting & Analytics Module** - Basic reporting

### Release 2 (April 1, 2026) - Enhanced Features
- **Reporting & Analytics Module** - Advanced features (BI integration, self-service dashboards)
- **MyDSS Funding Plan Module** - Provider collaboration (FR5.8)
- **Assessment Module** - Offline capability (FR3.19)

### Release 3 (June 1, 2026) - Advanced Features
- **Authentication & Identity Module** - SSO integration (FR1.2)
- **Review & Reassessment Module** - Automated Socrates triggers (FR6.1)
- **Assessment Module** - Template parsing (FR3.7), Dictation support (FR8.7)

---

## Cross-Cutting Concerns

### Security (All Modules)
- JWT-based authentication on all API endpoints
- Tier-based authorization middleware
- Organization-based data filtering
- PII encryption (data at rest and in transit)
- Input validation and sanitization
- CORS configuration
- Rate limiting

### Audit Logging (All Modules)
- Log all CRUD operations
- Log all authentication events
- Log all access to client records
- Log business rule triggers
- Log workflow state changes
- Log approval decisions
- Immutable audit trail

### Error Handling (All Modules)
- Consistent error response format
- User-friendly error messages
- Detailed logging for troubleshooting
- Graceful degradation for non-critical failures
- Retry logic for external integrations

### Performance Optimization (All Modules)
- Caching strategy (Redis)
- Database query optimization
- Async processing for heavy operations
- Pagination for large datasets
- CDN for static assets
- Connection pooling

### Data Validation (All Modules)
- Server-side validation (primary)
- Client-side validation (UX enhancement)
- Business rule validation
- Data type enforcement
- Referential integrity checks

---

**End of Backend Modules Specification**
