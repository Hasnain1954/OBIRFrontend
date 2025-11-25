# Process Overview

## Summary
- Contains pivot view of functional requirements organized by category
- Provides quick reference mapping of requirements to release schedules
- Covers seven main functional categories: Entry/Access, Overview/Dashboard, Assessment/Planning, Allocation, Reporting, System, and Review/Reassessment
- Most "Must" requirements targeted for Release 1
- "Should" and "Could" requirements distributed across Releases 2 and 3
- Some minor discrepancies between this pivot view and the main FR document

## Key Entities
- **Functional Categories**: Entry/Access, Overview/Dashboard, Assessment/Planning, Allocation, Reporting, System, Review/Reassessment
- **MosCoW Priorities**: Must, Should, Could
- **Releases**: 1, 2, 3, 2/3 (indicating flexibility)
- **Users**: Assessors, Allocators, System Administrators
- **Data Objects**: Assessments, Allocations, Client Records, Templates

## Detailed Requirements by Category

### Entry / Access
| ID | Requirement | MosCoW | Release |
|---|---|---|---|
| FR1.1 | The system provides secure, role-based access with individual user permissions based on defined tiers. | Must | 1 |
| FR1.2 | The system supports single sign-on. | Must | 2/3 |
| FR1.3 | The system has multi-factor authentication. | Must | 1 |
| FR1.5 | The system supports transfer of access rights where required. | Must | 1 |
| FR1.6 | The system allows system administrators to modify or revoke user access. | Must | 1 |
| FR1.4a | The system allows NASCs and EGL sites to only view records for people they support. | Must | 1 |
| FR1.4b | The system allows NASC/EGL to check if a client is with another NASC/EGL revealing solely NHI and linked agency. | Must | 1 |

### Overview / Dashboard
| ID | Requirement | MosCoW | Release |
|---|---|---|---|
| FR2.1 | The system presents an uncluttered homepage showing active tasks and upcoming assessments relevant to the user's caseload. | Must | 1 |
| FR2.2 | The system allows users to search, sort, and filter client records. | Must | 1 |
| FR2.3 | The system displays key metrics such as number of assessments/allocations in draft/completed. | Must | 1 |
| FR2.4 | The system allows users to access historical data and view funding trends over time. | Should | 2 |
| FR2.5 | The system provides indicators for reassessments and upcoming tasks. | Must | 1 |
| FR2.6 | The system can store and allow a user to download multiple templates for planning/assessments. | Must | 1 |

### Assessment / Planning
| ID | Requirement | MosCoW | Release |
|---|---|---|---|
| FR3.1 | The system allows a user to create a new assessment. | Must | 1 |
| FR3.10 | The system supports non-sequential workflows, allowing users to start and move between sections. | Must | 1 |
| FR3.11 | The system supports multiple plan templates. | Must | 1/2 |
| FR3.12 | The system allows staff to record notes, dictate entries, and complete information outside of client meetings. | Could | 3 |
| FR3.13 | The system provides guidance and tips throughout sections to support consistent use. | Must | 1/2 |
| FR3.14 | The system allows plans to be signed by the disabled person for agreement. | Must | 1 |
| FR3.15 | The system allows completed assessments to be sent directly to allocators via their defined workflow. | Must | 1 |
| FR3.2 | The system allows a user to update an assessment. | Must | 1 |
| FR3.3 | The system allows a user to delete a draft assessment. | Must | 1 |
| FR3.4 | The system allows a user to save an assessment as a draft. | Must | 1 |
| FR3.5 | The system requires mandatory fields be filled out to complete an assessment. | Must | 1 |
| FR3.6 | The system can parse information from an uploaded template to pre-populate fields. | Could | 3 |
| FR3.7 | The system displays assessment domains and questions based on defined criteria e.g., Life Stage, Plan Type. | Must | 1 |
| FR3.8 | The system allows users to navigate easily between sections and return to previous screens. | Must | 1 |
| FR3.9 | The system allows a structured response to questions/statements e.g., dropdown list of 1-5. | Must | 1 |
| FR3.16 | The system allows notes to be added for allocators. | Must | 1 |
| FR3.18 | The system allows assessments to be conducted and saved offline, with automatic sync when reconnected. | Could | ? |

