# Functional Requirements (FRs)

## Summary
- Role-based secure access system with multi-factor authentication and SSO support
- Comprehensive assessment and planning workflow supporting multiple templates and life stages
- Indicative range calculation with override capabilities and approval workflows
- MyDSS Funding Plan creation, sharing, and collaborative editing with providers
- Review and reassessment capabilities with historical data retention
- Extensive reporting and analytics with BI tool integration
- System configurability for assessment variables, workflows, and business rules
- Mobile and offline support for field assessments

## Key Entities
- **Users**: Assessors, Coordinators, Budget Advisors, Allocators, Managers, Contractors, Providers, DSS Staff, System Administrators
- **Organizations**: NASCs (Needs Assessment and Service Coordination), EGL (Enable Good Lives) sites
- **Core Modules**: Entry/Access, Homepage/Dashboard, Assessment/Planning, Indicative Range, Funding Plan, Review/Reassessment, Reporting, System Administration
- **Data Objects**: Assessments, Indicative Ranges, Funding Plans, Life Stages, Plan Templates, Client Records
- **External Systems**: Socrates (for reassessment triggers), BI Tools, DSS Data Warehouse

## Detailed Requirements

### 1. Entry / Access (FR1.x)

**FR1.1** - The system provides secure, role-based access with individual user permissions based on defined tiers.
- **MosCoW**: Must
- **Release**: 1
- **Note**: Refer to Access Tiers Tab

**FR1.2** - The system supports single sign-on.
- **MosCoW**: Must
- **Release**: 3

**FR1.3** - The system has multi-factor authentication.
- **MosCoW**: Must
- **Release**: 1

**FR1.4a** - The system allows NASCs and EGL sites to only view records for people they support.
- **MosCoW**: Must
- **Release**: 1

**FR1.4b** - The system allows NASC/EGL to check if a client is with another NASC/EGL revealing solely NHI and linked agency.
- **MosCoW**: Must
- **Release**: 1

**FR1.5** - The system supports transfer of access rights where required.
- **MosCoW**: Must
- **Release**: 1
- **Note**: Or read-only access or shared access, depending on what's required

**FR1.6** - The system allows system administrators to modify or revoke user access.
- **MosCoW**: Must
- **Release**: 1
- **Note**: Staff who leave must have rights removed

### 2. Overview / Homepage (FR2.x)

**FR2.1** - The system presents an uncluttered homepage showing actions required e.g., indicative range calculation.
- **MosCoW**: Must
- **Release**: 1

**FR2.2** - The system allows users to search, sort, and filter for client assessment and indicative ranges.
- **MosCoW**: Must
- **Release**: 1

**FR2.3** - The system displays key metrics such as number of assessments/Indicative Ranges in draft/completed.
- **MosCoW**: Must
- **Release**: 1
- **Note**: Important for BPMF measures - Timeframes Reporting

**FR2.4** - The system allows users to access historical data and view funding trends over time.
- **MosCoW**: Should
- **Release**: 2
- **Note**: Business decision here about how much reporting sits on the dashboard or reporting screen, and what is displayed

**FR2.5** - The system provides indicators for reassessments and upcoming tasks.
- **MosCoW**: Must
- **Release**: 3
- **Note**: Reassessments will be triggered in Socrates on day 1

**FR2.6** - The system can store and allow a user to download multiple templates for planning/assessments.
- **MosCoW**: Must
- **Release**: 1

### 3. Enquiry / Assessment (FR3.x)

**FR3.1** - The system allows a user to create a new assessment.
- **MosCoW**: Must
- **Release**: 1

**FR3.2** - The system allows a user to update an assessment.
- **MosCoW**: Must
- **Release**: 1
- **Note**: Business rules required

**FR3.3** - The system allows a user to delete a draft assessment.
- **MosCoW**: Must
- **Release**: 1
- **Note**: Business rules required

**FR3.4** - The system allows a user to save an assessment as a draft.
- **MosCoW**: Must
- **Release**: 1

**FR3.5** - The system supports multiple plan templates.
- **MosCoW**: Must
- **Release**: 1
- **Note**: Release 1 will start with a few planning templates and will increase through releases

**FR3.6** - The system requires mandatory fields be filled out to complete an assessment.
- **MosCoW**: Must
- **Release**: 1
- **Note**: Expect this to be minimal but includes plan type, lifestage, client details - Business rules required

