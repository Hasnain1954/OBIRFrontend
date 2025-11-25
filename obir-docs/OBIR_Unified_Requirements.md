# OBIR Unified System Requirements

**Document Version:** 1.0  
**Last Updated:** November 18, 2025  
**System:** Outcomes Based Indicative Range (OBIR) Assessment and Funding System

---

## 1. Executive Summary

The Outcomes Based Indicative Range (OBIR) system is a comprehensive assessment and funding management platform designed for disability support services in New Zealand. The system serves NASCs (Needs Assessment and Service Coordination) and EGL (Enable Good Lives) sites, supporting the complete workflow from client assessment through funding allocation and plan management.

### Key Capabilities

- **Role-Based Access Control:** Seven-tier access system with multi-factor authentication and SSO support, ensuring appropriate data visibility and functional access across contractors, providers, assessors, coordinators, managers, DSS staff, and system administrators.

- **Assessment & Planning:** Comprehensive workflow supporting multiple life stages and plan templates, with context-aware questions, non-sequential navigation, offline capability, and built-in guidance for consistent assessment completion.

- **Indicative Range Calculation:** Automated calculation engine with override capabilities, attribution tracking, and approval workflows triggered by business rules for quality control and peer review.

- **MyDSS Funding Plans:** Collaborative funding plan creation, editing, and sharing between assessors and providers, with structured information and free-text capabilities, supporting multi-funder allocations.

- **Review & Reassessment:** Historical data retention with versioning, reassessment workflows, and outcome tracking using Likert scales across assessment domains.

- **Reporting & Analytics:** Comprehensive reporting across NASCs/EGL sites, BI tool integration, self-service dashboards, and integration with DSS Data Warehouse (DSS Snowflake).

- **System Configurability:** Administrative capabilities for managing assessment variable weightings, workflow definitions, business rules, access tiers, and life stage configurations without significant development effort.

### Quality & Compliance

- **Accessibility:** WCAG 2.1 AA compliance ensuring usability for people with disabilities
- **Security:** PII protection aligned with MSD standards, comprehensive audit trails, and version control
- **Performance:** High availability during operational hours with responsive user interface across desktop, tablet, and mobile devices
- **Audit & Governance:** Complete activity logging, timestamped approval records, and configurable monitoring capabilities

### Release Strategy

- **Release 1 (February 2, 2026):** Core functionality including authentication, assessments, indicative ranges, funding plans, role-based access, and essential reporting
- **Release 2 (April 1, 2026):** Enhanced reporting, BI integration, provider collaboration on funding plans, and advanced filtering capabilities
- **Release 3 (June 1, 2026):** SSO integration, reassessment triggers, dictation support, and template parsing features

---

## 2. System Overview

### 2.1 Purpose & Scope

The OBIR system replaces manual Excel-based assessment processes with an integrated digital platform that:
- Standardizes assessment practices across NASC and EGL organizations
- Automates indicative range calculations while maintaining human oversight
- Provides transparency and auditability throughout the assessment-to-funding workflow
- Enables data-driven reporting and trend analysis
- Supports collaborative care planning between assessors, coordinators, and providers

### 2.2 Key Stakeholders

| Stakeholder Group | Role | Primary Activities |
|---|---|---|
| **Contractors (Tier 1A)** | External assessors | Create assessments for specific clients |
| **Providers (Tier 1B)** | Service providers/hosts | Update funding plan sections |
| **Assessors/Connectors (Tier 2A)** | NASC/EGL assessment staff | Complete assessments and create funding plans |
| **Coordinators/Budget Advisors (Tier 2B)** | Allocation specialists | Calculate and approve indicative ranges |
| **General Staff (Tier 3)** | All-purpose NASC/EGL workers | Full assessment-to-allocation workflow |
| **Managers (Tier 4)** | NASC/EGL supervisors | Approve flagged assessments and overrides |
| **DSS Staff (Tier 5)** | Ministry oversight | View-only access across all organizations |
| **System Administrators (Tier 6)** | Technical administrators | Configure system, manage users, adjust weightings |
| **Disabled Persons** | Service recipients | Sign off on assessments and funding plans |

### 2.3 Core System Modules

1. **Authentication & Access Management**
   - Multi-factor authentication
   - Single sign-on (SSO) integration
   - Seven-tier role-based access control
   - User provisioning and de-provisioning

2. **Homepage/Dashboard**
   - Personalized task lists and caseloads
   - Key performance metrics
   - Search, sort, and filter capabilities
   - Template library access

3. **Assessment Module**
   - Life stage-specific questionnaires
   - Context-aware question presentation
   - Non-sequential workflow navigation
   - Offline assessment capability with auto-sync
   - Likert scale domain rating
   - Attribution tracking and override management
   - Digital signature capture

4. **Indicative Range Module**
   - Automated calculation engine
   - Service package recommendations
   - Override with rationale capture
   - Multi-funder allocation splitting
   - Approval workflow integration
   - Printable documentation

5. **MyDSS Funding Plan Module**
   - Structured plan creation with free text
   - Purpose-support-cost table format
   - Provider collaboration and sharing
   - Draft and final version management
   - Downloadable plan documents

6. **Review & Reassessment**
   - Historical assessment storage
   - Reassessment workflow
   - Outcome documentation
   - Impact tracking across domains
   - Version comparison

7. **Reporting & Analytics**
   - Standard reports across NASC/EGL
   - Custom report generation
   - BI tool data exposure
   - Self-service dashboards
   - Timeline and trend metrics
   - Integration with DSS Snowflake data warehouse

8. **System Administration**
   - Weighting configuration dashboard
   - Business rule management
   - Workflow definition
   - User and organization management
   - Life stage configuration
   - Audit log access

### 2.4 Key Data Objects

| Data Object | Description | Lifecycle States |
|---|---|---|
| **Assessment** | Client evaluation document with life stage-specific questions | Draft → Completed → Historical |
| **Indicative Range** | Calculated funding range with potential overrides | Calculated → Under Review → Approved |
| **Funding Plan** | Purpose-driven support plan with cost allocations | Draft → Shared → Approved |
| **Client Record** | Person receiving disability support services | Active → Transferred → Archived |
| **Life Stage** | Age/circumstance-based assessment template | Active → Deprecated |
| **Plan Template** | Standardized assessment or planning format | Active → Archived |
| **Attribution** | Scoring factors influencing indicative range | System-generated → Reviewed → Override |

### 2.5 External System Integrations

