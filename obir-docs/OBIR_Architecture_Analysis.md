# OBIR System Architecture Analysis

**Document Version:** 1.0  
**Source Document:** OBIR_Unified_Requirements.md  
**Last Updated:** November 18, 2025  
**Purpose:** Architecture-focused breakdown for technical implementation

---

## 1. Core Modules Needed

### 1.1 Authentication & Identity Module
- Multi-factor authentication (MFA) system
- Single sign-on (SSO) integration capability
- Seven-tier role-based access control (RBAC) engine
- User provisioning and de-provisioning workflows
- Session management
- Password reset and account recovery
- Access token/refresh token management
- Cross-organization user lookup (NHI-based)

### 1.2 Homepage/Dashboard Module
- Personalized task list engine
- Caseload management
- Key performance metrics calculation and display
- Search, sort, and filter engine
- Template library management
- Action item notification system
- Real-time updates for workflow changes

### 1.3 Assessment Module
- Assessment creation and editing engine
- Life stage configuration engine
- Dynamic question presentation engine
- Contextual question rendering based on life stage/plan type
- Likert scale rating interface
- Non-sequential workflow navigation
- Draft management system
- Mandatory field validation engine
- Offline assessment capability with synchronization
- Attribution tracking system
- Score override management with rationale capture
- Digital signature integration
- Assessment versioning system

### 1.4 Indicative Range Module
- Calculation engine with configurable weightings
- Attribution review interface
- Service package recommendation engine
- Override capability with reason capture
- Multi-funder allocation splitting
- Tool reliability question capture
- Business rule evaluation engine
- Approval workflow orchestration
- Printable document generation

### 1.5 MyDSS Funding Plan Module
- Funding plan creation engine
- Structured plan builder (purpose-support-cost table)
- Free text editor integration
- Draft and version management
- Provider collaboration and sharing
- Plan approval workflow
- Document download/export functionality
- Pre-population from indicative range data

### 1.6 Review & Reassessment Module
- Historical assessment storage and retrieval
- Assessment version comparison engine
- Reassessment workflow engine
- Outcome tracking system
- Impact measurement across domains
- Trigger management (Socrates integration)

### 1.7 Reporting & Analytics Module
- Report generation engine
- Custom report builder with filters
- Standard report templates
- BI tool data exposure API
- Self-service dashboard builder
- Trend analysis engine
- Timeline and milestone tracking
- Cross-organization reporting (tier-based)
- Data export to DSS Snowflake

### 1.8 System Administration Module
- Weighting configuration dashboard
- Business rule management interface
- Workflow definition engine
- User and organization management
- Access tier assignment
- Life stage configuration
- Audit log viewer
- System configuration management
- Client record transfer between organizations

### 1.9 Workflow Engine
- Predefined workflow templates
- Dynamic workflow routing based on business rules
- Approval queue management
- Workflow state tracking
- Notification and alert system
- Escalation management

### 1.10 Business Rules Engine
- Rule definition and configuration
- Rule evaluation at runtime
- Conditional flagging for manager review
- Rule audit logging
- Historical rule versioning

---

## 2. Domain Entities & Data Model Concepts

### 2.1 Core Domain Entities

#### User Management
- **User**: UserId, Username, Email, PasswordHash, MfaEnabled, SsoEnabled, CreatedDate, LastLogin
- **UserTier**: TierId, TierName, TierLevel, Description, Capabilities
- **UserOrganization**: UserId, OrganizationId, TierId, AssignedDate, IsActive
- **Organization**: OrganizationId, OrganizationName, OrganizationType (NASC/EGL), Region, IsActive
- **UserSession**: SessionId, UserId, LoginTime, ExpiryTime, IpAddress, DeviceInfo

#### Assessment Domain
- **Assessment**: AssessmentId, ClientId, LifeStageId, PlanTemplateId, AssessorId, Status, CreatedDate, ModifiedDate, CompletedDate, Version
- **AssessmentSection**: SectionId, AssessmentId, SectionName, SortOrder, IsCompleted
- **AssessmentQuestion**: QuestionId, SectionId, LifeStageId, QuestionText, ResponseType, IsMandatory, SortOrder
- **AssessmentResponse**: ResponseId, AssessmentId, QuestionId, ResponseValue, ResponseText, RespondedDate
- **LikertRating**: RatingId, AssessmentId, DomainId, ImpactScore, Notes
- **Assessment Attribution**: AttributionId, AssessmentId, AttributionType, Score, OverrideScore, OverrideReason, OverriddenBy, OverrideDate

#### Life Stage & Templates
- **LifeStage**: LifeStageId, LifeStageName, Description, AgeRangeMin, AgeRangeMax, IsActive
- **PlanTemplate**: TemplateId, TemplateName, LifeStageId, TemplateType, TemplateContent, Version, IsActive
- **QuestionTemplate**: QuestionTemplateId, LifeStageId, QuestionText, ResponseType, Category, IsActive

#### Client Management
- **Client**: ClientId, NHI, FirstName, LastName, DateOfBirth, OrganizationId, Status (Active/Transferred/Archived), CreatedDate
- **ClientTransfer**: TransferId, ClientId, FromOrganizationId, ToOrganizationId, TransferredBy, TransferDate, Reason

#### Indicative Range
- **IndicativeRange**: RangeId, AssessmentId, CalculatedMinAmount, CalculatedMaxAmount, OverrideMinAmount, OverrideMaxAmount, OverrideReason, Status, CalculatedDate, ApprovedDate, ApprovedBy
- **RangeAttribution**: AttributionId, RangeId, AttributionFactor, AttributionValue, IsOverridden
- **ServicePackage**: PackageId, PackageName, Description, EstimatedCost, RecommendationCriteria
- **RangeServicePackage**: RangeId, PackageId, RecommendationScore
- **FunderAllocation**: AllocationId, RangeId, FunderName, AllocationPercentage, AllocationAmount
- **ToolReliability**: ReliabilityId, RangeId, QuestionText, Response, RecordedDate

#### Funding Plan
- **FundingPlan**: PlanId, ClientId, AssessmentId, RangeId, CreatorId, Status, CreatedDate, ModifiedDate, FinalizedDate, Version
- **FundingPlanItem**: ItemId, PlanId, Purpose, SupportDescription, EstimatedCost, FunderId, SortOrder
- **PlanCollaboration**: CollaborationId, PlanId, ProviderId, SharedDate, AccessLevel, ExpiryDate
- **PlanVersion**: VersionId, PlanId, VersionNumber, VersionData, CreatedDate, CreatedBy