**FR3.7** - The system can parse information from an uploaded template to pre-populate fields.
- **MosCoW**: Could
- **Release**: 3

**FR3.8** - The system can present an enquiry screen and questions based on the selected lifestage.
- **MosCoW**: Must
- **Release**: 1

**FR3.9** - The system allows multiple instructed text boxes with top questions presented based on lifestage or plan type.
- **MosCoW**: Must
- **Release**: 1
- **Note**: Based on the selected lifestage the top questions and number of boxes are presented contextually

**FR3.10** - The system allows a structured response to questions/statements e.g., dropdown list of 1-5.
- **MosCoW**: Must
- **Release**: 1
- **Note**: Based on the selected lifestage the structured statements are presented contextually

**FR3.11** - The system allows a user to document the impact of support using a likert scale against each domain.
- **MosCoW**: Must
- **Release**: 1

**FR3.12** - The system supports non-sequential workflows, allowing users to start and move between sections.
- **MosCoW**: Must
- **Release**: 1

**FR3.13** - The system provides guidance and tips throughout sections to support consistent use.
- **MosCoW**: Must
- **Release**: 1
- **Note**: Initial guidance included, improves over time. For example a help button when completing the OBIR indicator statements

**FR3.14** - The system presents the raw scores and attribution questions to support any overrides of the final scores.
- **MosCoW**: Must
- **Release**: 1
- **Note**: Relates to the attribution tab in the existing excel tool

**FR3.15** - The final overrode scores can have comments assigned to them (rationale).
- **MosCoW**: Must
- **Release**: 1
- **Note**: Relates to the attribution tab in the existing excel tool

**FR3.16** - The system allows plans to be signed by the disabled person for agreement.
- **MosCoW**: Must
- **Release**: 1
- **Note**: TBC how this is done

**FR3.17** - The system allows completed assessments to be sent directly to allocators via their defined workflow.
- **MosCoW**: Must
- **Release**: 1
- **Note**: E.g., Within the NASC, any assessment completed is made visible to a coordinator/budget advisor in the dashboard

**FR3.18** - The system allows notes to be added for allocators.
- **MosCoW**: Must
- **Release**: 1

**FR3.19** - The system allows assessments to be conducted and saved offline, with automatic sync when reconnected.
- **MosCoW**: Could
- **Release**: 2
- **Note**: Useful for places with no WIFI

### 4. Indicative Range (FR4.x)

**FR4.1** - The system allows allocators to view a list of clients requiring Indicative Ranges.
- **MosCoW**: Must
- **Release**: 1

**FR4.2** - The system allows a user to request more information from the assessor who submitted the request and add a comment.
- **MosCoW**: Must
- **Release**: 1

**FR4.3** - The system provides a list of attributions for an allocator to review / override.
- **MosCoW**: Must
- **Release**: 1
- **Note**: This may increase overtime

**FR4.4** - The system allows a user to capture tool reliability questions.
- **MosCoW**: Must
- **Release**: 1

**FR4.5** - The system calculates and displays an indicative range.
- **MosCoW**: Must
- **Release**: 1
- **Note**: Potential for this to be managed in excel first release

**FR4.6** - The system recommends service packages based on the indicative range and user information.
- **MosCoW**: Must
- **Release**: 1
- **Note**: Potential for this to be managed in excel first release

**FR4.7** - The system allows indicative ranges to be overridden and captures reasons for overrides.
- **MosCoW**: Must
- **Release**: 1

**FR4.8** - The system allows a user to document the split the Indicative Range by funders.
- **MosCoW**: Must
- **Release**: 1

**FR4.9** - The system allows reasons to be captured for why the indicative range was overriden.
- **MosCoW**: Must
- **Release**: 1

**FR4.10** - The system produces a printable document based on captured information that can be downloaded.
- **MosCoW**: Must
- **Release**: 1
- **Note**: To show the disabled person and get confirmation the assessment captures their circumstances

### 5. MyDSS Funding Plan (FR5.x)

**FR5.1** - The funding plan can include structured information and free text.
- **MosCoW**: Must
- **Release**: 1
- **Note**: This plan will be in a table format focused around the purpose, support, and estimated cost assigned to them

**FR5.2** - The system allows a user to create a funding plan.
- **MosCoW**: Must
- **Release**: 1