| System | Purpose | Integration Type |
|---|---|---|
| **DSS Snowflake** | Data warehouse for analytics and reporting | Data export/integration |
| **Socrates** | Reassessment trigger management (Release 1) | Event-driven |
| **BI Tools** | Self-service analytics and visualization | Data exposure API |
| **NHI Registry** | National Health Index for client identification | Lookup/validation |

### 2.6 Technology Standards

- **Accessibility:** WCAG 2.1 AA compliance
- **Security:** MSD PII protection standards
- **Data Encryption:** In transit and at rest
- **Responsive Design:** Desktop, tablet, mobile support
- **Audit Logging:** Comprehensive activity tracking
- **Version Control:** Assessment and calculation model versioning

---

## 3. Functional Requirements (FR)

### 3.1 Entry / Access (FR1.x)

**FR1.1** - Secure Role-Based Access
- The system provides secure, role-based access with individual user permissions based on defined tiers
- **MosCoW:** Must | **Release:** 1
- **Note:** Refer to Access Tiers section

**FR1.2** - Single Sign-On
- The system supports single sign-on
- **MosCoW:** Must | **Release:** 3

**FR1.3** - Multi-Factor Authentication
- The system has multi-factor authentication
- **MosCoW:** Must | **Release:** 1

**FR1.4a** - Organization Data Isolation
- The system allows NASCs and EGL sites to only view records for people they support
- **MosCoW:** Must | **Release:** 1

**FR1.4b** - Cross-Organization Client Lookup
- The system allows NASC/EGL to check if a client is with another NASC/EGL revealing solely NHI and linked agency
- **MosCoW:** Must | **Release:** 1

**FR1.5** - Access Rights Transfer
- The system supports transfer of access rights where required
- **MosCoW:** Must | **Release:** 1
- **Note:** Or read-only access or shared access, depending on what's required

**FR1.6** - User Access Management
- The system allows system administrators to modify or revoke user access
- **MosCoW:** Must | **Release:** 1
- **Note:** Staff who leave must have rights removed

### 3.2 Overview / Homepage (FR2.x)

**FR2.1** - Personalized Homepage
- The system presents an uncluttered homepage showing actions required (e.g., indicative range calculation)
- **MosCoW:** Must | **Release:** 1

**FR2.2** - Search and Filter
- The system allows users to search, sort, and filter for client assessment and indicative ranges
- **MosCoW:** Must | **Release:** 1

**FR2.3** - Key Metrics Display
- The system displays key metrics such as number of assessments/Indicative Ranges in draft/completed
- **MosCoW:** Must | **Release:** 1
- **Note:** Important for BPMF measures - Timeframes Reporting

**FR2.4** - Historical Data Access
- The system allows users to access historical data and view funding trends over time
- **MosCoW:** Should | **Release:** 2
- **Note:** Business decision about dashboard vs. reporting screen placement

**FR2.5** - Reassessment Indicators
- The system provides indicators for reassessments and upcoming tasks
- **MosCoW:** Must | **Release:** 3
- **Note:** Reassessments will be triggered in Socrates on day 1

**FR2.6** - Template Library
- The system can store and allow a user to download multiple templates for planning/assessments
- **MosCoW:** Must | **Release:** 1

### 3.3 Enquiry / Assessment (FR3.x)

**FR3.1** - Create Assessment
- The system allows a user to create a new assessment
- **MosCoW:** Must | **Release:** 1

**FR3.2** - Update Assessment
- The system allows a user to update an assessment
- **MosCoW:** Must | **Release:** 1
- **Note:** Business rules required

**FR3.3** - Delete Draft Assessment
- The system allows a user to delete a draft assessment
- **MosCoW:** Must | **Release:** 1
- **Note:** Business rules required

**FR3.4** - Save Draft Assessment
- The system allows a user to save an assessment as a draft
- **MosCoW:** Must | **Release:** 1

**FR3.5** - Multiple Plan Templates
- The system supports multiple plan templates
- **MosCoW:** Must | **Release:** 1
- **Note:** Release 1 starts with a few templates; increases through releases

**FR3.6** - Mandatory Fields
- The system requires mandatory fields be filled out to complete an assessment
- **MosCoW:** Must | **Release:** 1
- **Note:** Minimal; includes plan type, lifestage, client details - Business rules required

**FR3.7** - Template Parsing
- The system can parse information from an uploaded template to pre-populate fields
- **MosCoW:** Could | **Release:** 3

**FR3.8** - Life Stage-Based Questions
- The system can present an enquiry screen and questions based on the selected lifestage
- **MosCoW:** Must | **Release:** 1

**FR3.9** - Contextual Question Presentation
- The system allows multiple instructed text boxes with top questions presented based on lifestage or plan type
- **MosCoW:** Must | **Release:** 1
- **Note:** Questions and number of boxes presented contextually

**FR3.10** - Structured Response Options
- The system allows a structured response to questions/statements (e.g., dropdown list of 1-5)
- **MosCoW:** Must | **Release:** 1
- **Note:** Structured statements presented contextually based on lifestage

**FR3.11** - Impact Documentation
- The system allows a user to document the impact of support using a Likert scale against each domain
- **MosCoW:** Must | **Release:** 1

**FR3.12** - Non-Sequential Workflow
- The system supports non-sequential workflows, allowing users to start and move between sections
- **MosCoW:** Must | **Release:** 1

**FR3.13** - Guidance and Tips
- The system provides guidance and tips throughout sections to support consistent use
- **MosCoW:** Must | **Release:** 1
- **Note:** Initial guidance included, improves over time (e.g., help button for OBIR statements)

**FR3.14** - Raw Scores and Attribution
- The system presents the raw scores and attribution questions to support any overrides of the final scores
- **MosCoW:** Must | **Release:** 1
- **Note:** Relates to the attribution tab in the existing excel tool

**FR3.15** - Override Rationale
- The final overrode scores can have comments assigned to them (rationale)
- **MosCoW:** Must | **Release:** 1
- **Note:** Relates to the attribution tab in the existing excel tool

**FR3.16** - Digital Signature
- The system allows plans to be signed by the disabled person for agreement
- **MosCoW:** Must | **Release:** 1
- **Note:** TBC how this is done

**FR3.17** - Workflow Integration
- The system allows completed assessments to be sent directly to allocators via their defined workflow
- **MosCoW:** Must | **Release:** 1
- **Note:** E.g., assessment made visible to coordinator/budget advisor in dashboard