#### Workflow & Approval
- **WorkflowDefinition**: WorkflowId, WorkflowName, WorkflowType, Steps, Configuration
- **WorkflowInstance**: InstanceId, WorkflowId, EntityType, EntityId, CurrentStep, Status, StartedDate
- **WorkflowStep**: StepId, InstanceId, StepName, AssignedTo, AssignedDate, CompletedDate, Status, Notes
- **ApprovalQueue**: QueueId, ItemType, ItemId, ApproverTier, FlaggedBy, FlagReason, FlaggedDate, Status

#### Configuration
- **CalculationWeighting**: WeightingId, WeightingName, WeightingValue, Category, EffectiveDate, IsActive, Version
- **BusinessRule**: RuleId, RuleName, RuleCategory, RuleCondition, RuleAction, Priority, IsActive, Version
- **Domain**: DomainId, DomainName, Description, SortOrder, IsActive

### 2.2 Entity Relationships
- User → UserOrganization → Organization (Many-to-Many)
- User → UserTier (Many-to-One)
- Assessment → Client (Many-to-One)
- Assessment → LifeStage (Many-to-One)
- Assessment → User (Assessor) (Many-to-One)
- Assessment → IndicativeRange (One-to-Many, versioned)
- IndicativeRange → FundingPlan (One-to-Many)
- Assessment → AssessmentVersion (One-to-Many)
- FundingPlan → PlanCollaboration (One-to-Many)
- WorkflowInstance → WorkflowDefinition (Many-to-One)
- Client → Organization (Many-to-One)

### 2.3 Entity Lifecycle States

**Assessment States:**
- Draft → Completed → Historical

**Indicative Range States:**
- Calculated → Under Review (if flagged) → Approved → Historical

**Funding Plan States:**
- Draft → Shared → Approved → Historical

**Client Record States:**
- Active → Transferred → Archived

**Life Stage States:**
- Active → Deprecated

**Workflow Instance States:**
- Initiated → In Progress → Pending Approval → Approved/Rejected → Completed

---

## 3. External Integrations

### 3.1 DSS Snowflake Data Warehouse
- **Integration Type:** Data export/ETL
- **Data Flow:** One-way (OBIR → Snowflake)
- **Purpose:** Analytics, reporting, historical trend analysis
- **Data Exported:**
  - Assessment data (anonymized where required)
  - Indicative range calculations
  - Funding plan summaries
  - Timeline metrics
  - Organization-level aggregates
- **Frequency:** Scheduled batch export (nightly/weekly)
- **Format:** Structured data format (JSON, Parquet, or database replication)
- **Security:** Encrypted transmission, authentication required

### 3.2 Socrates System
- **Integration Type:** Event-driven triggers
- **Data Flow:** Bi-directional (event notifications)
- **Purpose:** Reassessment trigger management
- **Integration Points:**
  - Receive reassessment due notifications
  - Send assessment completion confirmations
  - Query reassessment schedules
- **Frequency:** Real-time event-based
- **Protocol:** REST API or message queue
- **Release:** Release 1 (for triggers), Release 3 (full integration)

### 3.3 NHI Registry (National Health Index)
- **Integration Type:** Lookup/validation API
- **Data Flow:** Request-response
- **Purpose:** Client identification and validation
- **Integration Points:**
  - Validate client NHI numbers
  - Check client existence across organizations
  - Retrieve limited client demographic data
- **Frequency:** On-demand (per transaction)
- **Protocol:** REST API
- **Security:** OAuth 2.0 or API key authentication
- **Data Returned:** NHI, linked agency name only (privacy-protected)

### 3.4 BI Tools (Business Intelligence)
- **Integration Type:** Data exposure API
- **Data Flow:** One-way (OBIR → BI Tools)
- **Purpose:** Self-service analytics and visualization
- **Integration Points:**
  - RESTful API for data queries
  - OData or GraphQL endpoints
  - Direct database view access (read-only)
- **Frequency:** On-demand queries
- **Format:** JSON, XML, or OData
- **Security:** Role-based API access, tier-aware data filtering
- **Release:** Release 2

### 3.5 SSO Provider (Identity Provider)
- **Integration Type:** Authentication federation
- **Data Flow:** Authentication handshake
- **Purpose:** Single sign-on capability
- **Protocol:** SAML 2.0 or OAuth 2.0/OIDC
- **Integration Points:**
  - User authentication
  - User profile synchronization
  - Session management
- **Release:** Release 3

### 3.6 Digital Signature Service
- **Integration Type:** API integration
- **Purpose:** Legal signature capture for assessments and funding plans
- **Protocol:** REST API
- **Security:** PKI-based signing, audit trail
- **Requirements:** TBC (method to be confirmed)

---

## 4. Document Storage Requirements

### 4.1 Document Types

#### Assessment Documents
- Draft assessments (JSON/XML format)
- Completed assessments (PDF, structured data)
- Assessment templates (JSON/XML)
- Historical assessment versions
- Digital signatures (electronic signature files)

#### Indicative Range Documents
- Calculation worksheets
- Attribution reports
- Override documentation with rationale
- Printable indicative range summaries (PDF)
- Service package recommendations

#### Funding Plan Documents
- Draft funding plans (JSON/XML)
- Finalized funding plans (PDF, structured data)
- Funding plan versions
- Collaboration audit trails
- Shared plan access logs

#### Template Library
- Life stage questionnaire templates
- Plan templates
- Report templates
- Document templates for download

#### Reports
- Generated reports (PDF, Excel, CSV)
- Dashboard exports
- Trend analysis reports
- Audit reports

### 4.2 Storage Requirements

#### Storage Volume Estimates
- **Assessment documents:** ~500KB per assessment (JSON) + 2MB (PDF)
- **Indicative range documents:** ~200KB per range
- **Funding plan documents:** ~1MB per plan (includes versions)
- **Templates:** ~100KB each, relatively static
- **Reports:** Variable (100KB - 10MB depending on scope)
- **Expected volume:** 10,000+ assessments per year across all NASC/EGL sites

#### Storage Architecture
- **Primary storage:** Database BLOB storage or file system
- **Document management:** Version-controlled document store
- **Archival storage:** Cold storage for historical documents (>3 years old)
- **Backup:** Regular backups with point-in-time recovery

#### Document Access Patterns
- **Recent documents (< 6 months):** High frequency access, hot storage
- **Historical documents (6 months - 3 years):** Medium frequency, warm storage
- **Archived documents (> 3 years):** Low frequency, cold storage
- **Template library:** High frequency read-only access