### Allocation
| ID | Requirement | MosCoW | Release |
|---|---|---|---|
| FR4.1 | The system allows allocators to view a list of clients requiring allocations. | Must | 1 |
| FR4.2 | The system provides a list of attributions for an allocator to review / override. | Must | 1/2 |
| FR4.3 | The system calculates and displays an indicative range. | Must | 2 |
| FR4.4 | The system recommends service packages based on the indicative range and user information. | Could | 2 |
| FR4.5 | The system allows indicative ranges to be overridden and captures reasons for overrides. | Must | 2 |
| FR4.6 | The system allows a user to document the split the allocation by funders. | Must | 2 |
| FR4.7 | The system can enforce allocation tasks being performed by a different user than the assessor (based on user access). | Could | (blank) |
| FR4.8 | The system produces a pre-populated document based on captured information. | Should | 2 |
| FR4.9 | The system allows assessment and allocation information be downloaded in a structured format. | Must | 1 |

### Reporting
| ID | Requirement | MosCoW | Release |
|---|---|---|---|
| FR6.1 | The system stores assessment and allocation data for use in reporting and analytics. | Must | 1 |
| FR6.2 | The system generates consistent reporting across NASCs and EGLs. | Should | 2 |
| FR6.3 | The system allows filtering and settings to generate tailored reports. | Should | 2 |
| FR6.4 | The system allows exposure of stored data to BI tools. | Should | 2 |
| FR6.5 | The system supports self-service access to reports and dashboards by NASCs / EGL site. | Should | 2 |
| FR6.6 | The system generates metrics on allocation trends, overrides, reassessments, and changes during allocation periods. | Should | 2 |
| FR6.7 | The system records timelines from assessment created to allocation. | Should | 2 |
| FR6.8 | The system captures spending data by purpose and displays historic vs. planned funding. | Should | 2 |
| FR6.9 | The system provides metrics per NASC/EGL site on assessments completed and referrals received. | Should | 2 |

### System
| ID | Requirement | MosCoW | Release |
|---|---|---|---|
| FR7.1 | The system allows predefined workflows e.g, approval. | Must | 1 |
| FR7.10 | The system provides clear navigation, back functionality, and minimal steps to complete tasks. | Must | 1 |
| FR7.11 | The system autosaves data to prevent loss of information due to timeouts. | Should | 1 |
| FR7.12 | The system audits and records user access activity, including viewing of client records. | Must | 1 |
| FR7.13 | The system tracks key milestones and deadlines, such as the 20-day outcome plan completion requirement. | Should | 2 |
| FR7.2 | The system enables transfer of client records and history between NASCs or EGL. | Must | 1 |
| FR7.3 | The system can flag a response for a user's review e.g., conflicting information. | Should | 2 |
| FR7.4 | Assessment variable weightings are configurable through an administrative dashboard. | Must | 1 |
| FR7.6 | The system applies defined business rules across sections. | Must | 1 |
| FR7.7 | The system supports dictation and mobile access. | Should | 2 |
| FR7.8 | The system allows pre-population of recurring information. | Must | 1 |
| FR7.9 | The system allows linking of related people and captures decision-making preferences. | Could | 1 |
| FR7.5 | When assessment variables are changed, historically calculated indicative ranges remain the same until updated through reassessment/review. | Must | 1 |
| FR7.14 | The system records assessment approvers and dates for audit and governance. | Must | 1 |
| FR7.15 | The system allows new lifestages to be added with no development or significant configuration required. | Should | 1 |

### Review / Reassessment
| ID | Requirement | MosCoW | Release |
|---|---|---|---|
| FR5.1 | The system can trigger reviews based on defined dates by the assessor. | Should | 2 |
| FR5.2 | The system allows a reassessment (updating and documenting) on an existing assessment. | Should | 1 |
| FR5.3 | The system allows a user to document outcomes of their supports using a likert scale against each domain. | Must | 1 |
| FR5.4 | The system provides an overview screen for review/reassesment to capture overrall impact of the current assessment and allocation. | Must | 2 |