**FR3.18** - Allocator Notes
- The system allows notes to be added for allocators
- **MosCoW:** Must | **Release:** 1

**FR3.19** - Offline Assessment
- The system allows assessments to be conducted and saved offline, with automatic sync when reconnected
- **MosCoW:** Could | **Release:** 2
- **Note:** Useful for places with no WIFI

### 3.4 Indicative Range (FR4.x)

**FR4.1** - Allocation Queue
- The system allows allocators to view a list of clients requiring Indicative Ranges
- **MosCoW:** Must | **Release:** 1

**FR4.2** - Request Additional Information
- The system allows a user to request more information from the assessor who submitted the request and add a comment
- **MosCoW:** Must | **Release:** 1

**FR4.3** - Attribution Review
- The system provides a list of attributions for an allocator to review / override
- **MosCoW:** Must | **Release:** 1
- **Note:** This may increase overtime

**FR4.4** - Tool Reliability Capture
- The system allows a user to capture tool reliability questions
- **MosCoW:** Must | **Release:** 1

**FR4.5** - Calculate Indicative Range
- The system calculates and displays an indicative range
- **MosCoW:** Must | **Release:** 1
- **Note:** Potential for this to be managed in excel first release

**FR4.6** - Service Package Recommendations
- The system recommends service packages based on the indicative range and user information
- **MosCoW:** Must | **Release:** 1
- **Note:** Potential for this to be managed in excel first release

**FR4.7** - Override with Reason
- The system allows indicative ranges to be overridden and captures reasons for overrides
- **MosCoW:** Must | **Release:** 1

**FR4.8** - Multi-Funder Allocation
- The system allows a user to document the split the Indicative Range by funders
- **MosCoW:** Must | **Release:** 1

**FR4.9** - Override Reason Capture
- The system allows reasons to be captured for why the indicative range was overriden
- **MosCoW:** Must | **Release:** 1

**FR4.10** - Printable Documentation
- The system produces a printable document based on captured information that can be downloaded
- **MosCoW:** Must | **Release:** 1
- **Note:** To show the disabled person and get confirmation the assessment captures their circumstances

### 3.5 MyDSS Funding Plan (FR5.x)

**FR5.1** - Plan Structure
- The funding plan can include structured information and free text
- **MosCoW:** Must | **Release:** 1
- **Note:** Table format focused around purpose, support, and estimated cost

**FR5.2** - Create Funding Plan
- The system allows a user to create a funding plan
- **MosCoW:** Must | **Release:** 1

**FR5.3** - Update Funding Plan
- The system allows a user to update a funding plan
- **MosCoW:** Must | **Release:** 1

**FR5.4** - Save as Draft
- The system allows a user to save a funding plan as draft
- **MosCoW:** Must | **Release:** 1

**FR5.5** - Save Funding Plan
- The system allows a user to save a funding plan
- **MosCoW:** Must | **Release:** 1

**FR5.6** - Download Plan
- The system allows a plan to be downloaded
- **MosCoW:** Must | **Release:** 1

**FR5.7** - Share with Provider
- The system allows a user to share a MyDSS Funding Plan with a Provider
- **MosCoW:** Must | **Release:** 1

**FR5.8** - Provider Collaboration
- The system allows a Provider to update sections of a disabled persons MyDSS Funding Plan
- **MosCoW:** Must | **Release:** 2

### 3.6 Review / Reassessment (FR6.x)

**FR6.1** - Review Triggers
- The system can trigger reviews based on defined dates by the assessor
- **MosCoW:** Should | **Release:** 3
- **Note:** Done using Socrates in release 1

**FR6.2** - Historical Storage
- The system can store previous assessments and indicative ranges for review/reassessment
- **MosCoW:** Must | **Release:** 1

**FR6.3** - Reassessment Workflow
- The system allows a reassessment (updating and documenting) on an existing assessment
- **MosCoW:** Should | **Release:** 1

### 3.7 Reporting (FR7.x)

**FR7.1** - Data Storage for Analytics
- The system stores assessment and indicative range data for use in reporting and analytics
- **MosCoW:** Must | **Release:** 1

**FR7.2** - Consistent Reporting
- The system generates consistent reporting across NASCs and EGLs
- **MosCoW:** Must | **Release:** 1

**FR7.3** - Tailored Reports
- The system allows filtering and settings to generate tailored reports
- **MosCoW:** Should | **Release:** 2

**FR7.4** - BI Tool Integration
- The system allows exposure of stored data to BI tools
- **MosCoW:** Should | **Release:** 2

**FR7.5** - Self-Service Dashboards
- The system supports self-service access to reports and dashboards by NASCs / EGL site
- **MosCoW:** Should | **Release:** 2

**FR7.6** - Trend Metrics
- The system generates metrics on indicative range trends, overrides, reassessments, and changes during Indicative Range periods
- **MosCoW:** Should | **Release:** 2

**FR7.7** - Timeline Tracking
- The system records timelines from assessment created to Indicative Range
- **MosCoW:** Must | **Release:** 1

### 3.8 System Functions (FR8.x)

**FR8.1** - Predefined Workflows
- The system allows predefined workflows (e.g., manager approval, handover of assessment to indicative range confirmation)
- **MosCoW:** Must | **Release:** 1
- **Note:** Refer to process maps

**FR8.2** - Cross-Organization Transfer
- The system enables transfer of client assessment and indicative range history between NASCs or EGL
- **MosCoW:** Must | **Release:** 1
- **Note:** For Tier 6 users

**FR8.3** - Conflict Flagging
- The system can flag a response for a user's review (e.g., conflicting information)
- **MosCoW:** Should | **Release:** 2
- **Note:** Business rules required

**FR8.4** - Configurable Weightings
- Assessment variable weightings are configurable through an administrative dashboard
- **MosCoW:** Must | **Release:** 1

**FR8.5** - Weighting Change Protection
- When assessment variables are changed, historically calculated indicative ranges remain the same until updated through reassessment/review
- **MosCoW:** Must | **Release:** 1
- **Note:** Business rules required

**FR8.6** - Business Rules Engine
- The system applies defined business rules across sections
- **MosCoW:** Must | **Release:** 1
- **Note:** Refer to Business Rules section

**FR8.7** - Dictation Support
- The system supports dictation (capturing audio and documenting words)
- **MosCoW:** Could | **Release:** 3

**FR8.8** - Mobile/Tablet Support
- The system supports mobile/tablet usage
- **MosCoW:** Must | **Release:** 1