#### Document Versioning
- All assessment versions retained
- All funding plan versions retained
- Calculation model versions tracked
- Template versions tracked
- Version comparison capability required

#### Document Security
- Encryption at rest (AES-256 or equivalent)
- Encryption in transit (TLS 1.2+)
- Access control based on user tier and organization
- Audit logging for all document access
- Redaction capability for sensitive information

---

## 5. Audit & Logging Requirements

### 5.1 Audit Trail Requirements

#### User Activity Audit
- **Events to log:**
  - Login/logout events (success and failure)
  - MFA verification attempts
  - User creation, modification, deactivation
  - Access tier changes
  - Organization assignment changes
  - Password resets
  - Session timeouts

#### Data Access Audit
- **Events to log:**
  - Client record views (FR8.12)
  - Assessment views and modifications
  - Indicative range views and calculations
  - Funding plan access
  - Cross-organization client lookups (NHI queries)
  - Document downloads
  - Report generation

#### Data Modification Audit
- **Events to log:**
  - Assessment creation, updates, deletion
  - Draft saves and submissions
  - Score overrides with rationale
  - Indicative range calculations and overrides
  - Funding plan creation and modifications
  - Provider collaboration actions
  - Digital signature captures

#### Administrative Actions Audit
- **Events to log:**
  - Weighting configuration changes
  - Business rule modifications
  - Workflow definition changes
  - Life stage additions or modifications
  - User access management actions
  - Client record transfers between organizations
  - System configuration changes

#### Workflow & Approval Audit
- **Events to log:**
  - Workflow initiations
  - Workflow step completions
  - Approval/rejection decisions
  - Business rule triggers
  - Manager review actions
  - Flagged item resolutions
  - Timestamped approval records (FR8.14)

### 5.2 Audit Log Structure

#### Audit Log Fields
- **AuditId:** Unique identifier
- **Timestamp:** Date and time of event (UTC)
- **UserId:** User who performed the action
- **UserTier:** Access tier at time of action
- **OrganizationId:** User's organization
- **EventType:** Category of event (Access, Modify, Admin, Workflow)
- **EventAction:** Specific action (Create, Update, Delete, View, Approve, etc.)
- **EntityType:** Type of entity affected (Assessment, Client, User, etc.)
- **EntityId:** ID of affected entity
- **OldValue:** Previous state (for modifications)
- **NewValue:** New state (for modifications)
- **IpAddress:** Source IP address
- **DeviceInfo:** Device/browser information
- **ResultStatus:** Success, Failure, Partial
- **AdditionalDetails:** JSON field for contextual information

### 5.3 Logging Requirements

#### Operational Logging (NFR-LOG-01)
- **Application logs:**
  - Error logs (exceptions, failed operations)
  - Warning logs (validation failures, business rule violations)
  - Info logs (successful operations, state changes)
  - Debug logs (for troubleshooting)
- **Performance logs:**
  - Response time metrics
  - Database query performance
  - Calculation engine performance
  - API endpoint latency
- **Integration logs:**
  - External API calls (Socrates, NHI, Snowflake, BI Tools)
  - Data export/import operations
  - SSO authentication attempts

#### Timeline Tracking (NFR-LOG-02, FR7.7)
- **Milestone events:**
  - Assessment created → Completed → Submitted
  - Indicative range calculated → Reviewed → Approved
  - Funding plan created → Shared → Finalized
  - Reassessment triggered → Completed
- **Metrics to track:**
  - Time from assessment creation to completion
  - Time from assessment completion to indicative range approval
  - Time from indicative range to funding plan finalization
  - Manager approval turnaround times

### 5.4 Log Retention & Archival
- **Active logs:** 90 days in hot storage (searchable)
- **Historical logs:** 7 years in archival storage (compliance requirement)
- **Audit trail versioning:** All historical audit data retained
- **Log aggregation:** Centralized logging system (e.g., ELK Stack, Splunk)
- **Log analysis:** Automated alerts for anomalies and security events

### 5.5 Compliance & Governance
- **MSD PII standards:** All logs containing PII must be encrypted
- **WCAG 2.1 AA compliance:** Audit logs accessible to authorized users via accessible interface
- **Business rule enforcement:** All rule triggers logged with decision rationale
- **Version control:** All configuration changes tracked with version history
- **Regulatory compliance:** Meet New Zealand privacy and data protection requirements

---

## 6. Access Tier & Permission Requirements

### 6.1 Seven-Tier Access Model

#### Tier 1A: Contractor
- **Permissions:**
  - Create new assessments
  - View own assessments only
  - Save drafts
  - Submit completed assessments
- **Restrictions:**
  - Cannot view other users' assessments
  - No access to indicative ranges
  - No access to funding plans
  - No reporting access
  - No system administration
- **Data Scope:** Own work only
- **Organization Scope:** Assigned NASC/EGL only

#### Tier 1B: Host/Provider
- **Permissions:**
  - View funding plans shared with them
  - Update designated sections of funding plans
  - View basic reporting on own activities
- **Restrictions:**
  - Cannot create assessments
  - No access to indicative ranges
  - Cannot view other providers' data
  - No system administration
- **Data Scope:** Shared funding plans only
- **Organization Scope:** Multiple NASC/EGL organizations (where shared)

#### Tier 2A: Assessor/Connector
- **Permissions:**
  - Create, update, delete draft assessments
  - View all assessments within organization
  - Create and edit funding plans
  - View personalized dashboard
  - Generate organization-specific reports
- **Restrictions:**
  - Cannot calculate or approve indicative ranges
  - Cannot modify completed assessments by others
  - Organization-scoped data access only
  - No system administration
- **Data Scope:** All assessments and plans within NASC/EGL
- **Organization Scope:** Assigned NASC/EGL only

#### Tier 2B: Coordinator/Budget Advisor
- **Permissions:**
  - View assessments (read-only)
  - Calculate indicative ranges
  - Review and override attributions
  - Create and edit funding plans
  - View allocation queue
  - Request additional information from assessors
  - Generate organization-specific reports
- **Restrictions:**
  - Cannot create or modify assessments
  - Cannot approve high-value ranges (requires manager)
  - Organization-scoped data access only
  - No system administration
- **Data Scope:** All assessments, ranges, and plans within NASC/EGL
- **Organization Scope:** Assigned NASC/EGL only

#### Tier 3: General
- **Permissions:**
  - All Tier 2A permissions (assessment workflow)
  - All Tier 2B permissions (indicative range workflow)
  - Complete end-to-end assessment-to-funding workflow
  - Generate organization-specific reports
- **Restrictions:**
  - Cannot approve flagged items
  - Organization-scoped data access only
  - No system administration
