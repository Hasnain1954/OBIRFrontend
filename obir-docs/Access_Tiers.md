# Access Tiers

## Summary
- Seven distinct access tiers (1A, 1B, 2A, 2B, 3, 4, 5, 6) with progressively increasing permissions
- Role-based access control limiting visibility to organization-specific data for most tiers
- Contractors and providers have restricted access to specific functions
- System administrators (Tier 6) have full system access including backend configuration
- DSS staff (Tier 5) have read-only access across all organizations

## Key Entities
- **Users**: Contractors, Providers, Assessors, Connectors, Coordinators, Budget Advisors, Managers, DSS Staff, System Administrators
- **Organizations**: NASC (Needs Assessment and Service Coordination), EGL (Enable Good Lives)
- **Access Modules**: Homepage, Enquiry, Indicative Range, Funding Plan, Reporting, System
- **Data Scope**: Organization-specific (NASC/EGL) vs. System-wide

## Detailed Requirements

### Tier 1A (Contractor)
- **Description**: Restricted view of information, allowing a user to create an assessment but can only view information completed by the user. Completed assessments flow through to the relevant NASC/EGL's assessors.
- **Access**: Yes
- **Homepage**: Yes - Restricted
- **Enquiry**: Yes
- **Indicative Range**: No
- **Funding Plan**: No
- **Reporting**: No
- **System**: No

### Tier 1B (Host/Provider)
- **Description**: Restricted view of information, allowing a user to update a funding plan.
- **Access**: Yes
- **Homepage**: Yes - Restricted
- **Enquiry**: No
- **Indicative Range**: No
- **Funding Plan**: Yes - Restricted
- **Reporting**: Yes
- **System**: No

### Tier 2A (Assessor / Connector)
- **Description**: Can view dashboards, create and complete assessments, and view reporting. Users can only see other assessments within the same NASC Agency/EGL.
- **Access**: Yes
- **Homepage**: Yes
- **Enquiry**: Yes
- **Indicative Range**: No
- **Funding Plan**: Yes
- **Reporting**: Some - Limited to NASC/EGL
- **System**: No

### Tier 2B (Coordinator / Budget Advisor)
- **Description**: Can view dashboards, create and complete allocations based on previously completed assessments, and view reports. Users can only see other assessments within the same NASC Agency/EGL.
- **Access**: Yes
- **Homepage**: Yes
- **Enquiry**: No - View access only
- **Indicative Range**: Yes
- **Funding Plan**: Yes
- **Reporting**: Some - Limited to NASC/EGL
- **System**: No

### Tier 3 (General)
- **Description**: Generalist role that allows a user to view dashboard, create an assessment, service coordination, and view reporting. Enables standard workflow functionalities in their NASC/EGL.
- **Access**: Yes
- **Homepage**: Yes
- **Enquiry**: Yes
- **Indicative Range**: Yes
- **Funding Plan**: Yes
- **Reporting**: Some - Limited to NASC/EGL
- **System**: No

### Tier 4 (Manager)
- **Description**: Same functionality as General. Also receives workflow requests for approval from their assigned NASC/EGL.
- **Access**: Yes
- **Homepage**: Yes
- **Enquiry**: Yes
- **Indicative Range**: Yes
- **Funding Plan**: Yes
- **Reporting**: Some - Limited to NASC/EGL
- **System**: No

### Tier 5 (DSS Staff)
- **Description**: Allows view only access to assessments and indicative range information across all NASCS/EGL metrics, includes more reporting functionality.
- **Access**: Yes
- **Homepage**: Yes
- **Enquiry**: No - View access only
- **Indicative Range**: No - View access only
- **Funding Plan**: No - View access only
- **Reporting**: Some + All NASC/EGL
- **System**: No

### Tier 6 (DSS System Administrator)
- **Description**: Can access back-end weightings, generate reports, and create user accounts/update NASC/EGL relationship. Can create and manage access for (Tiers 1-4).
- **Access**: Yes
- **Homepage**: Yes
- **Enquiry**: Yes
- **Indicative Range**: Yes
- **Funding Plan**: Yes
- **Reporting**: All
- **System**: Yes