**FR8.9** - Pre-Population
- The system can display previously completed information when required
- **MosCoW:** Must | **Release:** 1
- **Note:** E.g., for Funding Plan pulling across indicative range
- **Original ID:** FR8.8 (duplicate in source)

**FR8.11** - Autosave
- The system autosaves data to prevent loss of information due to timeouts
- **MosCoW:** Should | **Release:** 1

**FR8.12** - Access Audit
- The system audits and records user access activity, including viewing of client records
- **MosCoW:** Must | **Release:** 1

**FR8.14** - Approval Timestamps
- The system records the users that completed assessment, indicative range, and approval (timestamped)
- **MosCoW:** Must | **Release:** 1

**FR8.15** - Life Stage Configurability
- The system allows new life stages to be added with no significant development required
- **MosCoW:** Should | **Release:** 1
- **Note:** Relates to flexibility in the system setup

---

## 4. Non-Functional Requirements (NFR)

### 4.1 Performance

**NFR-PERF-01: System Availability**
- The system must maintain high availability during operational hours to ensure assessors can complete assessments without interruptions
- **Category:** Availability
- **Priority:** Critical

**NFR-PERF-02: Response Time**
- The system must respond promptly to user actions, even when processing calculations or displaying dashboards
- **Category:** Performance
- **Priority:** High

**NFR-PERF-03: Autosave Performance**
- The system autosaves data without impacting user experience or causing noticeable delays
- **Category:** Performance
- **Priority:** Medium
- **Related FR:** FR8.11

### 4.2 Security

**NFR-SEC-01: Data Encryption**
- All client and assessment data must be protected in line with MSD's standards for Personally Identifiable Information (PII)
- **Category:** Data Security
- **Priority:** Critical

**NFR-SEC-02: Role-Based Access Control**
- Access to the system must be role-based, ensuring users can only access information relevant to their role
- **Category:** Identity and Access Management
- **Priority:** Critical
- **Related FR:** FR1.1

**NFR-SEC-03: Authentication**
- The system must support multi-factor authentication and eventual single sign-on integration
- **Category:** Identity and Access Management
- **Priority:** Critical
- **Related FR:** FR1.3, FR1.2

**NFR-SEC-04: Access Audit Logging**
- All user access activity must be logged including viewing of client records
- **Category:** Security Audit
- **Priority:** Critical
- **Related FR:** FR8.12

### 4.3 Accessibility & Usability

**NFR-ACC-01: WCAG Compliance**
- The tool must comply with WCAG 2.1 AA to ensure it is usable by people with disabilities
- **Category:** Accessibility
- **Priority:** Critical

**NFR-USE-01: User Guidance**
- The system must provide clear guidance and prompts to support users during assessment completion
- **Category:** Usability
- **Priority:** High

**NFR-USE-02: Responsive Design**
- The system must dynamically adjust its layout, navigation, and content presentation to fit different screen sizes (desktop, tablet, mobile) without loss of readability, usability, or visual quality
- **Category:** Responsiveness
- **Priority:** High

### 4.4 Reliability & Maintainability

**NFR-REL-01: Audit and Version Control**
- The system must maintain versioning of assessments and calculation models, including full audit trails
- **Category:** Audit & Version Control
- **Priority:** Critical

**NFR-REL-02: Data Integrity**
- The system must ensure that all data captured is accurate, consistent, and validated
- **Category:** Data Integrity
- **Priority:** Critical

**NFR-REL-03: Offline Resilience**
- The system must support offline assessment capability with reliable synchronization upon reconnection
- **Category:** Reliability
- **Priority:** Medium
- **Related FR:** FR3.19

**NFR-MAIN-01: Configurability**
- The system must be configurable to accommodate changes in assessment domains, rating scales, sliding scale influence, and weightings
- **Category:** Maintainability
- **Priority:** High

**NFR-MAIN-02: Life Stage Extensibility**
- New life stages can be added without significant development effort
- **Category:** Maintainability
- **Priority:** Medium
- **Related FR:** FR8.15

### 4.5 Integration & Interoperability

**NFR-INT-01: Data Warehouse Integration**
- The system must support reporting, exporting, and integration with the DSS Data Warehouse 'DSS Snowflake'
- **Category:** Integration
- **Priority:** High

**NFR-INT-02: BI Tool Compatibility**
- The system must expose data in formats compatible with business intelligence tools
- **Category:** Integration
- **Priority:** Medium
- **Related FR:** FR7.4

**NFR-INT-03: External System Integration**
- The system must integrate with Socrates for reassessment triggers and NHI for client identification
- **Category:** Integration
- **Priority:** High

### 4.6 Monitoring & Logging

**NFR-LOG-01: Operational Logging**
- The system must capture operational logs for monitoring, troubleshooting, and auditing purposes
- **Category:** Logging and Monitoring
- **Priority:** High

**NFR-LOG-02: Timeline Tracking**
- The system must track and log key milestones from assessment creation through to indicative range approval
- **Category:** Logging
- **Priority:** Medium
- **Related FR:** FR7.7

---

## 5. Business Rules

### 5.1 Indicative Range Business Rules

**BR-IR-01: High Indicative Ranges**
- **IF:** An indicative range exceeds $105,000
- **THEN:** Flag it for review for manager approval
- **Rationale:** Expensive indicative ranges require peer review
- **Category:** Indicative Range
- **Triggered By:** Calculation completion
- **Approver:** Manager (Tier 4)

**BR-IR-02: Other Agency Funding**
- **IF:** Other agency funding is included
- **THEN:** Flag it for review for manager approval
- **Rationale:** Multi-funder allocations require coordination oversight
- **Category:** Indicative Range
- **Triggered By:** Funder split documentation
- **Approver:** Manager (Tier 4)

**BR-IR-03: Manual Override**
- **IF:** A range has been manually overrode
- **THEN:** Flag it for review for manager approval
- **Rationale:** Overrides require supervisory review to ensure appropriateness
- **Category:** Indicative Range
- **Triggered By:** Override entry
- **Approver:** Manager (Tier 4)

**BR-IR-04: Tier X Selection**
- **IF:** Any Tier X field has been selected
- **THEN:** Flag it for review for manager approval
- **Rationale:** Special circumstances require additional scrutiny
- **Category:** Indicative Range
- **Triggered By:** Tier X field selection
- **Approver:** Manager (Tier 4)