- **Data Scope:** All data within NASC/EGL organization
- **Organization Scope:** Assigned NASC/EGL only

#### Tier 4: Manager
- **Permissions:**
  - All Tier 3 permissions
  - Approve/reject flagged indicative ranges
  - Approve high-value ranges (>$105K)
  - Approve manual overrides
  - Approve multi-funder allocations
  - Approve Tier X cases
  - Review and resolve business rule flags
  - Access approval queue
- **Restrictions:**
  - Organization-scoped data access only
  - Cannot modify system configuration
- **Data Scope:** All data within NASC/EGL organization
- **Organization Scope:** Assigned NASC/EGL only
- **Special Function:** Receives flagged items for approval

#### Tier 5: DSS Staff
- **Permissions:**
  - View-only access to all assessments across all organizations
  - View-only access to all indicative ranges across all organizations
  - View-only access to all funding plans across all organizations
  - Generate cross-organization reports
  - Access advanced analytics and trends
  - View all audit logs (read-only)
- **Restrictions:**
  - Cannot modify any data
  - Cannot approve or create anything
  - No system administration
- **Data Scope:** View-only across all NASC/EGL organizations
- **Organization Scope:** All organizations
- **Purpose:** Ministry oversight and policy analysis

#### Tier 6: DSS System Administrator
- **Permissions:**
  - All Tier 5 view permissions
  - Create, modify, deactivate users
  - Assign access tiers (Tiers 1-4)
  - Configure assessment variable weightings
  - Define and modify business rules
  - Configure workflows
  - Add and configure life stages
  - Transfer client records between organizations
  - Generate all reports
  - Access and modify system configuration
  - View and export audit logs
- **Data Scope:** Full system access
- **Organization Scope:** All organizations
- **Special Functions:** Backend configuration and system management

### 6.2 Permission Matrix

| Function | 1A | 1B | 2A | 2B | 3 | 4 | 5 | 6 |
|----------|----|----|----|----|---|---|---|---|
| Create Assessment | ✓ | ✗ | ✓ | ✗ | ✓ | ✓ | ✗ | ✓ |
| View Own Assessments | ✓ | ✗ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| View All Org Assessments | ✗ | ✗ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| View Cross-Org Assessments | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✓ |
| Modify Assessment | ✓* | ✗ | ✓* | ✗ | ✓* | ✓* | ✗ | ✓ |
| Delete Draft Assessment | ✓* | ✗ | ✓* | ✗ | ✓* | ✓ | ✗ | ✓ |
| Calculate Indicative Range | ✗ | ✗ | ✗ | ✓ | ✓ | ✓ | ✗ | ✓ |
| Override Indicative Range | ✗ | ✗ | ✗ | ✓** | ✓** | ✓** | ✗ | ✓ |
| Approve Flagged Ranges | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✓ |
| Create Funding Plan | ✗ | ✗ | ✓ | ✓ | ✓ | ✓ | ✗ | ✓ |
| Update Funding Plan | ✗ | ✓*** | ✓ | ✓ | ✓ | ✓ | ✗ | ✓ |
| Share Funding Plan | ✗ | ✗ | ✓ | ✓ | ✓ | ✓ | ✗ | ✓ |
| Org-Specific Reporting | ✗ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Cross-Org Reporting | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✓ |
| User Management | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ |
| System Configuration | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ |
| Transfer Client Records | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ |

**Legend:**
- ✓ = Full permission
- ✗ = No permission
- ✓* = Own work only or with restrictions
- ✓** = Requires manager approval if flagged
- ✓*** = Designated sections only when shared

### 6.3 Organization Isolation Rules
1. Tiers 1A-4 can only access data for their assigned NASC/EGL organization
2. Cross-organization client lookups return NHI and linked agency name only (FR1.4b)
3. All data access is logged and auditable (FR8.12)
4. Client record transfers require Tier 6 approval and logging (FR8.2)
5. Shared funding plans with providers (Tier 1B) create temporary cross-org access

### 6.4 Dynamic Permission Evaluation
- Permissions evaluated at runtime based on current tier assignment
- Tier changes take effect immediately (no session restart required)
- Organization reassignment requires new login
- Business rules can dynamically restrict actions (e.g., flag for approval)
- Workflow state can temporarily restrict permissions

---

## 7. NFR Analysis (Grouped by Category)

### 7.1 Performance Requirements

#### NFR-PERF-01: System Availability (Critical)
- **Requirement:** High availability during operational hours (9 AM - 5 PM NZST, weekdays)
- **Target:** 99.5% uptime during operational hours
- **Implications:**
  - Redundant infrastructure required
  - Load balancing across multiple application servers
  - Database replication and failover
  - Health check endpoints for monitoring
  - Graceful degradation for non-critical features
- **Release:** Release 1

#### NFR-PERF-02: Response Time (High)
- **Requirement:** Prompt response to user actions, including calculations and dashboards
- **Target Metrics:**
  - Page load: < 2 seconds
  - API response: < 500ms for simple queries
  - Calculation engine: < 5 seconds for indicative range calculation
  - Dashboard refresh: < 3 seconds
  - Search/filter: < 1 second
- **Implications:**
  - Database query optimization required
  - Caching strategy (Redis/Memcached)
  - Asynchronous processing for heavy calculations
  - CDN for static assets
  - Indexed database tables
- **Release:** Release 1

#### NFR-PERF-03: Autosave Performance (Medium)
- **Requirement:** Autosave without impacting user experience
- **Target:** Autosave every 30 seconds, non-blocking
- **Implications:**
  - Background autosave using AJAX/fetch
  - Optimistic UI updates
  - Conflict resolution for concurrent edits
  - Draft versioning
- **Related FR:** FR8.11
- **Release:** Release 1

#### Performance Scalability
- **Concurrent users:** Support 200+ concurrent users across all NASC/EGL sites
- **Data volume growth:** Plan for 10,000+ assessments per year
- **Reporting scalability:** Support complex queries across large datasets
- **Storage scalability:** Plan for 5TB+ over 5 years

### 7.2 Security Requirements

#### NFR-SEC-01: Data Encryption (Critical)
- **Requirement:** PII protection per MSD standards
- **Implementation:**
  - **Data at rest:** AES-256 encryption for database and file storage
  - **Data in transit:** TLS 1.2+ for all communications
  - **Sensitive fields:** Additional encryption for passwords (bcrypt/Argon2), NHI numbers
  - **Key management:** Secure key storage (Azure Key Vault, AWS KMS, or equivalent)
  - **PII data handling:**
    - Client names, NHI, addresses, dates of birth
    - Assessment responses containing health information
    - Funding allocation details
