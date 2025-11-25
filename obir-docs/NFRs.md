# Non-Functional Requirements (NFRs)

## Summary
- System must maintain high availability and performance during operational hours
- Security requirements include data encryption, role-based access, and PII protection
- Accessibility compliance with WCAG 2.1 AA standards
- Comprehensive audit trails and version control for assessments and calculation models
- System must be configurable and maintainable to accommodate changes in assessment domains, scales, and weightings
- Responsive design supporting desktop, tablet, and mobile devices
- Detailed logging and monitoring for troubleshooting and auditing

## Key Entities
- **Users**: Assessors, allocators, system administrators, NASC/EGL staff
- **System Components**: Assessment tool, calculation engine, dashboard, reporting module
- **Data**: Client information, assessments, indicative ranges, PII (Personally Identifiable Information)
- **External Systems**: DSS Data Warehouse 'DSS Snowflake'

## Detailed Requirements

### 2.1 System Availability
The system must maintain high availability during operational hours to ensure assessors can complete assessments without interruptions.

### 2.2 Performance and Responsiveness
The system must respond promptly to user actions, even when processing calculations or displaying dashboards.

### 2.3 Data Security and Encryption
All client and assessment data must be protected in line with MSD's standards for Personally Identifiable Information (PII).

### 2.4 Identity and Access Management
Access to the system must be role-based, ensuring users can only access information relevant to their role.

### 2.5 Accessibility Compliance
The tool must comply with WCAG 2.1 AA to ensure it is usable by people with disabilities.

### 2.6 Audit and Version Control
The system must maintain versioning of assessments and calculation models, including full audit trails.

### 2.7 Data Integrity and Validation
The system must ensure that all data captured is accurate, consistent, and validated.

### 2.8 Reporting and Export
The system must support reporting, exporting, and integration with the DSS Data Warehouse 'DSS Snowflake'.

### 2.9 Maintainability and Configurability
The system must be configurable to accommodate changes in assessment domains, rating scales, sliding scale influence, and weightings.

### 2.10 Usability and Guidance
The system must provide clear guidance and prompts to support users during assessment completion.

### 2.11 Logging and Monitoring
The system must capture operational logs for monitoring, troubleshooting, and auditing purposes.

### 2.12 Responsiveness
The system must dynamically adjust its layout, navigation, and content presentation to fit different screen sizes (desktop, tablet, mobile) without loss of readability, usability, or visual quality.