**BR-IR-05: Calculation Model Changes**
- **IF:** Weightings in the model are changed
- **THEN:** Keep the previously calculated indicative range
- **Rationale:** Ensures consistency and prevents retroactive changes affecting historical decisions
- **Category:** Indicative Range
- **Triggered By:** Weighting adjustment
- **Affected:** Historical records remain unchanged
- **Related FR:** FR8.5

### 5.2 Assessment Business Rules

**BR-ASMT-01: Assessment Updates**
- **IF:** An assessment has been updated after indicative range calculation
- **THEN:** Flag it for review for manager approval upon the second indicative range
- **Rationale:** To reduce gaming the initial assessment to raise the indicative range
- **Category:** Assessment
- **Triggered By:** Assessment modification post-calculation
- **Approver:** Manager (Tier 4)

**BR-ASMT-02: Draft Assessment Deletion**
- **IF:** An assessment is still in-draft
- **THEN:** It can be deleted
- **Rationale:** Incomplete assessments may be removed without audit retention
- **Category:** Assessment
- **Triggered By:** User deletion request
- **Permission:** Assessment creator or Manager

**BR-ASMT-03: Completed Assessment Deletion**
- **IF:** An assessment has been completed
- **THEN:** It is hidden but the data remains
- **Rationale:** Maintain audit trail and historical record for governance
- **Category:** Assessment
- **Triggered By:** User deletion request
- **Result:** Soft delete with data retention

### 5.3 Business Rule Enforcement

All business rules are enforced automatically by the system (FR8.6). When a business rule is triggered:

1. The system flags the item in the relevant user's dashboard (typically Manager - Tier 4)
2. An audit log entry is created documenting the rule trigger
3. The workflow is paused pending approval or review
4. The user who triggered the rule is notified of the pending review
5. Upon manager review, the decision and rationale are recorded

---

## 6. Access Tiers

### 6.1 Access Tier Overview

The system implements a seven-tier access control model ensuring appropriate data visibility and functional access based on user role and organizational affiliation.

### 6.2 Access Tier Definitions

| Tier | Role | Access | Homepage | Enquiry | Indicative Range | Funding Plan | Reporting | System Admin |
|------|------|--------|----------|---------|------------------|--------------|-----------|--------------|
| **1A** | Contractor | Yes | Restricted | Create Only | No | No | No | No |
| **1B** | Host/Provider | Yes | Restricted | No | No | Restricted Update | Yes | No |
| **2A** | Assessor/Connector | Yes | Full | Full | No | Full | NASC/EGL Only | No |
| **2B** | Coordinator/Budget Advisor | Yes | Full | View Only | Full | Full | NASC/EGL Only | No |
| **3** | General | Yes | Full | Full | Full | Full | NASC/EGL Only | No |
| **4** | Manager | Yes | Full | Full | Full | Full | NASC/EGL Only | No |
| **5** | DSS Staff | Yes | Full | View Only | View Only | View Only | All NASC/EGL | No |
| **6** | DSS System Administrator | Yes | Full | Full | Full | Full | All | Yes |

### 6.3 Detailed Tier Descriptions

**Tier 1A: Contractor**
- **Purpose:** External assessors contracted for specific clients
- **Data Scope:** Only assessments created by this user
- **Key Limitations:** Cannot view other users' work; cannot access indicative ranges or funding plans
- **Workflow:** Completed assessments automatically flow to the relevant NASC/EGL's assessors
- **Typical Users:** Independent contractors, temporary assessors

**Tier 1B: Host/Provider**
- **Purpose:** Service providers collaborating on funding plans
- **Data Scope:** Only funding plans shared with them
- **Key Capabilities:** Update designated sections of funding plans
- **Key Limitations:** Cannot create assessments or view indicative ranges
- **Typical Users:** Disability service providers, support coordinators from provider organizations

**Tier 2A: Assessor / Connector**
- **Purpose:** Front-line assessment and planning staff
- **Data Scope:** All assessments within their NASC/EGL organization
- **Key Capabilities:** Create/update assessments, create funding plans, view dashboards
- **Key Limitations:** Cannot calculate or approve indicative ranges
- **Typical Users:** NASC assessors, EGL connectors, care coordinators

**Tier 2B: Coordinator / Budget Advisor**
- **Purpose:** Allocation and funding specialists
- **Data Scope:** All assessments and indicative ranges within their NASC/EGL
- **Key Capabilities:** Calculate indicative ranges, review attributions, create funding plans
- **Key Limitations:** View-only access to assessments (cannot modify); organization-specific data access
- **Typical Users:** Budget advisors, allocation coordinators, funding specialists

**Tier 3: General**
- **Purpose:** All-purpose NASC/EGL staff handling full workflow
- **Data Scope:** All data within their NASC/EGL organization
- **Key Capabilities:** Complete assessment-to-allocation workflow, all standard functions
- **Key Limitations:** Organization-specific data access; no system administration
- **Typical Users:** Generalist NASC workers, small EGL site staff

**Tier 4: Manager**
- **Purpose:** Supervisory oversight and approval authority
- **Data Scope:** All data within their NASC/EGL organization
- **Key Capabilities:** All Tier 3 capabilities plus approval workflows
- **Special Function:** Receives flagged items for review/approval per business rules
- **Approval Authority:** High indicative ranges, overrides, multi-funder allocations, Tier X cases
- **Typical Users:** NASC managers, EGL site coordinators, team leaders

**Tier 5: DSS Staff**
- **Purpose:** Ministry oversight and cross-organizational visibility
- **Data Scope:** View-only access across all NASC/EGL organizations
- **Key Capabilities:** Advanced reporting across all organizations, metrics and trends
- **Key Limitations:** View-only (cannot modify any data); no system administration
- **Typical Users:** Ministry of Social Development staff, policy analysts, auditors

**Tier 6: DSS System Administrator**
- **Purpose:** Technical system management and configuration
- **Data Scope:** Full system access
- **Key Capabilities:** 
  - Configure assessment variable weightings
  - Manage user accounts and NASC/EGL relationships
  - Create/manage access for Tiers 1-4
  - Transfer client records between organizations
  - Generate all reports
  - Access backend configuration
- **Special Functions:** Can modify calculation models, business rules, and system workflows
- **Typical Users:** DSS technical administrators, system support staff

### 6.4 Access Control Rules