- **Release:** Release 1

#### NFR-SEC-02: Role-Based Access Control (Critical)
- **Requirement:** Seven-tier RBAC ensuring data visibility by role
- **Implementation:**
  - Authorization middleware on all endpoints
  - Row-level security for organization isolation
  - Dynamic permission evaluation
  - Tier-based data filtering in queries
  - Claim-based authorization in .NET
- **Related FR:** FR1.1
- **Release:** Release 1

#### NFR-SEC-03: Authentication (Critical)
- **Requirement:** MFA + SSO support
- **Implementation:**
  - **MFA (Release 1):**
    - TOTP-based (Google Authenticator, Microsoft Authenticator)
    - SMS-based backup option
    - Email-based backup option
    - Recovery codes
  - **SSO (Release 3):**
    - SAML 2.0 or OAuth 2.0/OIDC
    - Integration with government identity provider
    - Fallback to local authentication
- **Related FR:** FR1.3, FR1.2
- **Release:** Release 1 (MFA), Release 3 (SSO)

#### NFR-SEC-04: Access Audit Logging (Critical)
- **Requirement:** Log all user access including client record views
- **Implementation:**
  - Audit log for all CRUD operations
  - Immutable audit trail
  - Real-time logging with asynchronous writes
  - Log retention: 7 years
  - SIEM integration for security monitoring
- **Related FR:** FR8.12
- **Release:** Release 1

#### Additional Security Measures
- **Input validation:** Prevent SQL injection, XSS, CSRF
- **API security:** Rate limiting, API key/token validation
- **Session management:** Secure session tokens, timeout after inactivity
- **Password policy:** Minimum complexity, expiration, history
- **Vulnerability scanning:** Regular security audits and penetration testing

### 7.3 Accessibility & Usability Requirements

#### NFR-ACC-01: WCAG 2.1 AA Compliance (Critical)
- **Requirement:** Ensure usability for people with disabilities
- **Implementation:**
  - **Perceivable:**
    - Alt text for all images
    - Color contrast ratio ≥ 4.5:1
    - Resizable text up to 200%
    - Captions for video content
  - **Operable:**
    - Keyboard navigation for all functions
    - Skip navigation links
    - No keyboard traps
    - Sufficient time limits (adjustable)
  - **Understandable:**
    - Clear labels and instructions
    - Consistent navigation
    - Error identification and suggestions
  - **Robust:**
    - Valid HTML/ARIA
    - Compatible with assistive technologies
- **Testing:** Automated (Axe, WAVE) and manual accessibility testing
- **Release:** Release 1

#### NFR-USE-01: User Guidance (High)
- **Requirement:** Clear guidance and prompts during assessment
- **Implementation:**
  - Contextual help tooltips
  - Inline validation messages
  - Step-by-step wizards for complex processes
  - Progress indicators
  - Example responses for questions
  - Help documentation accessible via help icon
- **Release:** Release 1

#### NFR-USE-02: Responsive Design (High)
- **Requirement:** Support desktop, tablet, mobile without loss of usability
- **Implementation:**
  - Mobile-first responsive CSS framework (Bootstrap, Tailwind)
  - Breakpoints for desktop (>1200px), tablet (768-1199px), mobile (<767px)
  - Touch-friendly UI elements (minimum 44x44px tap targets)
  - Adaptive layouts for different screen orientations
  - Optimized images and lazy loading
- **Testing:** Cross-browser and cross-device testing
- **Release:** Release 1

### 7.4 Reliability & Maintainability Requirements

#### NFR-REL-01: Audit and Version Control (Critical)
- **Requirement:** Versioning of assessments and calculation models with audit trails
- **Implementation:**
  - Assessment versioning: Store complete snapshot for each version
  - Calculation model versioning: Track weighting changes with effective dates
  - Audit trail for all modifications
  - Version comparison interface
  - Rollback capability for configuration changes
- **Release:** Release 1

#### NFR-REL-02: Data Integrity (Critical)
- **Requirement:** Ensure data accuracy, consistency, and validation
- **Implementation:**
  - Database constraints (foreign keys, check constraints, unique constraints)
  - Server-side validation for all inputs
  - Client-side validation for UX (with server-side re-validation)
  - Transaction management for multi-step operations
  - Data type enforcement
  - Business rule validation
  - Referential integrity checks
- **Release:** Release 1

#### NFR-REL-03: Offline Resilience (Medium)
- **Requirement:** Offline assessment capability with reliable sync
- **Implementation:**
  - Progressive Web App (PWA) with service workers
  - IndexedDB for local data storage
  - Background sync API for automatic synchronization
  - Conflict resolution strategy (last-write-wins or manual merge)
  - Offline indicator in UI
  - Retry logic for failed syncs
- **Related FR:** FR3.19
- **Release:** Release 2

#### NFR-MAIN-01: Configurability (High)
- **Requirement:** System configurable for domains, scales, weightings without code changes
- **Implementation:**
  - Database-driven configuration
  - Admin UI for configuration management
  - JSON/XML-based configuration storage
  - Hot-reload capability for configuration changes
  - Configuration validation before applying
  - Configuration versioning and rollback
- **Release:** Release 1

#### NFR-MAIN-02: Life Stage Extensibility (Medium)
- **Requirement:** Add new life stages without development effort
- **Implementation:**
  - Dynamic life stage configuration
  - Template-driven question generation
  - Life stage-specific business rules
  - Self-service admin interface
  - Life stage activation workflow
- **Related FR:** FR8.15
- **Release:** Release 1

### 7.5 Integration & Interoperability Requirements

#### NFR-INT-01: Data Warehouse Integration (High)
- **Requirement:** DSS Snowflake integration for reporting
- **Implementation:**
  - Scheduled ETL jobs (nightly/weekly)
  - Data transformation pipeline
  - Incremental data export
  - Error handling and retry logic
  - Data quality validation
  - Monitoring and alerting
- **Release:** Release 1

#### NFR-INT-02: BI Tool Compatibility (Medium)
- **Requirement:** Expose data in BI-compatible formats
- **Implementation:**
  - RESTful API with OData support
  - GraphQL endpoint for flexible queries
  - Read-only database views for BI tools
  - API documentation (Swagger/OpenAPI)
  - Rate limiting to protect performance
- **Related FR:** FR7.4
- **Release:** Release 2