**FR5.3** - The system allows a user to update a funding plan.
- **MosCoW**: Must
- **Release**: 1

**FR5.4** - The system allows a user to save a funding plan as draft.
- **MosCoW**: Must
- **Release**: 1

**FR5.5** - The system allows a user to save a funding plan.
- **MosCoW**: Must
- **Release**: 1

**FR5.6** - The system allows a plan to be downloaded.
- **MosCoW**: Must
- **Release**: 1

**FR5.7** - The system allows a user to share a MyDSS Funding Plan with a Provider.
- **MosCoW**: Must
- **Release**: 1

**FR5.8** - The system allows a Provider to update sections of a disabled persons MyDSS Funding Plan.
- **MosCoW**: Must
- **Release**: 2

### 6. Review / Reassessment (FR6.x)

**FR6.1** - The system can trigger reviews based on defined dates by the assessor.
- **MosCoW**: Should
- **Release**: 3
- **Note**: Done using Socrates in release 1

**FR6.2** - The system can store previous assessments and indicative ranges for review/reassessment.
- **MosCoW**: Must
- **Release**: 1

**FR6.3** - The system allows a reassessment (updating and documenting) on an existing assessment.
- **MosCoW**: Should
- **Release**: 1

### 7. Reporting (FR7.x)

**FR7.1** - The system stores assessment and indicative range data for use in reporting and analytics.
- **MosCoW**: Must
- **Release**: 1

**FR7.2** - The system generates consistent reporting across NASCs and EGLs.
- **MosCoW**: Must
- **Release**: 1

**FR7.3** - The system allows filtering and settings to generate tailored reports.
- **MosCoW**: Should
- **Release**: 2

**FR7.4** - The system allows exposure of stored data to BI tools.
- **MosCoW**: Should
- **Release**: 2

**FR7.5** - The system supports self-service access to reports and dashboards by NASCs / EGL site.
- **MosCoW**: Should
- **Release**: 2

**FR7.6** - The system generates metrics on indicative range trends, overrides, reassessments, and changes during Indicative Range periods.
- **MosCoW**: Should
- **Release**: 2

**FR7.7** - The system records timelines from assessment created to Indicative Range.
- **MosCoW**: Must
- **Release**: 1

### 8. System (FR8.x)

**FR8.1** - The system allows predefined workflows e.g., manager approval, the handover of assessment to indicative range confirmation.
- **MosCoW**: Must
- **Release**: 1
- **Note**: Refer to process maps

**FR8.2** - The system enables transfer of client assessment and indicative range history between NASCs or EGL.
- **MosCoW**: Must
- **Release**: 1
- **Note**: For Tier 6 users

**FR8.3** - The system can flag a response for a user's review e.g., conflicting information.
- **MosCoW**: Should
- **Release**: 2
- **Note**: Business rules required

**FR8.4** - Assessment variable weightings are configurable through an administrative dashboard.
- **MosCoW**: Must
- **Release**: 1

**FR8.5** - When assessment variables are changed, historically calculated indicative ranges remain the same until updated through reassessment/review.
- **MosCoW**: Must
- **Release**: 1
- **Note**: Business rules required

**FR8.6** - The system applies defined business rules across sections.
- **MosCoW**: Must
- **Release**: 1
- **Note**: Refer to Business Rules Tab

**FR8.7** - The system supports dictation (capturing audio and documenting words).
- **MosCoW**: Could
- **Release**: 3

**FR8.8** - The system supports mobile/tablet usage.
- **MosCoW**: Must
- **Release**: 1

**FR8.8** (duplicate ID) - The system can display previously completed information when required.
- **MosCoW**: Must
- **Release**: 1
- **Note**: E.g., for Funding Plan pulling across indicative range

**FR8.11** - The system autosaves data to prevent loss of information due to timeouts.
- **MosCoW**: Should
- **Release**: 1

**FR8.12** - The system audits and records user access activity, including viewing of client records.
- **MosCoW**: Must
- **Release**: 1

**FR8.14** - The system records the users that completed assessment, indicative range, and approval (timestamped).
- **MosCoW**: Must
- **Release**: 1

**FR8.15** - The system allows new life stages to be added with no significant development required.
- **MosCoW**: Should
- **Release**: 1
- **Note**: Relates to some flexibility in the system setup