1. **Organization Isolation:** Tiers 1A-4 can only access data for their assigned NASC/EGL organization
2. **Data Visibility:** Users can only view client records within their access scope
3. **Workflow Participation:** Users can only participate in workflow steps appropriate to their tier
4. **Cross-Organization Lookup:** All tiers can check if a client exists with another NASC/EGL (FR1.4b), revealing only NHI and linked agency
5. **Access Auditing:** All access to client records is logged regardless of tier (FR8.12)
6. **Transfer Authority:** Only Tier 6 can transfer client records between NASC/EGL organizations (FR8.2)

---

## 7. Process Flows

### 7.1 Assessment Creation Flow

```
[Assessor/Contractor] → Create New Assessment → Select Life Stage → System Presents Contextual Questions
→ Complete Assessment Sections (non-sequential allowed) → Document Impact (Likert scales)
→ Review Raw Scores → Apply Overrides (with rationale) → Add Notes for Allocator
→ Digital Signature → Submit Assessment → [Workflow: To Coordinator/Budget Advisor]
```

**Key Features:**
- Life stage selection drives question presentation (FR3.8, FR3.9)
- Non-sequential workflow navigation (FR3.12)
- Built-in guidance and tips (FR3.13)
- Attribution tracking and override capability (FR3.14, FR3.15)
- Offline capability with auto-sync (FR3.19)

**Business Rules Applied:**
- Mandatory field validation (FR3.6)
- Draft can be saved at any point (FR3.4)
- Draft can be deleted (BR-ASMT-02)
- Completed assessment triggers workflow to allocator (FR3.17)

### 7.2 Indicative Range Calculation Flow

```
[Coordinator/Budget Advisor] → View Allocation Queue (FR4.1) → Select Assessment
→ Review Attributions (FR4.3) → Capture Tool Reliability (FR4.4)
→ System Calculates Indicative Range (FR4.5) → Review Service Package Recommendations (FR4.6)
→ [Optional: Override Range with Reason] (FR4.7, FR4.9) → Document Funder Split (FR4.8)
→ Submit for Approval → [Business Rules Check] → [If Flagged: Manager Review] → Approve
→ Generate Printable Document (FR4.10)
```

**Business Rule Triggers:**
- BR-IR-01: Range > $105,000 → Manager approval required
- BR-IR-02: Multi-funder allocation → Manager approval required
- BR-IR-03: Manual override → Manager approval required
- BR-IR-04: Tier X selection → Manager approval required

**Approval Workflow:**
- Flagged items appear in Manager's dashboard
- Manager reviews rationale and supporting documentation
- Manager approves or requests additional information (FR4.2)
- Decision and rationale recorded with timestamp (FR8.14)

### 7.3 Funding Plan Creation and Collaboration Flow

```
[Assessor/Coordinator] → Create Funding Plan (FR5.2) → Pull Data from Indicative Range (FR8.9)
→ Structure Plan (Purpose/Support/Cost) (FR5.1) → Add Free Text Sections
→ Save as Draft (FR5.4) → Share with Provider (FR5.7)
→ [Provider (Tier 1B)] → Update Designated Sections (FR5.8)
→ [Assessor] → Review Provider Updates → Finalize Plan (FR5.5)
→ Digital Signature → Download Plan (FR5.6) → Distribute to Disabled Person
```

**Key Features:**
- Table-based structure with free text capability (FR5.1)
- Pre-population from approved indicative range (FR8.9)
- Provider collaboration in Release 2 (FR5.8)
- Version management (draft vs. final)

### 7.4 Reassessment and Review Flow

```
[Socrates Trigger] → Reassessment Due Flag (FR2.5, FR6.1)
→ [Assessor] → Access Historical Assessment (FR6.2) → Initiate Reassessment (FR6.3)
→ Review Previous Assessment and Outcomes → Document Current Circumstances
→ Document Outcomes Using Likert Scale (FR5.3 from Process_Overview)
→ Complete Reassessment → Submit → [Follows Standard Assessment Flow]
```

**Key Features:**
- Historical assessment comparison
- Outcome tracking across domains
- Review impact of previous funding allocation (FR5.4 from Process_Overview)
- Previous indicative range retained unless explicitly recalculated (BR-IR-05)

### 7.5 System Administration Workflow

```
[System Admin - Tier 6] → Access Admin Dashboard
→ [Option A: User Management] → Create/Modify/Revoke User Access (FR1.6)
                              → Assign NASC/EGL Organization
                              → Set Access Tier
                              
→ [Option B: Configuration] → Adjust Weighting Variables (FR8.4)
                           → Define Business Rules (FR8.6)
                           → Add New Life Stages (FR8.15)
                           → Configure Workflows (FR8.1)
                           
→ [Option C: Data Management] → Transfer Client Records Between Organizations (FR8.2)
                              → Generate System-Wide Reports
                              → Access Audit Logs
```

**Impact Management:**
- Weighting changes do not affect historical indicative ranges (BR-IR-05, FR8.5)
- All configuration changes are logged
- Life stage additions do not require development effort (NFR-MAIN-02)

### 7.6 Reporting and Analytics Flow

```
[User] → Access Reporting Module
→ [Tier-Appropriate Dashboard] → View Key Metrics (FR2.3)
                               → Search/Filter Client Records (FR2.2)
                               → View Caseload/Task List (FR2.1)
                               
→ [Generate Reports] → Select Report Type → Apply Filters (FR7.3)
                    → [Export to BI Tool] (FR7.4) OR [Download Report]
                    
→ [Advanced Analytics - Tier 5/6] → Trend Analysis (FR7.6)
                                  → Timeline Metrics (FR7.7)
                                  → Cross-NASC/EGL Comparison
                                  → Integration with DSS Snowflake
```

**Reporting Capabilities by Tier:**
- Tier 1A/1B: Limited to own work
- Tier 2A/2B/3/4: NASC/EGL-specific reports
- Tier 5: View-only across all organizations
- Tier 6: Full reporting and configuration access

---

## 8. Combined Master Requirement List

### 8.1 Functional Requirements Index

#### Entry / Access
- FR-001 (FR1.1): Secure role-based access with tier-based permissions
- FR-002 (FR1.2): Single sign-on support
- FR-003 (FR1.3): Multi-factor authentication
- FR-004 (FR1.4a): Organization data isolation for NASC/EGL
- FR-005 (FR1.4b): Cross-organization client lookup (NHI + agency only)
- FR-006 (FR1.5): Access rights transfer capability
- FR-007 (FR1.6): User access management by administrators