#### NFR-INT-03: External System Integration (High)
- **Requirement:** Integrate with Socrates and NHI Registry
- **Implementation:**
  - **Socrates:**
    - Event-driven architecture (message queue or webhooks)
    - Retry logic for failed events
    - Idempotent event processing
  - **NHI Registry:**
    - REST API integration
    - Caching of NHI lookups
    - Fallback for service unavailability
- **Release:** Release 1 (Socrates triggers), Release 3 (full integration)

### 7.6 Monitoring & Logging Requirements

#### NFR-LOG-01: Operational Logging (High)
- **Requirement:** Capture operational logs for monitoring and troubleshooting
- **Implementation:**
  - Structured logging (JSON format)
  - Log levels: Error, Warning, Info, Debug
  - Centralized logging (ELK Stack, Splunk, or Azure Application Insights)
  - Log correlation IDs for request tracing
  - Performance metrics (APM)
  - Real-time alerting for critical errors
- **Release:** Release 1

#### NFR-LOG-02: Timeline Tracking (Medium)
- **Requirement:** Track milestones from assessment to approval
- **Implementation:**
  - Event-based milestone logging
  - Dashboard visualization of timelines
  - Metrics calculation (average time per stage)
  - SLA monitoring and alerts
  - Historical trend analysis
- **Related FR:** FR7.7
- **Release:** Release 1

### 7.7 Scalability Requirements

#### Horizontal Scalability
- **Application tier:** Stateless design for horizontal scaling
- **Database tier:** Read replicas for reporting queries
- **Caching tier:** Distributed cache (Redis Cluster)
- **File storage:** Cloud storage with CDN

#### Vertical Scalability
- **Database optimization:** Query performance, indexing strategy
- **Resource allocation:** Right-size compute resources
- **Load testing:** Identify bottlenecks under load

### 7.8 Availability Requirements

#### High Availability Architecture
- **Application servers:** Multi-instance with load balancer
- **Database:** Primary-replica configuration with auto-failover
- **Cache:** Redis cluster with replication
- **File storage:** Geo-redundant storage

#### Disaster Recovery
- **Backup strategy:** Daily full backups, hourly incremental
- **Backup retention:** 30 days online, 7 years archival
- **Recovery Time Objective (RTO):** < 4 hours
- **Recovery Point Objective (RPO):** < 1 hour
- **Disaster recovery site:** Geo-distributed deployment

---

## 8. Business Process Flows

### 8.1 Assessment Creation Flow
1. **Initiation:** Assessor (Tier 2A/3/4) or Contractor (Tier 1A) initiates new assessment
2. **Client Selection:** Select existing client or create new client record
3. **Life Stage Selection:** Choose appropriate life stage (determines question set)
4. **Contextual Question Presentation:** System displays life stage-specific questions
5. **Non-Sequential Completion:** User completes sections in any order
6. **Draft Saves:** System autosaves every 30 seconds
7. **Impact Documentation:** User rates impact across domains using Likert scales
8. **Raw Score Calculation:** System calculates initial scores
9. **Attribution Review:** User reviews attribution factors
10. **Override Capability:** User can override scores with rationale
11. **Allocator Notes:** User adds notes for coordinator
12. **Digital Signature:** Disabled person signs assessment (TBC method)
13. **Submission:** Assessment marked as completed
14. **Workflow Trigger:** Assessment automatically routed to coordinator queue
15. **Audit Logging:** All actions logged with timestamps

**Business Rules Applied:**
- BR-ASMT-02: Draft can be deleted at any time
- Mandatory fields enforced (FR3.6)
- Offline sync if disconnected (FR3.19)

### 8.2 Indicative Range Calculation Flow
1. **Queue Access:** Coordinator (Tier 2B/3/4) views allocation queue
2. **Assessment Selection:** Select completed assessment for indicative range
3. **Attribution Review:** Review and potentially override attribution factors
4. **Tool Reliability Capture:** Answer tool reliability questions
5. **Calculation Execution:** System calculates indicative range using configured weightings
6. **Service Package Recommendations:** System suggests appropriate service packages
7. **Range Review:** Coordinator reviews calculated range
8. **Override Decision:** Optionally override range with documented reason
9. **Multi-Funder Allocation:** If applicable, split range across funders
10. **Business Rule Evaluation:** System checks for approval triggers
11. **Flagging Workflow:**
    - If flagged: Route to Manager (Tier 4) approval queue
    - Manager reviews and approves/rejects with rationale
12. **Approval:** Range approved and finalized
13. **Document Generation:** System generates printable indicative range document
14. **Timeline Logging:** Record time from assessment to approval (FR7.7)
15. **Audit Logging:** Log calculation parameters, overrides, approvals

**Business Rules Applied:**
- BR-IR-01: Range > $105,000 → Manager approval required
- BR-IR-02: Multi-funder allocation → Manager approval required
- BR-IR-03: Manual override → Manager approval required
- BR-IR-04: Tier X selection → Manager approval required

### 8.3 Funding Plan Creation & Collaboration Flow
1. **Plan Initiation:** Assessor/Coordinator creates new funding plan
2. **Pre-Population:** System pulls data from approved indicative range (FR8.9)
3. **Plan Structure:** User builds plan in purpose-support-cost table format
4. **Free Text Sections:** User adds narrative descriptions
5. **Draft Management:** User saves plan as draft
6. **Internal Review:** Internal stakeholders review draft
7. **Provider Sharing:** User shares plan with Provider (Tier 1B)
8. **Collaboration Notification:** Provider notified of shared plan
9. **Provider Updates:** Provider (Tier 1B) updates designated sections
10. **Assessor Review:** Assessor reviews provider updates
11. **Iterative Editing:** Collaboration continues until consensus
12. **Plan Finalization:** User finalizes plan
13. **Digital Signature:** Disabled person signs funding plan
14. **Document Generation:** System generates downloadable plan document
15. **Distribution:** Plan distributed to all stakeholders
16. **Version Tracking:** All versions retained with audit trail

**Key Features:**
- Version comparison capability
- Collaboration audit trail
- Release 1: Sharing only; Release 2: Provider editing (FR5.8)

### 8.4 Reassessment & Review Flow
1. **Trigger Event:** Socrates system sends reassessment due notification
2. **Dashboard Indicator:** Reassessment flag appears in assessor dashboard (FR2.5)
3. **Historical Access:** Assessor accesses historical assessment (FR6.2)
4. **Reassessment Initiation:** Assessor initiates reassessment workflow (FR6.3)
5. **Version Comparison:** System displays previous assessment for comparison
6. **Current Assessment:** Assessor completes new assessment following standard flow
7. **Outcome Documentation:** Assessor documents outcomes using Likert scales
8. **Impact Review:** Assessor reviews impact of previous funding allocation
9. **Reassessment Submission:** New assessment submitted
10. **Historical Preservation:** Previous indicative range retained (BR-IR-05)
11. **New Calculation:** Optionally trigger new indicative range calculation
12. **Post-Update Flagging:** If assessment updated post-calculation, flag for manager review (BR-ASMT-01)
13. **Audit Logging:** Log reassessment trigger, completion, outcomes

**Key Features:**
- Socrates integration for triggers (Release 1 manual, Release 3 automated)
- Historical data preservation
- Outcome tracking across reassessment cycles

### 8.5 Manager Approval Workflow
1. **Flagging Event:** Business rule triggered, item flagged for approval
2. **Queue Update:** Flagged item appears in Manager's approval queue
3. **Notification:** Manager notified of pending approval
4. **Context Review:** Manager accesses full context (assessment, range, rationale)
5. **Decision Making:** Manager reviews supporting documentation
6. **Additional Information:** Manager can request more info from assessor (FR4.2)
7. **Approval/Rejection Decision:** Manager approves or rejects with rationale
8. **Rationale Capture:** Decision rationale recorded
9. **Timestamp Recording:** Approval timestamped (FR8.14)
10. **Workflow Continuation:** If approved, workflow continues; if rejected, returns to originator
11. **Notification:** Originator notified of decision
12. **Audit Logging:** Log approval decision, rationale, timestamp

**Approval Scenarios:**
- High indicative ranges (>$105K)
- Manual overrides
- Multi-funder allocations
- Tier X selections
- Post-calculation assessment updates (second indicative range)

### 8.6 System Administration Workflow

#### User Management
1. **Access Admin Dashboard:** Tier 6 user accesses admin interface
2. **User Creation:** Create new user account with credentials
3. **Organization Assignment:** Assign user to NASC/EGL organization
4. **Tier Assignment:** Assign access tier (1A-4)
5. **Permission Verification:** System validates tier-organization combination
6. **Account Activation:** User account activated
7. **User Notification:** New user receives credentials and onboarding info
8. **Access Revocation:** Deactivate users who leave organization (FR1.6)
9. **Audit Logging:** Log all user management actions

#### Configuration Management
1. **Weighting Configuration:** Access weighting dashboard (FR8.4)
2. **Weighting Adjustment:** Modify calculation weightings
3. **Effective Date:** Set effective date for weighting changes
4. **Historical Preservation:** Historical ranges remain unchanged (BR-IR-05, FR8.5)
5. **Business Rule Management:** Define/modify business rules (FR8.6)
6. **Life Stage Configuration:** Add new life stages (FR8.15)
7. **Workflow Definition:** Configure approval workflows (FR8.1)
8. **Configuration Validation:** System validates configuration before applying
9. **Audit Logging:** Log all configuration changes with versions

#### Client Record Transfer
1. **Transfer Request:** Tier 6 user initiates client record transfer
2. **Organization Selection:** Select source and destination NASC/EGL
3. **Client Selection:** Select client record to transfer
4. **Transfer Reason:** Document reason for transfer
5. **Access Rights Update:** Update user access rights (FR1.5)
6. **Data Migration:** Transfer assessment history, indicative ranges, funding plans
7. **Transfer Confirmation:** Both organizations notified
8. **Audit Logging:** Log transfer with full audit trail (FR8.2)

### 8.7 Reporting & Analytics Workflow
1. **Access Reporting Module:** User accesses reporting based on tier
2. **Report Type Selection:** Choose from standard or custom reports
3. **Tier-Based Filtering:** System applies tier-based data filters
   - Tier 1A/1B: Own work only
   - Tier 2A/2B/3/4: NASC/EGL-specific
   - Tier 5/6: Cross-organization
4. **Filter Application:** User applies date range, status, organization filters (FR7.3)
5. **Report Generation:** System generates report
6. **Data Visualization:** Display charts, trends, metrics (FR7.6)
7. **Export Options:**
   - Download as PDF, Excel, CSV
   - Export to BI tool (FR7.4)
   - Push to DSS Snowflake
8. **Timeline Metrics:** View assessment-to-approval timelines (FR7.7)
9. **Trend Analysis:** Analyze historical trends (Release 2)
10. **Self-Service Dashboard:** Access personalized dashboard (FR7.5, Release 2)
11. **Audit Logging:** Log report generation and data exports

---

## 9. Architecture Constraints & Assumptions

### 9.1 Technical Constraints

#### Platform & Technology
- **Assumption:** .NET-based backend (ASP.NET Core Web API)
- **Assumption:** Relational database (SQL Server, PostgreSQL, or equivalent)
- **Assumption:** Modern web frontend (React, Angular, or Vue.js)
- **Constraint:** Must support on-premises or cloud deployment (Azure, AWS)
- **Constraint:** Browser support: Latest 2 versions of Chrome, Firefox, Edge, Safari
- **Constraint:** Mobile OS support: iOS 13+, Android 8+

#### Integration Constraints
- **Constraint:** Socrates integration limited to event notifications (Release 1)
- **Constraint:** NHI Registry API rate limits and availability
- **Constraint:** DSS Snowflake export schedule (nightly/weekly batch)
- **Assumption:** SSO provider supports SAML 2.0 or OAuth 2.0/OIDC (Release 3)
- **Constraint:** Digital signature method TBC (technology not yet selected)

#### Security Constraints
- **Constraint:** Must comply with MSD PII protection standards
- **Constraint:** Must meet New Zealand Privacy Act requirements
- **Constraint:** Must support government-approved authentication methods
- **Assumption:** Network isolation between NASC/EGL organizations
- **Constraint:** Audit logs must be immutable and retained for 7 years

#### Performance Constraints
- **Assumption:** 200+ concurrent users across all NASC/EGL sites
- **Constraint:** Response time < 2 seconds for page loads
- **Constraint:** Calculation engine < 5 seconds for indicative range
- **Assumption:** Database can scale to 10,000+ assessments per year
- **Constraint:** Offline sync must handle up to 50 draft assessments

### 9.2 Business Constraints

#### Organizational Constraints
- **Constraint:** NASC/EGL organizations are independent entities
- **Assumption:** Each organization has dedicated staff with defined tiers
- **Constraint:** Client records belong to a single organization at a time
- **Assumption:** Client transfers between organizations are infrequent
- **Constraint:** Contractors (Tier 1A) are temporary and work-specific

#### Workflow Constraints
- **Constraint:** Manager approval required for specific business rule triggers
- **Assumption:** Approval turnaround time < 48 hours (not enforced by system)
- **Constraint:** Historical data must be preserved even when calculation models change
- **Assumption:** Assessment updates after indicative range calculation are discouraged
- **Constraint:** Digital signature required for legal compliance (method TBC)