#### Homepage / Dashboard
- FR-008 (FR2.1): Personalized homepage with action items
- FR-009 (FR2.2): Search, sort, and filter capabilities
- FR-010 (FR2.3): Key metrics display (drafts, completed, timelines)
- FR-011 (FR2.4): Historical data and funding trend access
- FR-012 (FR2.5): Reassessment and task indicators
- FR-013 (FR2.6): Template library storage and download

#### Assessment
- FR-014 (FR3.1): Create new assessment
- FR-015 (FR3.2): Update existing assessment
- FR-016 (FR3.3): Delete draft assessment
- FR-017 (FR3.4): Save assessment as draft
- FR-018 (FR3.5): Multiple plan template support
- FR-019 (FR3.6): Mandatory field validation
- FR-020 (FR3.7): Template parsing for pre-population
- FR-021 (FR3.8): Life stage-based question presentation
- FR-022 (FR3.9): Contextual question display
- FR-023 (FR3.10): Structured response options (e.g., 1-5 scale)
- FR-024 (FR3.11): Impact documentation using Likert scales
- FR-025 (FR3.12): Non-sequential workflow navigation
- FR-026 (FR3.13): Guidance and tips throughout sections
- FR-027 (FR3.14): Raw scores and attribution display
- FR-028 (FR3.15): Override rationale capture
- FR-029 (FR3.16): Digital signature capability
- FR-030 (FR3.17): Workflow integration to allocators
- FR-031 (FR3.18): Notes for allocators
- FR-032 (FR3.19): Offline assessment with auto-sync

#### Indicative Range
- FR-033 (FR4.1): Allocation queue for coordinators
- FR-034 (FR4.2): Request additional information from assessor
- FR-035 (FR4.3): Attribution review and override
- FR-036 (FR4.4): Tool reliability question capture
- FR-037 (FR4.5): Indicative range calculation
- FR-038 (FR4.6): Service package recommendations
- FR-039 (FR4.7): Range override with reason capture
- FR-040 (FR4.8): Multi-funder allocation documentation
- FR-041 (FR4.9): Override reason capture (duplicate with FR4.7)
- FR-042 (FR4.10): Printable documentation generation

#### Funding Plan
- FR-043 (FR5.1): Structured plan with free text capability
- FR-044 (FR5.2): Create funding plan
- FR-045 (FR5.3): Update funding plan
- FR-046 (FR5.4): Save funding plan as draft
- FR-047 (FR5.5): Save funding plan (finalize)
- FR-048 (FR5.6): Download plan document
- FR-049 (FR5.7): Share plan with provider
- FR-050 (FR5.8): Provider collaborative editing

#### Review / Reassessment
- FR-051 (FR6.1): Automated review triggers
- FR-052 (FR6.2): Historical assessment storage
- FR-053 (FR6.3): Reassessment workflow

#### Reporting
- FR-054 (FR7.1): Data storage for analytics
- FR-055 (FR7.2): Consistent reporting across organizations
- FR-056 (FR7.3): Tailored report generation with filters
- FR-057 (FR7.4): BI tool data exposure
- FR-058 (FR7.5): Self-service dashboards
- FR-059 (FR7.6): Trend and override metrics
- FR-060 (FR7.7): Timeline tracking (assessment to indicative range)

#### System Functions
- FR-061 (FR8.1): Predefined workflow engine
- FR-062 (FR8.2): Cross-organization client transfer
- FR-063 (FR8.3): Conflict flagging
- FR-064 (FR8.4): Configurable weighting dashboard
- FR-065 (FR8.5): Historical range protection from weighting changes
- FR-066 (FR8.6): Business rules engine
- FR-067 (FR8.7): Dictation support
- FR-068 (FR8.8): Mobile/tablet support
- FR-069 (FR8.9): Pre-population from previous data
- FR-070 (FR8.11): Autosave functionality
- FR-071 (FR8.12): Access activity audit logging
- FR-072 (FR8.14): Approval timestamp recording
- FR-073 (FR8.15): Life stage configurability

### 8.2 Non-Functional Requirements Index

#### Performance
- NFR-001 (NFR-PERF-01): High availability during operational hours
- NFR-002 (NFR-PERF-02): Prompt response times
- NFR-003 (NFR-PERF-03): Autosave without performance impact

#### Security
- NFR-004 (NFR-SEC-01): PII data encryption per MSD standards
- NFR-005 (NFR-SEC-02): Role-based access control enforcement
- NFR-006 (NFR-SEC-03): Multi-factor authentication and SSO
- NFR-007 (NFR-SEC-04): Comprehensive access audit logging

#### Accessibility & Usability
- NFR-008 (NFR-ACC-01): WCAG 2.1 AA compliance
- NFR-009 (NFR-USE-01): User guidance and prompts
- NFR-010 (NFR-USE-02): Responsive design (desktop/tablet/mobile)

#### Reliability & Maintainability
- NFR-011 (NFR-REL-01): Assessment and model versioning with audit trails
- NFR-012 (NFR-REL-02): Data integrity and validation
- NFR-013 (NFR-REL-03): Offline resilience with sync
- NFR-014 (NFR-MAIN-01): System configurability for domains/scales/weightings
- NFR-015 (NFR-MAIN-02): Life stage extensibility without development

#### Integration & Interoperability
- NFR-016 (NFR-INT-01): DSS Snowflake data warehouse integration
- NFR-017 (NFR-INT-02): BI tool compatibility
- NFR-018 (NFR-INT-03): Socrates and NHI integration

#### Monitoring & Logging
- NFR-019 (NFR-LOG-01): Operational logging for monitoring and troubleshooting
- NFR-020 (NFR-LOG-02): Milestone and timeline tracking

### 8.3 Business Rules Index

#### Indicative Range Rules
- BR-001 (BR-IR-01): High indicative ranges (>$105K) require manager approval
- BR-002 (BR-IR-02): Other agency funding requires manager approval
- BR-003 (BR-IR-03): Manual overrides require manager approval
- BR-004 (BR-IR-04): Tier X selections require manager approval
- BR-005 (BR-IR-05): Weighting changes do not affect historical ranges

#### Assessment Rules
- BR-006 (BR-ASMT-01): Post-calculation assessment updates flagged on second indicative range
- BR-007 (BR-ASMT-02): Draft assessments can be deleted
- BR-008 (BR-ASMT-03): Completed assessments hidden but data retained

### 8.4 Access Tier Index