#### Data Constraints
- **Constraint:** NHI is the primary client identifier
- **Assumption:** All clients have a valid NHI number
- **Constraint:** PII must be encrypted and access-logged
- **Assumption:** Assessment responses may contain sensitive health information
- **Constraint:** Data retention: 7+ years for compliance

### 9.3 Release Constraints

#### Release 1 (February 2, 2026) - Core Functionality
- **Must include:** MFA, assessments, indicative ranges, funding plans, RBAC, audit logging
- **Constraint:** SSO deferred to Release 3
- **Constraint:** Offline capability deferred to Release 2
- **Assumption:** Socrates integration for triggers only (manual workaround acceptable)
- **Constraint:** Provider collaboration on funding plans deferred to Release 2

#### Release 2 (April 1, 2026) - Enhanced Features
- **Must include:** Provider editing (FR5.8), BI integration, advanced reporting, offline sync
- **Constraint:** Automated reassessment triggers deferred to Release 3
- **Assumption:** BI tools are read-only and don't modify OBIR data

#### Release 3 (June 1, 2026) - Advanced Features
- **Must include:** SSO, automated reassessment triggers, template parsing, dictation
- **Assumption:** SSO provider integration completed by this release
- **Constraint:** Dictation feature dependent on third-party service availability

### 9.4 Architectural Assumptions

#### 4-Layer Architecture
- **Assumption:** Follow standard 4-layer pattern (API, Business Logic, Data, Entity)
- **Assumption:** MediatR for CQRS pattern in business logic layer
- **Assumption:** Repository pattern for data access
- **Assumption:** Dependency injection throughout

#### Database Design
- **Assumption:** Five logical schemas: Identity, Assessment, Support, Calculation, System
- **Assumption:** Table prefix 'tbl' for all tables
- **Assumption:** Schema-qualified table references
- **Assumption:** Foreign key constraints enforced at database level

#### Service Layer
- **Assumption:** RESTful API design
- **Assumption:** JWT-based authentication tokens
- **Assumption:** Claim-based authorization
- **Assumption:** API versioning for backward compatibility

#### Frontend Architecture
- **Assumption:** Single-page application (SPA) framework
- **Assumption:** Progressive Web App (PWA) for offline capability
- **Assumption:** Responsive CSS framework
- **Assumption:** Component-based architecture

### 9.5 Operational Constraints

#### Deployment Constraints
- **Constraint:** Must support on-premises deployment for government security
- **Assumption:** Cloud deployment option available (Azure preferred)
- **Constraint:** Multi-region deployment for disaster recovery
- **Assumption:** Blue-green deployment for zero-downtime updates

#### Monitoring Constraints
- **Constraint:** 24/7 monitoring for critical errors
- **Assumption:** Operational hours: 9 AM - 5 PM NZST, weekdays
- **Constraint:** Alert escalation for security events
- **Assumption:** Log retention: 90 days hot, 7 years archival

#### Maintenance Constraints
- **Constraint:** Maintenance windows outside operational hours
- **Assumption:** Monthly patch cycle for non-critical updates
- **Constraint:** Emergency patches within 24 hours for critical vulnerabilities
- **Assumption:** Database backups do not impact performance

### 9.6 User Experience Assumptions

#### Usability Assumptions
- **Assumption:** Users have basic computer literacy
- **Assumption:** Training provided for complex workflows
- **Assumption:** Help documentation accessible within application
- **Assumption:** Contextual help reduces support tickets

#### Accessibility Assumptions
- **Assumption:** WCAG 2.1 AA compliance from Release 1
- **Assumption:** Screen reader compatibility required
- **Assumption:** Keyboard navigation for all functions
- **Assumption:** Color contrast sufficient for visual impairments

#### Offline Assumptions
- **Assumption:** Offline work limited to assessment creation/editing
- **Assumption:** Sync required before submission
- **Assumption:** Conflict resolution strategy: last-write-wins
- **Assumption:** Users understand offline limitations

### 9.7 Data Assumptions

#### Data Volume Assumptions
- **Assumption:** 10,000+ assessments per year across all sites
- **Assumption:** Average assessment size: 500KB (JSON) + 2MB (PDF)
- **Assumption:** Average 2 indicative ranges per assessment (initial + reassessment)
- **Assumption:** 50% of assessments result in funding plans
- **Assumption:** 5-year historical data retention in hot storage

#### Data Quality Assumptions
- **Assumption:** NHI numbers are valid and unique
- **Assumption:** Client demographic data is accurate at time of entry
- **Assumption:** Assessment responses are truthful and complete
- **Assumption:** Calculation weightings are reviewed annually

#### Data Migration Assumptions
- **Assumption:** Legacy Excel-based assessments will be migrated (one-time)
- **Assumption:** Historical data may have inconsistencies
- **Assumption:** Data cleansing required before migration
- **Assumption:** Migration does not impact live system operation

### 9.8 Regulatory & Compliance Constraints

#### Privacy Constraints
- **Constraint:** New Zealand Privacy Act compliance mandatory
- **Constraint:** PII must be encrypted and access-controlled
- **Constraint:** Right to be forgotten: Data anonymization capability
- **Assumption:** Privacy impact assessment completed before deployment

#### Audit Constraints
- **Constraint:** All data access must be logged
- **Constraint:** Audit logs must be immutable
- **Constraint:** Audit trail must support forensic investigation
- **Assumption:** Regular audit reviews conducted by DSS staff

#### Accessibility Constraints
- **Constraint:** WCAG 2.1 AA compliance mandatory (government requirement)
- **Constraint:** Accessibility testing before each release
- **Assumption:** Third-party accessibility audit before production launch

### 9.9 Risk Assumptions

#### Technical Risks
- **Assumption:** Socrates API may be unstable (Release 1 workaround available)
- **Assumption:** NHI Registry may have downtime (caching strategy required)
- **Assumption:** Offline sync conflicts are rare
- **Assumption:** Calculation engine performance acceptable for expected load

#### Business Risks
- **Assumption:** Business rules may change frequently (configuration-driven design)
- **Assumption:** Life stages may be added/modified (extensible design)
- **Assumption:** Approval workflows may vary by organization (configurable workflows)

#### Operational Risks
- **Assumption:** User training reduces support burden
- **Assumption:** Initial adoption may be slow (phased rollout)
- **Assumption:** Legacy Excel processes run in parallel initially

---

**End of Architecture Analysis Document**