- AT-001 (Tier 1A): Contractor - Restricted assessment creation
- AT-002 (Tier 1B): Host/Provider - Funding plan update only
- AT-003 (Tier 2A): Assessor/Connector - Full assessment, no indicative range
- AT-004 (Tier 2B): Coordinator/Budget Advisor - Indicative range calculation
- AT-005 (Tier 3): General - Full NASC/EGL workflow
- AT-006 (Tier 4): Manager - Approval authority
- AT-007 (Tier 5): DSS Staff - Cross-organization view-only
- AT-008 (Tier 6): System Administrator - Full system access

---

## 9. Appendix

### 9.1 Source Document: Non-Functional Requirements (NFRs.md)

**Summary:**
- System must maintain high availability and performance during operational hours
- Security requirements include data encryption, role-based access, and PII protection
- Accessibility compliance with WCAG 2.1 AA standards
- Comprehensive audit trails and version control for assessments and calculation models
- System must be configurable and maintainable to accommodate changes in assessment domains, scales, and weightings
- Responsive design supporting desktop, tablet, and mobile devices
- Detailed logging and monitoring for troubleshooting and auditing

**Key Entities:**
- Users: Assessors, allocators, system administrators, NASC/EGL staff
- System Components: Assessment tool, calculation engine, dashboard, reporting module
- Data: Client information, assessments, indicative ranges, PII
- External Systems: DSS Data Warehouse 'DSS Snowflake'

**Detailed Requirements:**
- 2.1 System Availability
- 2.2 Performance and Responsiveness
- 2.3 Data Security and Encryption
- 2.4 Identity and Access Management
- 2.5 Accessibility Compliance
- 2.6 Audit and Version Control
- 2.7 Data Integrity and Validation
- 2.8 Reporting and Export
- 2.9 Maintainability and Configurability
- 2.10 Usability and Guidance
- 2.11 Logging and Monitoring
- 2.12 Responsiveness

### 9.2 Source Document: Functional Requirements (FRs.md)

**Summary:**
- Role-based secure access system with multi-factor authentication and SSO support
- Comprehensive assessment and planning workflow supporting multiple templates and life stages
- Indicative range calculation with override capabilities and approval workflows
- MyDSS Funding Plan creation, sharing, and collaborative editing with providers
- Review and reassessment capabilities with historical data retention
- Extensive reporting and analytics with BI tool integration
- System configurability for assessment variables, workflows, and business rules
- Mobile and offline support for field assessments

**Key Entities:**
- Users: Assessors, Coordinators, Budget Advisors, Allocators, Managers, Contractors, Providers, DSS Staff, System Administrators
- Organizations: NASCs, EGL sites
- Core Modules: Entry/Access, Homepage/Dashboard, Assessment/Planning, Indicative Range, Funding Plan, Review/Reassessment, Reporting, System Administration
- Data Objects: Assessments, Indicative Ranges, Funding Plans, Life Stages, Plan Templates, Client Records
- External Systems: Socrates, BI Tools, DSS Data Warehouse

**Detailed Requirements:** 83 functional requirements across 8 categories (FR1.x through FR8.x)

### 9.3 Source Document: Access Tiers (Access_Tiers.md)

**Summary:**
- Seven distinct access tiers (1A, 1B, 2A, 2B, 3, 4, 5, 6) with progressively increasing permissions
- Role-based access control limiting visibility to organization-specific data for most tiers
- Contractors and providers have restricted access to specific functions
- System administrators (Tier 6) have full system access including backend configuration
- DSS staff (Tier 5) have read-only access across all organizations

**Key Entities:**
- Users: Contractors, Providers, Assessors, Connectors, Coordinators, Budget Advisors, Managers, DSS Staff, System Administrators
- Organizations: NASC, EGL
- Access Modules: Homepage, Enquiry, Indicative Range, Funding Plan, Reporting, System
- Data Scope: Organization-specific vs. System-wide

**Detailed Requirements:** 7 tier definitions with specific access permissions across 6 functional modules

### 9.4 Source Document: Business Rules (Business_Rules.md)

**Summary:**
- Indicative ranges exceeding $105,000 require manager approval
- Manual overrides and other agency funding inclusion trigger review workflows
- Assessment calculation model changes do not retroactively affect existing indicative ranges
- Draft assessments can be deleted; completed assessments are hidden but data retained
- Multiple approval triggers ensure quality control and prevent gaming the system

**Key Entities:**
- Indicative Range: Calculated funding range based on assessment
- Assessment: Client evaluation document (draft or completed status)
- Manager: Approval authority for flagged items
- Weightings: Calculation model parameters
- Tier X: Special field requiring additional review
- Agency Funding: External funding sources

**Detailed Requirements:** 8 business rules (5 for Indicative Range, 3 for Assessment)

### 9.5 Source Document: Process Overview (Process_Overview.md)

**Summary:**
- Contains pivot view of functional requirements organized by category
- Provides quick reference mapping of requirements to release schedules
- Covers seven main functional categories: Entry/Access, Overview/Dashboard, Assessment/Planning, Allocation, Reporting, System, and Review/Reassessment
- Most "Must" requirements targeted for Release 1
- "Should" and "Could" requirements distributed across Releases 2 and 3
- Some minor discrepancies between this pivot view and the main FR document

**Key Entities:**
- Functional Categories: Entry/Access, Overview/Dashboard, Assessment/Planning, Allocation, Reporting, System, Review/Reassessment
- MosCoW Priorities: Must, Should, Could
- Releases: 1, 2, 3, 2/3 (indicating flexibility)
- Users: Assessors, Allocators, System Administrators
- Data Objects: Assessments, Allocations, Client Records, Templates

**Note:** This document provided alternative views and some additional requirements (FR6.8, FR6.9, FR7.10, FR7.13 from pivot) not in the main FR document. These have been integrated into the unified requirements where appropriate.

### 9.6 Release Schedule Summary

**Release 1 - Monday, February 2, 2026 (MUST Requirements)**
- Secure access (MFA, role-based tiers)
- Assessment workflow (create, update, draft, templates)
- Indicative range calculation
- Funding plan creation and sharing
- Historical storage
- Core reporting and timeline tracking
- Business rules engine
- Mobile/tablet support
- Audit logging

**Release 2 - Wednesday, April 1, 2026 (SHOULD Requirements)**
- Historical trend analysis
- Provider collaborative editing on funding plans
- Advanced reporting with filters
- BI tool integration
- Self-service dashboards
- Offline assessment capability

**Release 3 - Monday, June 1, 2026 (COULD Requirements)**
- Single sign-on integration
- Automated reassessment triggers
- Template parsing
- Dictation support

---

**End of Document**
