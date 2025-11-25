# OBIR API Surface Specification

**Document Version:** 1.0  
**Source Documents:** OBIR_Backend_Modules.md, Access_Tiers.md, Business_Rules.md  
**Last Updated:** November 18, 2025  
**Purpose:** Comprehensive REST API specification for all OBIR modules

---

## Table of Contents

1. [Authentication & Identity Module](#1-authentication--identity-module)
2. [Homepage/Dashboard Module](#2-homepagedashboard-module)
3. [Assessment Module](#3-assessment-module)
4. [Indicative Range Module](#4-indicative-range-module)
5. [MyDSS Funding Plan Module](#5-mydss-funding-plan-module)
6. [Review & Reassessment Module](#6-review--reassessment-module)
7. [Reporting & Analytics Module](#7-reporting--analytics-module)
8. [System Administration Module](#8-system-administration-module)
9. [Workflow Engine Module](#9-workflow-engine-module)
10. [Business Rules Engine Module](#10-business-rules-engine-module)
11. [Document Storage Module](#11-document-storage-module)
12. [Audit Logging Module](#12-audit-logging-module)
13. [Client Management Module](#13-client-management-module)
14. [Notification Service Module](#14-notification-service-module)

---

## 1. Authentication & Identity Module

### 1.1 User Login
- **Endpoint:** `POST /api/auth/login`
- **HTTP Method:** POST
- **Purpose:** Authenticate user credentials and issue JWT tokens
- **Request Fields:**
  - `username` (string, required): User's username or email
  - `password` (string, required): User's password
  - `organizationId` (string, optional): Specific organization context
- **Response Fields:**
  - `accessToken` (string): JWT access token
  - `refreshToken` (string): JWT refresh token
  - `expiresIn` (number): Token expiration time in seconds
  - `user` (object):
    - `userId` (string): User unique identifier
    - `username` (string): User's username
    - `tier` (string): Access tier (1A, 1B, 2A, 2B, 3, 4, 5, 6)
    - `organizationId` (string): User's organization
    - `requiresMfa` (boolean): Whether MFA is required
- **Access Tier / Permissions:** Public (unauthenticated)
- **Validation Rules:**
  - Username and password are required
  - Maximum 5 failed attempts before 15-minute account lockout
  - Account locked after failed attempts
  - Email format validation

### 1.2 MFA Verification
- **Endpoint:** `POST /api/auth/mfa/verify`
- **HTTP Method:** POST
- **Purpose:** Verify multi-factor authentication code
- **Request Fields:**
  - `userId` (string, required): User identifier
  - `code` (string, required): MFA verification code (6 digits)
  - `method` (string, required): MFA method (sms, email, authenticator)
- **Response Fields:**
  - `verified` (boolean): Verification success status
  - `accessToken` (string): Updated access token (if verified)
  - `message` (string): Result message
- **Access Tier / Permissions:** Public (unauthenticated, requires valid session)
- **Validation Rules:**
  - Code must be 6 digits
  - Code expires after 10 minutes
  - Maximum 3 verification attempts before rate limit
  - Valid session required

### 1.3 Refresh Token
- **Endpoint:** `POST /api/auth/refresh-token`
- **HTTP Method:** POST
- **Purpose:** Obtain new access token using refresh token
- **Request Fields:**
  - `refreshToken` (string, required): Current refresh token
- **Response Fields:**
  - `accessToken` (string): New JWT access token
  - `refreshToken` (string): New refresh token
  - `expiresIn` (number): Token expiration time in seconds
- **Access Tier / Permissions:** All authenticated users (Tier 1A-6)
- **Validation Rules:**
  - Refresh token must be valid and not expired
  - Refresh token must not be blacklisted
  - Token rotation enforced

### 1.4 Password Reset Request
- **Endpoint:** `POST /api/auth/password-reset`
- **HTTP Method:** POST
- **Purpose:** Initiate password reset process
- **Request Fields:**
  - `email` (string, required): User's registered email
- **Response Fields:**
  - `success` (boolean): Request success status
  - `message` (string): Confirmation message (generic for security)
- **Access Tier / Permissions:** Public (unauthenticated)
- **Validation Rules:**
  - Email format validation
  - Rate limit: 3 requests per hour per email
  - Reset link expires in 1 hour
  - Generic response regardless of email existence (security)

### 1.5 Password Reset Confirm
- **Endpoint:** `POST /api/auth/password-reset/confirm`
- **HTTP Method:** POST
- **Purpose:** Complete password reset with token
- **Request Fields:**
  - `token` (string, required): Password reset token from email
  - `newPassword` (string, required): New password
  - `confirmPassword` (string, required): Password confirmation
- **Response Fields:**
  - `success` (boolean): Reset success status
  - `message` (string): Result message
- **Access Tier / Permissions:** Public (unauthenticated)
- **Validation Rules:**
  - Token must be valid and not expired
  - Passwords must match
  - Password complexity: min 8 chars, uppercase, lowercase, number, special char
  - Cannot reuse previous 5 passwords

### 1.6 SSO Callback
- **Endpoint:** `POST /api/auth/sso/callback`
- **HTTP Method:** POST
- **Purpose:** Handle SSO provider callback (Release 3)
- **Request Fields:**
  - `provider` (string, required): SSO provider name
  - `code` (string, required): Authorization code from provider
  - `state` (string, required): CSRF protection state parameter
- **Response Fields:**
  - `accessToken` (string): JWT access token
  - `refreshToken` (string): JWT refresh token
  - `user` (object): User profile information
- **Access Tier / Permissions:** Public (unauthenticated)
- **Validation Rules:**
  - State parameter must match session state
  - Authorization code must be valid
  - Fallback to local auth if SSO fails
  - CSRF token validation

### 1.7 Get User Profile
- **Endpoint:** `GET /api/users/{userId}`
- **HTTP Method:** GET
- **Purpose:** Retrieve user profile information
- **Request Fields:**
  - `userId` (path parameter, required): User identifier
- **Response Fields:**
  - `userId` (string): User unique identifier
  - `username` (string): Username
  - `email` (string): Email address
  - `firstName` (string): First name
  - `lastName` (string): Last name
  - `tier` (string): Access tier
  - `organizationId` (string): Organization identifier
  - `organizationName` (string): Organization name
  - `isActive` (boolean): Account active status
  - `createdAt` (datetime): Account creation timestamp
  - `lastLogin` (datetime): Last login timestamp
- **Access Tier / Permissions:** 
  - Tier 1A-6: Own profile only
  - Tier 4-6: Other profiles within same organization
  - Tier 6: All profiles system-wide
- **Validation Rules:**
  - User must exist
  - Tier-based access control enforced
  - Access logged (FR8.12)

### 1.8 Create User
- **Endpoint:** `POST /api/users`
- **HTTP Method:** POST
- **Purpose:** Create new user account
- **Request Fields:**
  - `username` (string, required): Unique username
  - `email` (string, required): Email address
  - `password` (string, required): Initial password
  - `firstName` (string, required): First name
  - `lastName` (string, required): Last name
  - `tier` (string, required): Access tier (1A-4 only)
  - `organizationId` (string, required): Organization identifier
- **Response Fields:**
  - `userId` (string): Created user identifier
  - `username` (string): Username
  - `email` (string): Email address
  - `tier` (string): Assigned tier
  - `organizationId` (string): Organization identifier
  - `createdAt` (datetime): Creation timestamp
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Username must be unique
  - Email must be valid and unique
  - Password complexity requirements enforced
  - Can only create Tier 1-4 users
  - Organization must exist
  - Change logged to audit trail

### 1.9 Update User Tier
- **Endpoint:** `PUT /api/users/{userId}/tier`
- **HTTP Method:** PUT
- **Purpose:** Update user's access tier
- **Request Fields:**
  - `userId` (path parameter, required): User identifier
  - `tier` (string, required): New access tier
  - `reason` (string, required): Reason for tier change
- **Response Fields:**
  - `userId` (string): User identifier
  - `previousTier` (string): Previous tier
  - `newTier` (string): New tier
  - `effectiveDate` (datetime): Change effective timestamp
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - User must exist
  - Tier change is effective immediately
  - Can only modify Tier 1-4 users
  - Reason required for audit trail
  - Change logged with timestamp

### 1.10 Cross-Organization User Lookup
- **Endpoint:** `GET /api/users/lookup?nhi={nhi}`
- **HTTP Method:** GET
- **Purpose:** Lookup user across organizations by NHI (limited information)
- **Request Fields:**
  - `nhi` (query parameter, required): National Health Index number
- **Response Fields:**
  - `nhi` (string): NHI number
  - `organizationName` (string): User's organization name only
  - `exists` (boolean): Whether user exists
- **Access Tier / Permissions:** Tier 2A-6
- **Validation Rules:**
  - NHI format validation
  - Returns only NHI + organization name (FR1.4b)
  - No PII disclosed
  - Access logged

### 1.11 Logout
- **Endpoint:** `POST /api/auth/logout`
- **HTTP Method:** POST
- **Purpose:** Invalidate current session and tokens
- **Request Fields:**
  - `refreshToken` (string, required): The refresh token to invalidate
- **Response Fields:**
  - `success` (boolean): Logout success status
  - `message` (string): Confirmation message
- **Access Tier / Permissions:** All authenticated users (Tier 1A-6)
- **Validation Rules:**
  - Valid JWT token required
  - Session must be active
  - Token blacklisted after logout

---

## 2. Homepage/Dashboard Module

### 2.1 Get Dashboard Tasks
- **Endpoint:** `GET /api/dashboard/tasks`
- **HTTP Method:** GET
- **Purpose:** Retrieve personalized task list for current user
- **Request Fields:**
  - `status` (query parameter, optional): Filter by status (pending, in-progress, completed)
  - `priority` (query parameter, optional): Filter by priority (high, medium, low)
  - `page` (query parameter, optional): Page number (default: 1)
  - `pageSize` (query parameter, optional): Items per page (default: 20, max: 100)
- **Response Fields:**
  - `tasks` (array):
    - `taskId` (string): Task identifier
    - `title` (string): Task title
    - `description` (string): Task description
    - `type` (string): Task type (assessment, approval, review, collaboration)
    - `status` (string): Task status
    - `priority` (string): Task priority
    - `dueDate` (datetime): Due date
    - `clientId` (string): Associated client
    - `clientName` (string): Client name
    - `createdAt` (datetime): Task creation timestamp
  - `totalCount` (number): Total tasks matching filter
  - `page` (number): Current page
  - `pageSize` (number): Items per page
- **Access Tier / Permissions:** All authenticated users (Tier 1A-6)
- **Validation Rules:**
  - Tier-based filtering enforced
  - Tasks filtered by organization for Tier 1A-4
  - Real-time updates via WebSocket/SignalR
  - Pagination enforced for performance

### 2.2 Get Dashboard Metrics
- **Endpoint:** `GET /api/dashboard/metrics`
- **HTTP Method:** GET
- **Purpose:** Retrieve KPIs and performance metrics
- **Request Fields:**
  - `dateFrom` (query parameter, optional): Start date for metrics
  - `dateTo` (query parameter, optional): End date for metrics
- **Response Fields:**
  - `assessmentsCompleted` (number): Count of completed assessments
  - `assessmentsPending` (number): Count of pending assessments
  - `indicativeRangesCalculated` (number): Count of calculated ranges
  - `fundingPlansApproved` (number): Count of approved funding plans
  - `averageProcessingTime` (number): Average time from assessment to plan (hours)
  - `pendingApprovals` (number): Count of items awaiting approval
  - `overdueItems` (number): Count of overdue tasks
- **Access Tier / Permissions:** All authenticated users (Tier 1A-6)
- **Validation Rules:**
  - Tier-based data filtering (own work for 1A, org-specific for 1B-4, cross-org for 5-6)
  - Date range limited to 2 years maximum
  - Cached for performance
  - Data aggregation efficient for large datasets

### 2.3 Get Caseload
- **Endpoint:** `GET /api/dashboard/caseload`
- **HTTP Method:** GET
- **Purpose:** Retrieve user's assigned caseload
- **Request Fields:**
  - `status` (query parameter, optional): Filter by client status (active, archived, transferred)
  - `sortBy` (query parameter, optional): Sort field (name, lastAssessment, dueDate)
  - `sortOrder` (query parameter, optional): Sort order (asc, desc)
  - `page` (query parameter, optional): Page number
  - `pageSize` (query parameter, optional): Items per page
- **Response Fields:**
  - `clients` (array):
    - `clientId` (string): Client identifier
    - `clientName` (string): Client name
    - `nhi` (string): NHI number
    - `status` (string): Client status
    - `lastAssessmentDate` (datetime): Last assessment date
    - `nextReviewDue` (datetime): Next review due date
    - `assignedUser` (string): Assigned user name
    - `currentPhase` (string): Current workflow phase
  - `totalCount` (number): Total clients
  - `page` (number): Current page
  - `pageSize` (number): Items per page
- **Access Tier / Permissions:** Tier 1A-6 (Tier 1A sees only own, Tier 1B-4 org-specific, Tier 5-6 cross-org)
- **Validation Rules:**
  - Tier-based filtering enforced
  - Organization filtering for Tier 1A-4
  - Pagination for large datasets
  - Caseload assignment validation

### 2.4 Dashboard Search
- **Endpoint:** `GET /api/dashboard/search?query={q}`
- **HTTP Method:** GET
- **Purpose:** Search across clients, assessments, and plans
- **Request Fields:**
  - `query` (query parameter, required): Search query string
  - `filters` (query parameter, optional): Filter types (clients, assessments, plans)
  - `page` (query parameter, optional): Page number
  - `pageSize` (query parameter, optional): Items per page
- **Response Fields:**
  - `results` (array):
    - `type` (string): Result type (client, assessment, plan)
    - `id` (string): Entity identifier
    - `title` (string): Display title
    - `description` (string): Description/summary
    - `relevanceScore` (number): Search relevance score
    - `clientName` (string): Associated client
    - `lastModified` (datetime): Last modified timestamp
  - `totalCount` (number): Total results
  - `page` (number): Current page
  - `pageSize` (number): Items per page
- **Access Tier / Permissions:** All authenticated users (Tier 1A-6)
- **Validation Rules:**
  - Minimum 3 characters for query
  - Tier-based result filtering
  - Results cached for performance
  - Search indexed for quick retrieval

### 2.5 Get Templates
- **Endpoint:** `GET /api/templates`
- **HTTP Method:** GET
- **Purpose:** Retrieve available plan templates
- **Request Fields:**
  - `category` (query parameter, optional): Filter by category
  - `lifeStage` (query parameter, optional): Filter by life stage
- **Response Fields:**
  - `templates` (array):
    - `templateId` (string): Template identifier
    - `name` (string): Template name
    - `description` (string): Template description
    - `category` (string): Template category
    - `lifeStage` (string): Applicable life stage
    - `version` (string): Template version
    - `createdAt` (datetime): Creation timestamp
    - `updatedAt` (datetime): Last update timestamp
- **Access Tier / Permissions:** All authenticated users (Tier 1A-6)
- **Validation Rules:**
  - Templates are read-only for Tier 1-5
  - Templates managed by Tier 6

### 2.6 Download Template
- **Endpoint:** `GET /api/templates/{templateId}/download`
- **HTTP Method:** GET
- **Purpose:** Download template file
- **Request Fields:**
  - `templateId` (path parameter, required): Template identifier
- **Response Fields:**
  - Binary file stream (template document)
- **Access Tier / Permissions:** All authenticated users (Tier 1A-6)
- **Validation Rules:**
  - Template must exist
  - Access logged for audit trail

### 2.7 Get Notifications
- **Endpoint:** `GET /api/notifications`
- **HTTP Method:** GET
- **Purpose:** Retrieve user notifications
- **Request Fields:**
  - `unreadOnly` (query parameter, optional): Filter to unread notifications
  - `page` (query parameter, optional): Page number
  - `pageSize` (query parameter, optional): Items per page
- **Response Fields:**
  - `notifications` (array):
    - `notificationId` (string): Notification identifier
    - `type` (string): Notification type
    - `title` (string): Notification title
    - `message` (string): Notification message
    - `isRead` (boolean): Read status
    - `createdAt` (datetime): Creation timestamp
    - `relatedEntityId` (string, optional): Related entity identifier
  - `unreadCount` (number): Count of unread notifications
  - `totalCount` (number): Total notifications
- **Access Tier / Permissions:** All authenticated users (Tier 1A-6)
- **Validation Rules:**
  - User can only see own notifications
  - Real-time delivery via WebSocket

---

## 3. Assessment Module

### 3.1 Create Assessment
- **Endpoint:** `POST /api/assessments`
- **HTTP Method:** POST
- **Purpose:** Create new assessment
- **Request Fields:**
  - `clientId` (string, required): Client identifier
  - `lifeStage` (string, required): Life stage classification
  - `templateId` (string, optional): Assessment template identifier
- **Response Fields:**
  - `assessmentId` (string): Created assessment identifier
  - `clientId` (string): Client identifier
  - `status` (string): Assessment status (draft)
  - `createdAt` (datetime): Creation timestamp
  - `createdBy` (string): User who created assessment
- **Access Tier / Permissions:** Tier 1A, 2A, 3, 4, 6
- **Validation Rules:**
  - Client must exist
  - Life stage required and must be valid
  - Template must exist if provided
  - Access logged

### 3.2 Get Assessment
- **Endpoint:** `GET /api/assessments/{assessmentId}`
- **HTTP Method:** GET
- **Purpose:** Retrieve assessment details
- **Request Fields:**
  - `assessmentId` (path parameter, required): Assessment identifier
- **Response Fields:**
  - `assessmentId` (string): Assessment identifier
  - `clientId` (string): Client identifier
  - `status` (string): Current status (draft, submitted, completed)
  - `lifeStage` (string): Life stage
  - `sections` (array): Assessment sections with questions
  - `responses` (object): Submitted responses
  - `createdAt` (datetime): Creation timestamp
  - `updatedAt` (datetime): Last update timestamp
  - `createdBy` (string): Created by user
- **Access Tier / Permissions:** Tier 1A-6 (tier-based filtering)
- **Validation Rules:**
  - Assessment must exist
  - Tier-based access control
  - Contractor (Tier 1A) sees only own assessments
  - Access logged

### 3.3 Update Assessment
- **Endpoint:** `PUT /api/assessments/{assessmentId}`
- **HTTP Method:** PUT
- **Purpose:** Update assessment data
- **Request Fields:**
  - `sections` (object, optional): Updated sections
  - `responses` (object, optional): Submitted responses
  - `status` (string, optional): Assessment status
- **Response Fields:**
  - `assessmentId` (string): Assessment identifier
  - `status` (string): Updated status
  - `updatedAt` (datetime): Update timestamp
  - `version` (number): Version number
- **Access Tier / Permissions:** Tier 1A, 2A, 3, 4, 6
- **Validation Rules:**
  - Can only update draft assessments
  - Autosave every 30 seconds
  - Mandatory field validation required before submission
  - Changes tracked for audit

### 3.4 Delete Assessment
- **Endpoint:** `DELETE /api/assessments/{assessmentId}`
- **HTTP Method:** DELETE
- **Purpose:** Delete draft or soft-delete completed assessment
- **Request Fields:**
  - `assessmentId` (path parameter, required): Assessment identifier
- **Response Fields:**
  - `success` (boolean): Deletion success
  - `message` (string): Confirmation message
- **Access Tier / Permissions:** Tier 1A, 2A, 3, 4, 6
- **Validation Rules:**
  - Draft can be deleted (BR-ASMT-02)
  - Completed assessment soft-deleted (BR-ASMT-03)
  - Data retained for compliance

### 3.5 Save Draft
- **Endpoint:** `POST /api/assessments/{assessmentId}/draft`
- **HTTP Method:** POST
- **Purpose:** Save assessment as draft
- **Request Fields:**
  - `sections` (object, optional): Draft sections
  - `responses` (object, optional): Draft responses
- **Response Fields:**
  - `assessmentId` (string): Assessment identifier
  - `savedAt` (datetime): Save timestamp
  - `version` (number): Draft version
- **Access Tier / Permissions:** Tier 1A, 2A, 3, 4, 6
- **Validation Rules:**
  - Draft can be saved at any time
  - No mandatory field validation required for draft
  - Automatic versioning

### 3.6 Get Assessment Questions
- **Endpoint:** `GET /api/assessments/{assessmentId}/questions`
- **HTTP Method:** GET
- **Purpose:** Retrieve questions for assessment section
- **Request Fields:**
  - `assessmentId` (path parameter, required): Assessment identifier
  - `sectionId` (query parameter, optional): Specific section filter
- **Response Fields:**
  - `questions` (array):
    - `questionId` (string): Question identifier
    - `text` (string): Question text
    - `type` (string): Question type (text, multiple-choice, likert, etc.)
    - `options` (array, optional): Multiple choice options
    - `isMandatory` (boolean): Whether answer required
    - `order` (number): Question display order
- **Access Tier / Permissions:** Tier 1A, 2A, 3, 4, 6
- **Validation Rules:**
  - Life stage determines question set dynamically
  - Non-sequential section completion allowed
  - Contextual rendering based on previous answers

### 3.7 Submit Responses
- **Endpoint:** `POST /api/assessments/{assessmentId}/responses`
- **HTTP Method:** POST
- **Purpose:** Submit question responses
- **Request Fields:**
  - `responses` (array):
    - `questionId` (string): Question identifier
    - `answer` (string/number): Answer value
    - `notes` (string, optional): Additional notes
- **Response Fields:**
  - `assessmentId` (string): Assessment identifier
  - `responsesCount` (number): Count of saved responses
  - `savedAt` (datetime): Save timestamp
- **Access Tier / Permissions:** Tier 1A, 2A, 3, 4, 6
- **Validation Rules:**
  - Response format validation based on question type
  - Non-sequential section completion allowed
  - Offline sync capability (FR3.19, Release 2)

### 3.8 Submit Likert Ratings
- **Endpoint:** `POST /api/assessments/{assessmentId}/likert-ratings`
- **HTTP Method:** POST
- **Purpose:** Submit Likert scale ratings
- **Request Fields:**
  - `ratings` (array):
    - `domainId` (string): Domain identifier
    - `rating` (number): Likert scale rating
    - `notes` (string, optional): Additional notes
- **Response Fields:**
  - `assessmentId` (string): Assessment identifier
  - `ratingsCount` (number): Count of saved ratings
  - `savedAt` (datetime): Save timestamp
- **Access Tier / Permissions:** Tier 1A, 2A, 3, 4, 6
- **Validation Rules:**
  - Rating must be within valid scale range (e.g., 1-5)
  - All domains must be rated before submission
  - Outcome tracking using Likert scales

### 3.9 Submit Attributions
- **Endpoint:** `POST /api/assessments/{assessmentId}/attributions`
- **HTTP Method:** POST
- **Purpose:** Submit attribution tracking
- **Request Fields:**
  - `attributions` (array):
    - `factor` (string): Attribution factor
    - `impact` (string): Impact description
    - `notes` (string): Additional notes
- **Response Fields:**
  - `assessmentId` (string): Assessment identifier
  - `attributionsCount` (number): Count of attributions
  - `savedAt` (datetime): Save timestamp
- **Access Tier / Permissions:** Tier 1A, 2A, 3, 4, 6
- **Validation Rules:**
  - Attribution tracking required
  - Attribution override requires rationale

### 3.10 Override Score
- **Endpoint:** `POST /api/assessments/{assessmentId}/override`
- **HTTP Method:** POST
- **Purpose:** Manually override assessment score
- **Request Fields:**
  - `score` (number, required): New score value
  - `rationale` (string, required): Reason for override
- **Response Fields:**
  - `assessmentId` (string): Assessment identifier
  - `previousScore` (number): Previous score
  - `newScore` (number): New score
  - `overriddenBy` (string): User who overrode
  - `overriddenAt` (datetime): Override timestamp
- **Access Tier / Permissions:** Tier 3, 4, 6
- **Validation Rules:**
  - Rationale required
  - Triggers approval workflow
  - Score override tracked in audit

### 3.11 Submit Assessment
- **Endpoint:** `POST /api/assessments/{assessmentId}/submit`
- **HTTP Method:** POST
- **Purpose:** Finalize and submit assessment
- **Request Fields:**
  - `signatureData` (string, optional): Digital signature (if required)
- **Response Fields:**
  - `assessmentId` (string): Assessment identifier
  - `status` (string): New status (submitted)
  - `submittedAt` (datetime): Submission timestamp
  - `workflowInstanceId` (string): Created workflow instance
- **Access Tier / Permissions:** Tier 1A, 2A, 3, 4, 6
- **Validation Rules:**
  - Mandatory fields required before submission
  - Routes to workflow engine
  - Assessment completion routes to coordinator
  - Version snapshot created on submission

### 3.12 Digital Signature
- **Endpoint:** `POST /api/assessments/{assessmentId}/sign`
- **HTTP Method:** POST
- **Purpose:** Apply digital signature
- **Request Fields:**
  - `signatureData` (string, required): Signature data
  - `certificateId` (string, required): Certificate identifier
- **Response Fields:**
  - `assessmentId` (string): Assessment identifier
  - `signedAt` (datetime): Signature timestamp
  - `signedBy` (string): Signer identifier
- **Access Tier / Permissions:** Tier 2A, 3, 4, 6
- **Validation Rules:**
  - Digital signature integration required
  - Certificate validation enforced
  - Signature timestamp recorded

### 3.13 Get Assessment Versions
- **Endpoint:** `GET /api/assessments/{assessmentId}/versions`
- **HTTP Method:** GET
- **Purpose:** Retrieve assessment version history
- **Request Fields:**
  - `assessmentId` (path parameter, required): Assessment identifier
- **Response Fields:**
  - `versions` (array):
    - `versionId` (string): Version identifier
    - `createdAt` (datetime): Creation timestamp
    - `createdBy` (string): Creator user
    - `changes` (array): Changes from previous version
- **Access Tier / Permissions:** Tier 2A-6
- **Validation Rules:**
  - Version snapshot on each submission
  - Version comparison capability

### 3.14 Sync Offline Data
- **Endpoint:** `POST /api/assessments/sync`
- **HTTP Method:** POST
- **Purpose:** Sync offline assessment data (Release 2)
- **Request Fields:**
  - `assessments` (array):
    - `assessmentId` (string): Assessment identifier
    - `sections` (object): Assessment sections
    - `responses` (object): Responses
    - `lastModified` (datetime): Last modification timestamp
- **Response Fields:**
  - `synced` (array): Successfully synced assessments
  - `conflicts` (array): Conflicting assessments
- **Access Tier / Permissions:** Tier 1A, 2A, 3, 4, 6
- **Validation Rules:**
  - Offline data sync conflict resolution (last-write-wins)
  - Conflict detection and handling

---

## 4. Indicative Range Module

### 4.1 Calculate Indicative Range
- **Endpoint:** `POST /api/indicative-ranges/calculate`
- **HTTP Method:** POST
- **Purpose:** Calculate indicative range from assessment
- **Request Fields:**
  - `assessmentId` (string, required): Assessment identifier
- **Response Fields:**
  - `rangeId` (string): Created range identifier
  - `assessmentId` (string): Associated assessment
  - `minRange` (number): Minimum range amount
  - `maxRange` (number): Maximum range amount
  - `recommendedAmount` (number): Recommended funding amount
  - `calculatedAt` (datetime): Calculation timestamp
  - `flaggedForReview` (boolean): Whether flagged by business rules
  - `flagReasons` (array): Reasons for flags
- **Access Tier / Permissions:** Tier 2B, 3, 4, 6
- **Validation Rules:**
  - Assessment must be completed
  - Business rules evaluated (BR-IR-01 to BR-IR-05)
  - Range > $105K triggers manager approval (BR-IR-01)
  - Calculation uses effective date for weightings (BR-IR-05)
  - Weighting changes don't affect historical ranges

### 4.2 Get Indicative Range
- **Endpoint:** `GET /api/indicative-ranges/{rangeId}`
- **HTTP Method:** GET
- **Purpose:** Retrieve indicative range details
- **Request Fields:**
  - `rangeId` (path parameter, required): Range identifier
- **Response Fields:**
  - `rangeId` (string): Range identifier
  - `assessmentId` (string): Assessment identifier
  - `minRange` (number): Minimum range
  - `maxRange` (number): Maximum range
  - `recommendedAmount` (number): Recommended amount
  - `attributions` (array): Range attributions
  - `servicePackages` (array): Recommended packages
  - `funderAllocations` (array): Funder allocations
  - `status` (string): Range status
  - `calculatedAt` (datetime): Calculation timestamp
- **Access Tier / Permissions:** Tier 2B-6 (tier-based filtering)
- **Validation Rules:**
  - Range must exist
  - Tier-based access control

### 4.3 Update Indicative Range
- **Endpoint:** `PUT /api/indicative-ranges/{rangeId}`
- **HTTP Method:** PUT
- **Purpose:** Update indicative range details
- **Request Fields:**
  - `minRange` (number, optional): New minimum
  - `maxRange` (number, optional): New maximum
  - `recommendedAmount` (number, optional): New recommended
  - `notes` (string, optional): Additional notes
- **Response Fields:**
  - `rangeId` (string): Range identifier
  - `updatedAt` (datetime): Update timestamp
  - `version` (number): Version number
- **Access Tier / Permissions:** Tier 2B, 3, 4, 6
- **Validation Rules:**
  - Updates tracked
  - Version controlled
  - Changes logged to audit

### 4.4 Override Range
- **Endpoint:** `POST /api/indicative-ranges/{rangeId}/override`
- **HTTP Method:** POST
- **Purpose:** Manually override calculated range
- **Request Fields:**
  - `newAmount` (number, required): New amount
  - `rationale` (string, required): Override rationale
- **Response Fields:**
  - `rangeId` (string): Range identifier
  - `previousAmount` (number): Previous amount
  - `newAmount` (number): New amount
  - `overriddenBy` (string): User who overrode
  - `overriddenAt` (datetime): Override timestamp
  - `flaggedForReview` (boolean): Automatically flagged
- **Access Tier / Permissions:** Tier 3, 4, 6
- **Validation Rules:**
  - Rationale required
  - Triggers approval workflow (BR-IR-03)
  - Manual override triggers approval

### 4.5 Get Attributions
- **Endpoint:** `GET /api/indicative-ranges/{rangeId}/attributions`
- **HTTP Method:** GET
- **Purpose:** Retrieve range attributions
- **Request Fields:**
  - `rangeId` (path parameter, required): Range identifier
- **Response Fields:**
  - `attributions` (array):
    - `attributionId` (string): Attribution identifier
    - `factor` (string): Attribution factor
    - `weight` (number): Weight percentage
    - `impact` (string): Impact description
    - `notes` (string): Additional notes
- **Access Tier / Permissions:** Tier 2B-6
- **Validation Rules:**
  - Attribution breakdown for transparency
  - Weight values must sum to 100%

### 4.6 Update Attributions
- **Endpoint:** `PUT /api/indicative-ranges/{rangeId}/attributions`
- **HTTP Method:** PUT
- **Purpose:** Update attribution weightings
- **Request Fields:**
  - `attributions` (array):
    - `attributionId` (string): Attribution identifier
    - `weight` (number): New weight
    - `notes` (string): Update notes
- **Response Fields:**
  - `rangeId` (string): Range identifier
  - `attributionsUpdated` (number): Count updated
  - `recalculationRequired` (boolean): Recalculation needed
- **Access Tier / Permissions:** Tier 3, 4, 6
- **Validation Rules:**
  - Attribution override requires rationale
  - Weights must sum to 100%
  - Changes tracked

### 4.7 Get Service Packages
- **Endpoint:** `GET /api/indicative-ranges/{rangeId}/service-packages`
- **HTTP Method:** GET
- **Purpose:** Get recommended service packages
- **Request Fields:**
  - `rangeId` (path parameter, required): Range identifier
- **Response Fields:**
  - `servicePackages` (array):
    - `packageId` (string): Package identifier
    - `name` (string): Package name
    - `description` (string): Package description
    - `estimatedCost` (number): Estimated cost
    - `criteria` (array): Matching criteria
- **Access Tier / Permissions:** Tier 2B-6
- **Validation Rules:**
  - Recommendations based on criteria matching
  - Service package selection tracked

### 4.8 Submit Funder Allocations
- **Endpoint:** `POST /api/indicative-ranges/{rangeId}/funder-allocations`
- **HTTP Method:** POST
- **Purpose:** Allocate funding across multiple funders
- **Request Fields:**
  - `allocations` (array):
    - `funderId` (string): Funder identifier
    - `amount` (number): Allocated amount
    - `percentage` (number): Allocation percentage
- **Response Fields:**
  - `rangeId` (string): Range identifier
  - `allocations` (array): Updated allocations
  - `flaggedForReview` (boolean): Flagged if multi-funder
- **Access Tier / Permissions:** Tier 2B, 3, 4, 6
- **Validation Rules:**
  - Multi-funder allocation triggers approval (BR-IR-02)
  - Total must equal range amount
  - Percentages must sum to 100%

### 4.9 Submit Tool Reliability
- **Endpoint:** `POST /api/indicative-ranges/{rangeId}/tool-reliability`
- **HTTP Method:** POST
- **Purpose:** Capture tool reliability assessment
- **Request Fields:**
  - `reliabilityScore` (number, required): Reliability score (0-100)
  - `confidence` (number, required): Confidence level (0-100)
  - `notes` (string, optional): Reliability notes
- **Response Fields:**
  - `rangeId` (string): Range identifier
  - `reliabilityScore` (number): Recorded score
  - `submittedAt` (datetime): Submission timestamp
- **Access Tier / Permissions:** Tier 2B, 3, 4, 6
- **Validation Rules:**
  - Reliability score impacts recommendations
  - Confidence level validation

### 4.10 Submit for Approval
- **Endpoint:** `POST /api/indicative-ranges/{rangeId}/submit-approval`
- **HTTP Method:** POST
- **Purpose:** Submit range for manager approval
- **Request Fields:**
  - `notes` (string, optional): Submission notes
- **Response Fields:**
  - `rangeId` (string): Range identifier
  - `workflowInstanceId` (string): Workflow instance
  - `approvalQueueId` (string): Approval queue entry
  - `submittedAt` (datetime): Submission timestamp
- **Access Tier / Permissions:** Tier 2B, 3, 4
- **Validation Rules:**
  - Automatically submitted if flagged by business rules
  - Manager (Tier 4) approval required for flagged items

### 4.11 Get Range Document
- **Endpoint:** `GET /api/indicative-ranges/{rangeId}/document`
- **HTTP Method:** GET
- **Purpose:** Generate printable range document
- **Request Fields:**
  - `rangeId` (path parameter, required): Range identifier
- **Response Fields:**
  - Binary PDF file
- **Access Tier / Permissions:** Tier 2B-6
- **Validation Rules:**
  - PDF generated on-demand
  - Printable document generation

---

# OBIR API Surface Specification - Part 2 (Modules 5-14)

## 5. MyDSS Funding Plan Module

### 5.1 Create Funding Plan
- **Endpoint:** `POST /api/funding-plans`
- **HTTP Method:** POST
- **Purpose:** Create new funding plan
- **Request Fields:**
  - `clientId` (string, required): Client identifier
  - `indicativeRangeId` (string, optional): Associated indicative range
  - `templateId` (string, optional): Plan template identifier
- **Response Fields:**
  - `planId` (string): Created plan identifier
  - `clientId` (string): Client identifier
  - `status` (string): Plan status (draft)
  - `createdAt` (datetime): Creation timestamp
  - `createdBy` (string): Creator user
- **Access Tier / Permissions:** Tier 2A, 2B, 3, 4, 6
- **Validation Rules:**
  - Pre-populate from approved indicative range if provided
  - Client must exist
  - Plan state: Draft → Shared → Approved

### 5.2 Get Funding Plan
- **Endpoint:** `GET /api/funding-plans/{planId}`
- **HTTP Method:** GET
- **Purpose:** Retrieve funding plan details
- **Request Fields:**
  - `planId` (path parameter, required): Plan identifier
- **Response Fields:**
  - `planId` (string): Plan identifier
  - `clientId` (string): Client identifier
  - `indicativeRangeId` (string): Associated range
  - `items` (array): Plan items
  - `collaborators` (array): Sharing/collaboration info
  - `status` (string): Current status
  - `createdAt` (datetime): Creation timestamp
  - `updatedAt` (datetime): Last update timestamp
- **Access Tier / Permissions:** Tier 1B-6 (tier-based filtering)
- **Validation Rules:**
  - Plan must exist
  - Tier-based access control
  - Provider (Tier 1B) can only see designated sections (Release 2)
  - Access logs for shared plans

### 5.3 Update Funding Plan
- **Endpoint:** `PUT /api/funding-plans/{planId}`
- **HTTP Method:** PUT
- **Purpose:** Update funding plan
- **Request Fields:**
  - `items` (array, optional): Plan items
  - `notes` (string, optional): Plan notes
  - `status` (string, optional): Plan status
- **Response Fields:**
  - `planId` (string): Plan identifier
  - `updatedAt` (datetime): Update timestamp
  - `version` (number): Version number
- **Access Tier / Permissions:** Tier 1B, 2A, 2B, 3, 4, 6
- **Validation Rules:**
  - Provider (1B) can only edit designated sections (Release 2)
  - Version snapshot on each save
  - Changes tracked

### 5.4 Save Draft
- **Endpoint:** `POST /api/funding-plans/{planId}/draft`
- **HTTP Method:** POST
- **Purpose:** Save plan as draft
- **Request Fields:**
  - `items` (array): Plan items
  - `notes` (string, optional): Plan notes
- **Response Fields:**
  - `planId` (string): Plan identifier
  - `savedAt` (datetime): Save timestamp
- **Access Tier / Permissions:** Tier 1B, 2A, 2B, 3, 4, 6
- **Validation Rules:**
  - Draft can be saved at any time
  - No mandatory field validation required for draft

### 5.5 Add Plan Item
- **Endpoint:** `POST /api/funding-plans/{planId}/items`
- **HTTP Method:** POST
- **Purpose:** Add item to funding plan
- **Request Fields:**
  - `purpose` (string, required): Item purpose
  - `support` (string, required): Support description
  - `cost` (number, required): Item cost
  - `quantity` (number, optional): Quantity
  - `frequency` (string, optional): Frequency (one-time, weekly, monthly, etc.)
- **Response Fields:**
  - `itemId` (string): Created item identifier
  - `planId` (string): Plan identifier
  - `createdAt` (datetime): Creation timestamp
- **Access Tier / Permissions:** Tier 1B, 2A, 2B, 3, 4, 6
- **Validation Rules:**
  - Purpose-support-cost format enforced
  - Table structure: purpose-support-cost
  - Cost validation

### 5.6 Update Plan Item
- **Endpoint:** `PUT /api/funding-plans/{planId}/items/{itemId}`
- **HTTP Method:** PUT
- **Purpose:** Update plan item
- **Request Fields:**
  - `purpose` (string, optional): Updated purpose
  - `support` (string, optional): Updated support
  - `cost` (number, optional): Updated cost
  - `quantity` (number, optional): Updated quantity
  - `frequency` (string, optional): Updated frequency
- **Response Fields:**
  - `itemId` (string): Item identifier
  - `updatedAt` (datetime): Update timestamp
- **Access Tier / Permissions:** Tier 1B, 2A, 2B, 3, 4, 6
- **Validation Rules:**
  - Item must exist in plan
  - Cost validation

### 5.7 Delete Plan Item
- **Endpoint:** `DELETE /api/funding-plans/{planId}/items/{itemId}`
- **HTTP Method:** DELETE
- **Purpose:** Remove item from plan
- **Request Fields:**
  - `planId` (path parameter, required): Plan identifier
  - `itemId` (path parameter, required): Item identifier
- **Response Fields:**
  - `success` (boolean): Deletion success
  - `message` (string): Confirmation
- **Access Tier / Permissions:** Tier 1B, 2A, 2B, 3, 4, 6
- **Validation Rules:**
  - Item must exist
  - Plan must not be finalized

### 5.8 Share Plan
- **Endpoint:** `POST /api/funding-plans/{planId}/share`
- **HTTP Method:** POST
- **Purpose:** Share plan with provider for collaboration (Release 2)
- **Request Fields:**
  - `providerUserId` (string, required): Provider user identifier
  - `sections` (array, optional): Specific sections to share
  - `permissions` (array, optional): Permission types (view, edit)
- **Response Fields:**
  - `planId` (string): Plan identifier
  - `sharedWith` (string): Recipient user
  - `sharedAt` (datetime): Share timestamp
  - `accessToken` (string): Shared access token
- **Access Tier / Permissions:** Tier 2A, 2B, 3, 4, 6
- **Validation Rules:**
  - Collaboration requires share action first
  - Provider (Tier 1B) can only edit designated sections

### 5.9 Collaborate on Plan
- **Endpoint:** `PUT /api/funding-plans/{planId}/collaborate`
- **HTTP Method:** PUT
- **Purpose:** Provider updates to shared plan (Release 2)
- **Request Fields:**
  - `items` (array, optional): Updated items
  - `notes` (string, optional): Collaboration notes
- **Response Fields:**
  - `planId` (string): Plan identifier
  - `updatedAt` (datetime): Update timestamp
  - `updatedBy` (string): User who updated
- **Access Tier / Permissions:** Tier 1B (shared plans only)
- **Validation Rules:**
  - Provider can only edit designated sections
  - Multiple providers can collaborate simultaneously
  - Changes tracked with user info

### 5.10 Finalize Plan
- **Endpoint:** `POST /api/funding-plans/{planId}/finalize`
- **HTTP Method:** POST
- **Purpose:** Submit plan for final approval
- **Request Fields:**
  - `signatureData` (string, required): Digital signature
- **Response Fields:**
  - `planId` (string): Plan identifier
  - `status` (string): New status (finalized)
  - `finalizedAt` (datetime): Finalization timestamp
  - `workflowInstanceId` (string): Workflow instance
- **Access Tier / Permissions:** Tier 2A, 2B, 3, 4, 6
- **Validation Rules:**
  - Digital signature required
  - Routes to approval workflow
  - Plan state: Draft → Shared → Approved

### 5.11 Download Plan
- **Endpoint:** `GET /api/funding-plans/{planId}/download`
- **HTTP Method:** GET
- **Purpose:** Download plan as PDF
- **Request Fields:**
  - `planId` (path parameter, required): Plan identifier
- **Response Fields:**
  - Binary PDF file
- **Access Tier / Permissions:** Tier 1B-6
- **Validation Rules:**
  - PDF generated with all items
  - Digital signatures included
  - Access logged

### 5.12 Get Plan Versions
- **Endpoint:** `GET /api/funding-plans/{planId}/versions`
- **HTTP Method:** GET
- **Purpose:** Retrieve plan version history
- **Request Fields:**
  - `planId` (path parameter, required): Plan identifier
- **Response Fields:**
  - `versions` (array):
    - `versionId` (string): Version identifier
    - `createdAt` (datetime): Creation timestamp
    - `createdBy` (string): Creator user
    - `changes` (array): Changes from previous
- **Access Tier / Permissions:** Tier 2A-6
- **Validation Rules:**
  - Version snapshot on each save
  - Full version history retained

---

## 6. Review & Reassessment Module

### 6.1 Get Due Reassessments
- **Endpoint:** `GET /api/reassessments/due`
- **HTTP Method:** GET
- **Purpose:** Retrieve reassessments due for review
- **Request Fields:**
  - `dueDate` (query parameter, optional): Filter by due date
  - `page` (query parameter, optional): Page number
  - `pageSize` (query parameter, optional): Items per page
- **Response Fields:**
  - `reassessments` (array):
    - `clientId` (string): Client identifier
    - `clientName` (string): Client name
    - `lastAssessmentDate` (datetime): Last assessment
    - `nextDueDate` (datetime): Next due date
    - `assignedUser` (string): Assigned user
  - `totalCount` (number): Total due
- **Access Tier / Permissions:** Tier 2A-6
- **Validation Rules:**
  - Tier-based filtering
  - Due indicators on dashboard
  - Pagination

### 6.2 Get Assessment History
- **Endpoint:** `GET /api/assessments/{assessmentId}/history`
- **HTTP Method:** GET
- **Purpose:** Retrieve historical assessment versions
- **Request Fields:**
  - `assessmentId` (path parameter, required): Assessment identifier
- **Response Fields:**
  - `assessments` (array):
    - `versionId` (string): Version identifier
    - `assessmentDate` (datetime): Assessment date
    - `status` (string): Status
    - `createdBy` (string): Creator
    - `indicativeRange` (object): Associated range
- **Access Tier / Permissions:** Tier 2A-6
- **Validation Rules:**
  - Full assessment history preserved
  - Historical data immutable

### 6.3 Compare Assessment Versions
- **Endpoint:** `GET /api/assessments/{assessmentId}/compare?version1={v1}&version2={v2}`
- **HTTP Method:** GET
- **Purpose:** Compare two assessment versions
- **Request Fields:**
  - `assessmentId` (path parameter, required): Assessment identifier
  - `version1` (query parameter, required): First version ID
  - `version2` (query parameter, required): Second version ID
- **Response Fields:**
  - `differences` (array):
    - `field` (string): Field name
    - `version1Value` (any): Version 1 value
    - `version2Value` (any): Version 2 value
    - `changeType` (string): Added, removed, modified
  - `summary` (object): Change summary
- **Access Tier / Permissions:** Tier 2A-6
- **Validation Rules:**
  - Both versions must exist
  - Comparison shows changes only
  - Visual diff capability

### 6.4 Create Reassessment
- **Endpoint:** `POST /api/reassessments`
- **HTTP Method:** POST
- **Purpose:** Initiate new reassessment
- **Request Fields:**
  - `clientId` (string, required): Client identifier
  - `previousAssessmentId` (string, required): Previous assessment
  - `reason` (string, required): Reassessment reason
- **Response Fields:**
  - `reassessmentId` (string): Created reassessment ID
  - `clientId` (string): Client identifier
  - `createdAt` (datetime): Creation timestamp
  - `workflowInstanceId` (string): Workflow instance
- **Access Tier / Permissions:** Tier 2A, 3, 4, 6
- **Validation Rules:**
  - Follows standard assessment flow
  - Previous range preserved (BR-IR-05)
  - Reason required

### 6.5 Submit Outcomes
- **Endpoint:** `POST /api/reassessments/{reassessmentId}/outcomes`
- **HTTP Method:** POST
- **Purpose:** Record reassessment outcomes
- **Request Fields:**
  - `outcomes` (array):
    - `domainId` (string): Domain identifier
    - `likertRating` (number): Likert rating
    - `impact` (string): Impact description
    - `notes` (string, optional): Additional notes
- **Response Fields:**
  - `reassessmentId` (string): Reassessment identifier
  - `outcomesRecorded` (number): Count recorded
  - `submittedAt` (datetime): Submission timestamp
- **Access Tier / Permissions:** Tier 2A, 3, 4, 6
- **Validation Rules:**
  - Outcome tracking using Likert scales
  - Impact measurement across domains
  - All domains required

### 6.6 Get Reassessment Triggers
- **Endpoint:** `GET /api/reassessments/triggers`
- **HTTP Method:** GET
- **Purpose:** Retrieve reassessment trigger events
- **Request Fields:**
  - `clientId` (query parameter, optional): Client filter
  - `dateFrom` (query parameter, optional): Start date
  - `dateTo` (query parameter, optional): End date
- **Response Fields:**
  - `triggers` (array):
    - `triggerId` (string): Trigger identifier
    - `clientId` (string): Client identifier
    - `triggerType` (string): Trigger type
    - `triggerDate` (datetime): Trigger date
    - `source` (string): Trigger source
    - `status` (string): Current status
- **Access Tier / Permissions:** Tier 2A-6
- **Validation Rules:**
  - Manual in Release 1
  - Socrates integration in Release 3
  - Automated triggers supported

### 6.7 Socrates Trigger Webhook
- **Endpoint:** `POST /api/reassessments/triggers`
- **HTTP Method:** POST
- **Purpose:** Receive automated trigger from Socrates (Release 3)
- **Request Fields:**
  - `clientId` (string, required): Client identifier
  - `nhi` (string, required): NHI number
  - `triggerType` (string, required): Trigger type
  - `triggerDate` (datetime, required): Trigger date
  - `metadata` (object, optional): Additional metadata
- **Response Fields:**
  - `triggerId` (string): Created trigger ID
  - `reassessmentId` (string, optional): Created reassessment
  - `acknowledged` (boolean): Acknowledgment status
- **Access Tier / Permissions:** System (Socrates webhook)
- **Validation Rules:**
  - Webhook authentication required
  - Creates reassessment task
  - Trigger notifications generated

---

## 7. Reporting & Analytics Module

### 7.1 Get Standard Report
- **Endpoint:** `GET /api/reports/standard/{reportType}`
- **HTTP Method:** GET
- **Purpose:** Generate predefined standard report
- **Request Fields:**
  - `reportType` (path parameter, required): Report type
  - `dateFrom` (query parameter, optional): Start date
  - `dateTo` (query parameter, optional): End date
  - `orgId` (query parameter, optional): Organization filter
  - `format` (query parameter, optional): Output format
- **Response Fields:**
  - Report data (JSON) or file (PDF/Excel)
- **Access Tier / Permissions:** Tier 1B-6 (tier-based filtering)
- **Validation Rules:**
  - Report types: assessments, ranges, plans, workflows, outcomes
  - Format options: PDF, Excel, CSV, JSON
  - Tier-based data access enforced

### 7.2 Create Custom Report
- **Endpoint:** `POST /api/reports/custom`
- **HTTP Method:** POST
- **Purpose:** Build custom report with filters
- **Request Fields:**
  - `name` (string, required): Report name
  - `filters` (object):
    - `entities` (array): Entity types to include
    - `dateRange` (object): Date range
    - `status` (array): Status filters
    - `orgIds` (array): Organization filters
  - `columns` (array): Columns to include
  - `groupBy` (string, optional): Grouping field
  - `sortBy` (string, optional): Sort field
- **Response Fields:**
  - `reportId` (string): Created report ID
  - `data` (array): Report data
  - `totalCount` (number): Total records
  - `generatedAt` (datetime): Generation timestamp
- **Access Tier / Permissions:** Tier 2A-6
- **Validation Rules:**
  - Tier-based data filtering
  - Custom filters within access scope
  - Pagination for large datasets

### 7.3 Export Report
- **Endpoint:** `GET /api/reports/{reportId}/export`
- **HTTP Method:** GET
- **Purpose:** Export report in specified format
- **Request Fields:**
  - `reportId` (path parameter, required): Report identifier
  - `format` (query parameter, required): Export format
- **Response Fields:**
  - Binary file (PDF, Excel, CSV, JSON)
- **Access Tier / Permissions:** Tier 1B-6
- **Validation Rules:**
  - Formats: PDF, Excel, CSV, JSON
  - Cached for performance
  - Access logged

### 7.4 Get Report Templates
- **Endpoint:** `GET /api/reports/templates`
- **HTTP Method:** GET
- **Purpose:** Retrieve available report templates
- **Request Fields:**
  - `category` (query parameter, optional): Category filter
- **Response Fields:**
  - `templates` (array):
    - `templateId` (string): Template identifier
    - `name` (string): Template name
    - `description` (string): Description
    - `category` (string): Category
    - `defaultFilters` (object): Default filters
- **Access Tier / Permissions:** Tier 1B-6
- **Validation Rules:**
  - Templates define common report structures
  - Read-only for Tier 1-5

### 7.5 Get Analytics Trends
- **Endpoint:** `GET /api/analytics/trends`
- **HTTP Method:** GET
- **Purpose:** Analyze trends over time
- **Request Fields:**
  - `metric` (query parameter, required): Metric name
  - `dateFrom` (query parameter, required): Start date
  - `dateTo` (query parameter, required): End date
  - `groupBy` (query parameter, optional): Grouping
  - `orgId` (query parameter, optional): Organization filter
- **Response Fields:**
  - `metric` (string): Metric name
  - `timeSeries` (array):
    - `date` (datetime): Data point date
    - `value` (number): Value
  - `trend` (string): Trend direction
  - `percentageChange` (number): % change
- **Access Tier / Permissions:** Tier 2A-6
- **Validation Rules:**
  - Metrics: assessments, ranges, approvals, processing times
  - Tier-based filtering
  - Date range validation

### 7.6 Get Analytics Timelines
- **Endpoint:** `GET /api/analytics/timelines`
- **HTTP Method:** GET
- **Purpose:** Track process timelines (assessment → range → plan)
- **Request Fields:**
  - `dateFrom` (query parameter, optional): Start date
  - `dateTo` (query parameter, optional): End date
  - `orgId` (query parameter, optional): Organization filter
- **Response Fields:**
  - `timelines` (array):
    - `clientId` (string): Client identifier
    - `assessmentDate` (datetime): Assessment date
    - `rangeDate` (datetime): Range date
    - `planDate` (datetime): Plan date
    - `totalDays` (number): Total days
    - `phases` (array): Phase details
- **Access Tier / Permissions:** Tier 2A-6
- **Validation Rules:**
  - Timeline metrics per FR7.7
  - Tier-based access
  - Phase tracking

### 7.7 Get Organization Metrics
- **Endpoint:** `GET /api/analytics/metrics?org={orgId}`
- **HTTP Method:** GET
- **Purpose:** Retrieve organization-specific metrics
- **Request Fields:**
  - `orgId` (query parameter, required): Organization identifier
- **Response Fields:**
  - `orgId` (string): Organization identifier
  - `assessments` (number): Assessment count
  - `ranges` (number): Range count
  - `plans` (number): Plan count
  - `averageProcessingTime` (number): Avg processing time
  - `approvalRate` (number): Approval rate percentage
  - `caseload` (number): Current caseload
- **Access Tier / Permissions:** Tier 2A-6 (own org); Tier 5-6 (all orgs)
- **Validation Rules:**
  - Tier 2-4 limited to own org
  - Tier 5-6 cross-org access
  - Data aggregation efficient

### 7.8 BI Data API
- **Endpoint:** `GET /api/bi/data`
- **HTTP Method:** GET
- **Purpose:** Expose data for BI tools via OData/GraphQL (Release 2)
- **Request Fields:**
  - OData query parameters or GraphQL query
- **Response Fields:**
  - Structured data per OData/GraphQL spec
- **Access Tier / Permissions:** Tier 5-6 with API key
- **Validation Rules:**
  - Rate limiting enforced
  - Tier-based data exposure
  - BI tool authentication required

### 7.9 Export to Snowflake
- **Endpoint:** `POST /api/exports/snowflake`
- **HTTP Method:** POST
- **Purpose:** Trigger data export to DSS Snowflake
- **Request Fields:**
  - `entities` (array, required): Entity types to export
  - `dateFrom` (datetime, optional): Start date
  - `dateTo` (datetime, optional): End date
- **Response Fields:**
  - `exportId` (string): Export job identifier
  - `status` (string): Job status
  - `recordCount` (number): Records exported
  - `scheduledAt` (datetime): Schedule timestamp
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Scheduled exports (nightly/weekly)
  - Manual trigger available
  - Data pipeline integration

### 7.10 Get Self-Service Dashboard
- **Endpoint:** `GET /api/dashboards/self-service`
- **HTTP Method:** GET
- **Purpose:** Retrieve custom dashboard configuration (Release 2)
- **Request Fields:**
  - `dashboardId` (query parameter, optional): Dashboard identifier
- **Response Fields:**
  - `dashboardId` (string): Dashboard identifier
  - `widgets` (array):
    - `type` (string): Widget type
    - `config` (object): Widget configuration
    - `position` (object): Position on dashboard
  - `layout` (object): Layout configuration
- **Access Tier / Permissions:** Tier 2A-6
- **Validation Rules:**
  - User-defined dashboard widgets
  - Tier-based data filtering
  - Widget customization

---

## 8. System Administration Module

### 8.1 Get Weightings
- **Endpoint:** `GET /api/admin/weightings`
- **HTTP Method:** GET
- **Purpose:** Retrieve calculation weightings
- **Request Fields:**
  - `effectiveDate` (query parameter, optional): Effective date
  - `includeHistory` (query parameter, optional): Include historical
- **Response Fields:**
  - `weightings` (array):
    - `weightingId` (string): Weighting identifier
    - `name` (string): Weighting name
    - `value` (number): Weight value
    - `effectiveDate` (datetime): Effective date
    - `category` (string): Category
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Current and historical weightings
  - Effective date tracking
  - Read-only for non-admin

### 8.2 Update Weighting
- **Endpoint:** `PUT /api/admin/weightings/{weightingId}`
- **HTTP Method:** PUT
- **Purpose:** Modify calculation weighting
- **Request Fields:**
  - `value` (number, required): New value
  - `effectiveDate` (datetime, required): Effective date
  - `reason` (string, required): Change reason
- **Response Fields:**
  - `weightingId` (string): Weighting identifier
  - `previousValue` (number): Previous value
  - `newValue` (number): New value
  - `effectiveDate` (datetime): Effective date
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Effective date determines usage
  - Historical ranges not affected (BR-IR-05)
  - Reason required for audit

### 8.3 Create Weighting
- **Endpoint:** `POST /api/admin/weightings`
- **HTTP Method:** POST
- **Purpose:** Add new weighting parameter
- **Request Fields:**
  - `name` (string, required): Weighting name
  - `value` (number, required): Weight value
  - `category` (string, required): Category
  - `effectiveDate` (datetime, required): Effective date
- **Response Fields:**
  - `weightingId` (string): Created identifier
  - `name` (string): Weighting name
  - `value` (number): Value
  - `effectiveDate` (datetime): Effective date
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Name must be unique within category
  - Value validation
  - Effective date required

### 8.4 Get Business Rules
- **Endpoint:** `GET /api/admin/business-rules`
- **HTTP Method:** GET
- **Purpose:** Retrieve business rule configurations
- **Request Fields:**
  - `category` (query parameter, optional): Category filter
  - `active` (query parameter, optional): Active status filter
- **Response Fields:**
  - `rules` (array):
    - `ruleId` (string): Rule identifier
    - `name` (string): Rule name
    - `category` (string): Category
    - `condition` (string): Condition logic
    - `action` (string): Action to take
    - `isActive` (boolean): Active status
    - `priority` (number): Execution priority
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - All business rules (BR-IR-01 to BR-ASMT-03)
  - Priority determines execution order
  - Active/inactive status

### 8.5 Update Business Rule
- **Endpoint:** `PUT /api/admin/business-rules/{ruleId}`
- **HTTP Method:** PUT
- **Purpose:** Modify business rule
- **Request Fields:**
  - `condition` (string, optional): New condition
  - `action` (string, optional): New action
  - `isActive` (boolean, optional): Active status
  - `priority` (number, optional): New priority
  - `reason` (string, required): Change reason
- **Response Fields:**
  - `ruleId` (string): Rule identifier
  - `version` (number): Rule version
  - `updatedAt` (datetime): Update timestamp
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Rule versioning on changes
  - Reason required for audit
  - Active status control

### 8.6 Create Business Rule
- **Endpoint:** `POST /api/admin/business-rules`
- **HTTP Method:** POST
- **Purpose:** Add new business rule
- **Request Fields:**
  - `name` (string, required): Rule name
  - `category` (string, required): Category
  - `condition` (string, required): Condition logic
  - `action` (string, required): Action
  - `priority` (number, required): Priority
  - `isActive` (boolean, required): Initial status
- **Response Fields:**
  - `ruleId` (string): Created rule identifier
  - `name` (string): Rule name
  - `createdAt` (datetime): Creation timestamp
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Priority determines execution order
  - Condition and action validation
  - Active status control

### 8.7 Get Workflows
- **Endpoint:** `GET /api/admin/workflows`
- **HTTP Method:** GET
- **Purpose:** Retrieve workflow definitions
- **Request Fields:**
  - `type` (query parameter, optional): Workflow type filter
  - `active` (query parameter, optional): Active status filter
- **Response Fields:**
  - `workflows` (array):
    - `workflowId` (string): Workflow identifier
    - `name` (string): Workflow name
    - `type` (string): Workflow type
    - `steps` (array): Workflow steps
    - `isActive` (boolean): Active status
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - All workflow definitions
  - Step sequencing
  - Active/inactive status

### 8.8 Update Workflow
- **Endpoint:** `PUT /api/admin/workflows/{workflowId}`
- **HTTP Method:** PUT
- **Purpose:** Modify workflow definition
- **Request Fields:**
  - `steps` (array, optional): Updated steps
  - `isActive` (boolean, optional): Active status
  - `reason` (string, required): Change reason
- **Response Fields:**
  - `workflowId` (string): Workflow identifier
  - `version` (number): Version number
  - `updatedAt` (datetime): Update timestamp
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Changes don't affect in-progress instances
  - Reason required for audit
  - Version control

### 8.9 Create User
- **Endpoint:** `POST /api/admin/users`
- **HTTP Method:** POST
- **Purpose:** Create user account (admin interface)
- **Request Fields:**
  - `username` (string, required): Username
  - `email` (string, required): Email
  - `password` (string, required): Initial password
  - `firstName` (string, required): First name
  - `lastName` (string, required): Last name
  - `tier` (string, required): Access tier
  - `organizationId` (string, required): Organization
- **Response Fields:**
  - `userId` (string): Created user ID
  - `username` (string): Username
  - `tier` (string): Tier
  - `organizationId` (string): Organization
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Can only create Tier 1-4 users
  - Unique username and email
  - Password complexity enforced

### 8.10 Update User Organization
- **Endpoint:** `PUT /api/admin/users/{userId}/organization`
- **HTTP Method:** PUT
- **Purpose:** Transfer user to different organization
- **Request Fields:**
  - `organizationId` (string, required): Target organization
  - `effectiveDate` (datetime, required): Effective date
  - `reason` (string, required): Transfer reason
- **Response Fields:**
  - `userId` (string): User identifier
  - `previousOrg` (string): Previous organization
  - `newOrg` (string): New organization
  - `effectiveDate` (datetime): Effective date
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Full audit trail (FR8.2)
  - Effective immediately
  - Reason required

### 8.11 Update User Tier
- **Endpoint:** `PUT /api/admin/users/{userId}/tier`
- **HTTP Method:** PUT
- **Purpose:** Change user access tier
- **Request Fields:**
  - `tier` (string, required): New tier
  - `reason` (string, required): Change reason
- **Response Fields:**
  - `userId` (string): User identifier
  - `previousTier` (string): Previous tier
  - `newTier` (string): New tier
  - `effectiveDate` (datetime): Effective date
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Can only modify Tier 1-4 users
  - Effective immediately
  - Reason required for audit

### 8.12 Get Life Stages
- **Endpoint:** `GET /api/admin/life-stages`
- **HTTP Method:** GET
- **Purpose:** Retrieve life stage configurations
- **Request Fields:** None
- **Response Fields:**
  - `lifeStages` (array):
    - `lifeStageId` (string): Life stage identifier
    - `name` (string): Life stage name
    - `description` (string): Description
    - `questionTemplates` (array): Associated questions
    - `isActive` (boolean): Active status
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Life stages determine assessment questions
  - Active/inactive status

### 8.13 Create Life Stage
- **Endpoint:** `POST /api/admin/life-stages`
- **HTTP Method:** POST
- **Purpose:** Add new life stage without development (FR8.15)
- **Request Fields:**
  - `name` (string, required): Life stage name
  - `description` (string, required): Description
  - `questionTemplates` (array, required): Question templates
- **Response Fields:**
  - `lifeStageId` (string): Created identifier
  - `name` (string): Life stage name
  - `createdAt` (datetime): Creation timestamp
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Life stage additions without code changes
  - Question template validation

### 8.14 Get Audit Logs
- **Endpoint:** `GET /api/admin/audit-logs`
- **HTTP Method:** GET
- **Purpose:** View audit trail
- **Request Fields:**
  - `userId` (query parameter, optional): User filter
  - `entityType` (query parameter, optional): Entity type filter
  - `entityId` (query parameter, optional): Entity ID filter
  - `dateFrom` (query parameter, optional): Start date
  - `dateTo` (query parameter, optional): End date
  - `page` (query parameter, optional): Page number
  - `pageSize` (query parameter, optional): Items per page
- **Response Fields:**
  - `logs` (array):
    - `logId` (string): Log identifier
    - `timestamp` (datetime): Log timestamp
    - `userId` (string): User ID
    - `action` (string): Action performed
    - `entityType` (string): Entity type
    - `entityId` (string): Entity ID
    - `changes` (array): Changes made
    - `ipAddress` (string): IP address
  - `totalCount` (number): Total logs
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Immutable logs
  - 7-year retention
  - PII encrypted
  - Full audit trail

### 8.15 Transfer Client
- **Endpoint:** `POST /api/admin/clients/{clientId}/transfer`
- **HTTP Method:** POST
- **Purpose:** Transfer client between organizations
- **Request Fields:**
  - `targetOrganizationId` (string, required): Target org
  - `reason` (string, required): Transfer reason
  - `transferDate` (datetime, required): Transfer date
- **Response Fields:**
  - `transferId` (string): Transfer identifier
  - `clientId` (string): Client identifier
  - `fromOrg` (string): Source organization
  - `toOrg` (string): Target organization
  - `transferredAt` (datetime): Transfer timestamp
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Full audit trail (FR8.2)
  - Includes assessment history
  - Client state transition

### 8.16 Get System Config
- **Endpoint:** `GET /api/admin/config`
- **HTTP Method:** GET
- **Purpose:** Retrieve system configuration
- **Request Fields:**
  - `category` (query parameter, optional): Category filter
- **Response Fields:**
  - `config` (array):
    - `key` (string): Config key
    - `value` (any): Config value
    - `category` (string): Category
    - `description` (string): Description
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - System-wide configuration
  - Category-based organization

### 8.17 Update System Config
- **Endpoint:** `PUT /api/admin/config`
- **HTTP Method:** PUT
- **Purpose:** Modify system configuration
- **Request Fields:**
  - `key` (string, required): Config key
  - `value` (any, required): New value
  - `reason` (string, required): Change reason
- **Response Fields:**
  - `key` (string): Config key
  - `previousValue` (any): Previous value
  - `newValue` (any): New value
  - `updatedAt` (datetime): Update timestamp
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Hot-reload capability
  - Reason required for audit
  - Configuration validation

---

## 9. Workflow Engine Module

### 9.1 Start Workflow
- **Endpoint:** `POST /api/workflows/start`
- **HTTP Method:** POST
- **Purpose:** Initiate new workflow instance
- **Request Fields:**
  - `workflowType` (string, required): Workflow type
  - `entityId` (string, required): Entity identifier
  - `entityType` (string, required): Entity type
  - `initiatedBy` (string, required): Initiating user
- **Response Fields:**
  - `instanceId` (string): Created instance ID
  - `workflowType` (string): Workflow type
  - `status` (string): Initial status
  - `startedAt` (datetime): Start timestamp
  - `currentStep` (string): Current step
- **Access Tier / Permissions:** System (internal)
- **Validation Rules:**
  - Creates workflow instance
  - Routes per business rules
  - State: Initiated → In Progress → Pending Approval → Approved/Rejected → Completed

### 9.2 Get Workflow Instance
- **Endpoint:** `GET /api/workflows/{instanceId}`
- **HTTP Method:** GET
- **Purpose:** Retrieve workflow instance details
- **Request Fields:**
  - `instanceId` (path parameter, required): Instance identifier
- **Response Fields:**
  - `instanceId` (string): Instance identifier
  - `workflowType` (string): Workflow type
  - `entityId` (string): Entity identifier
  - `status` (string): Current status
  - `currentStep` (string): Current step
  - `history` (array): Step history
  - `createdAt` (datetime): Creation timestamp
- **Access Tier / Permissions:** Tier 2A-6 (tier-based)
- **Validation Rules:**
  - Instance must exist
  - Tier-based access control
  - Immutable history

### 9.3 Advance Workflow
- **Endpoint:** `PUT /api/workflows/{instanceId}/advance`
- **HTTP Method:** PUT
- **Purpose:** Move workflow to next step
- **Request Fields:**
  - `action` (string, required): Action to perform
  - `notes` (string, optional): Additional notes
- **Response Fields:**
  - `instanceId` (string): Instance identifier
  - `previousStep` (string): Previous step
  - `currentStep` (string): Current step
  - `status` (string): New status
  - `timestamp` (datetime): Transition timestamp
- **Access Tier / Permissions:** System (internal) / Assigned user
- **Validation Rules:**
  - Workflow state transitions tracked
  - Step validation
  - Authorization checks

### 9.4 Get Approval Queue
- **Endpoint:** `GET /api/workflows/queue?assignedTo={userId}`
- **HTTP Method:** GET
- **Purpose:** Retrieve items pending approval
- **Request Fields:**
  - `assignedTo` (query parameter, required): Assignee user ID
  - `status` (query parameter, optional): Status filter
  - `page` (query parameter, optional): Page number
  - `pageSize` (query parameter, optional): Items per page
- **Response Fields:**
  - `items` (array):
    - `queueId` (string): Queue entry identifier
    - `instanceId` (string): Workflow instance
    - `entityType` (string): Entity type
    - `entityId` (string): Entity identifier
    - `submittedBy` (string): Submitter user
    - `submittedAt` (datetime): Submission timestamp
    - `priority` (string): Priority level
  - `totalCount` (number): Total items
- **Access Tier / Permissions:** Tier 4-6
- **Validation Rules:**
  - Filtered by tier
  - Manager (Tier 4) sees org-specific
  - Priority-based ordering

### 9.5 Approve Workflow
- **Endpoint:** `POST /api/workflows/{instanceId}/approve`
- **HTTP Method:** POST
- **Purpose:** Approve pending workflow item
- **Request Fields:**
  - `decision` (string: 'approved', required): Approval decision
  - `notes` (string, optional): Approval notes
  - `conditions` (array, optional): Approval conditions
- **Response Fields:**
  - `instanceId` (string): Instance identifier
  - `status` (string): New status (approved)
  - `approvedBy` (string): Approver user
  - `approvedAt` (datetime): Approval timestamp
  - `nextStep` (string): Next workflow step
- **Access Tier / Permissions:** Tier 4-6
- **Validation Rules:**
  - Approval decision logged (FR8.14)
  - Rationale required
  - Timestamp recorded

### 9.6 Reject Workflow
- **Endpoint:** `POST /api/workflows/{instanceId}/reject`
- **HTTP Method:** POST
- **Purpose:** Reject pending workflow item
- **Request Fields:**
  - `decision` (string: 'rejected', required): Rejection decision
  - `reason` (string, required): Rejection reason
- **Response Fields:**
  - `instanceId` (string): Instance identifier
  - `status` (string): New status (rejected)
  - `rejectedBy` (string): Rejector user
  - `rejectedAt` (datetime): Rejection timestamp
  - `returnedTo` (string): Returned to user
- **Access Tier / Permissions:** Tier 4-6
- **Validation Rules:**
  - Reason required
  - Returns to submitter
  - Decision logged

### 9.7 Get Workflow History
- **Endpoint:** `GET /api/workflows/{instanceId}/history`
- **HTTP Method:** GET
- **Purpose:** Retrieve workflow audit trail
- **Request Fields:**
  - `instanceId` (path parameter, required): Instance identifier
- **Response Fields:**
  - `history` (array):
    - `stepId` (string): Step identifier
    - `stepName` (string): Step name
    - `action` (string): Action taken
    - `user` (string): User who performed
    - `timestamp` (datetime): Action timestamp
    - `notes` (string): Step notes
- **Access Tier / Permissions:** Tier 2A-6
- **Validation Rules:**
  - Immutable workflow history
  - All steps timestamped (FR8.14)
  - Full audit trail

### 9.8 Reassign Workflow
- **Endpoint:** `POST /api/workflows/{instanceId}/reassign`
- **HTTP Method:** POST
- **Purpose:** Assign workflow to different approver
- **Request Fields:**
  - `newAssignee` (string, required): New assignee user
  - `reason` (string, required): Reassignment reason
- **Response Fields:**
  - `instanceId` (string): Instance identifier
  - `previousAssignee` (string): Previous assignee
  - `newAssignee` (string): New assignee
  - `reassignedAt` (datetime): Reassignment timestamp
- **Access Tier / Permissions:** Tier 4-6
- **Validation Rules:**
  - Can reassign within same tier/org
  - Reason required
  - Reassignment logged

### 9.9 Get Workflow Definitions
- **Endpoint:** `GET /api/workflows/definitions`
- **HTTP Method:** GET
- **Purpose:** Retrieve available workflow templates
- **Request Fields:**
  - `type` (query parameter, optional): Workflow type filter
- **Response Fields:**
  - `definitions` (array):
    - `workflowId` (string): Workflow identifier
    - `name` (string): Workflow name
    - `type` (string): Workflow type
    - `description` (string): Description
    - `steps` (array): Workflow steps
- **Access Tier / Permissions:** Tier 4-6
- **Validation Rules:**
  - Workflow templates for different processes
  - Step definitions

### 9.10 Create Workflow Definition
- **Endpoint:** `POST /api/workflows/definitions`
- **HTTP Method:** POST
- **Purpose:** Define new workflow template (admin)
- **Request Fields:**
  - `name` (string, required): Workflow name
  - `type` (string, required): Workflow type
  - `description` (string, required): Description
  - `steps` (array, required):
    - `stepName` (string): Step name
    - `assignmentRule` (string): Assignment rule
    - `action` (string): Step action
- **Response Fields:**
  - `workflowId` (string): Created workflow ID
  - `name` (string): Workflow name
  - `createdAt` (datetime): Creation timestamp
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Workflow configuration by admin
  - Step validation

---

## 10. Business Rules Engine Module

### 10.1 Get Business Rules
- **Endpoint:** `GET /api/business-rules`
- **HTTP Method:** GET
- **Purpose:** Retrieve active business rules
- **Request Fields:**
  - `category` (query parameter, optional): Category filter
  - `entityType` (query parameter, optional): Entity type filter
- **Response Fields:**
  - `rules` (array):
    - `ruleId` (string): Rule identifier
    - `name` (string): Rule name
    - `category` (string): Category
    - `condition` (string): Condition logic
    - `action` (string): Action
    - `priority` (number): Priority
    - `isActive` (boolean): Active status
- **Access Tier / Permissions:** Tier 4-6
- **Validation Rules:**
  - Only active rules returned
  - Priority determines execution

### 10.2 Evaluate Business Rules
- **Endpoint:** `POST /api/business-rules/evaluate`
- **HTTP Method:** POST
- **Purpose:** Evaluate rules against entity (internal)
- **Request Fields:**
  - `entityType` (string, required): Entity type
  - `entityId` (string, required): Entity identifier
  - `context` (object, required): Evaluation context
- **Response Fields:**
  - `triggeredRules` (array):
    - `ruleId` (string): Rule identifier
    - `ruleName` (string): Rule name
    - `action` (string): Action to take
    - `flagged` (boolean): Flagged status
  - `shouldFlag` (boolean): Overall flag status
  - `approvalRequired` (boolean): Approval needed
- **Access Tier / Permissions:** System (internal)
- **Validation Rules:**
  - Multiple rules can trigger simultaneously
  - Priority determines execution order

### 10.3 Get Business Rule
- **Endpoint:** `GET /api/business-rules/{ruleId}`
- **HTTP Method:** GET
- **Purpose:** Retrieve specific rule details
- **Request Fields:**
  - `ruleId` (path parameter, required): Rule identifier
- **Response Fields:**
  - `ruleId` (string): Rule identifier
  - `name` (string): Rule name
  - `category` (string): Category
  - `condition` (string): Condition logic
  - `action` (string): Action
  - `priority` (number): Priority
  - `isActive` (boolean): Active status
  - `effectiveDate` (datetime): Effective date
  - `version` (number): Version number
- **Access Tier / Permissions:** Tier 4-6
- **Validation Rules:**
  - Rule details for transparency

### 10.4 Get Rule Versions
- **Endpoint:** `GET /api/business-rules/{ruleId}/versions`
- **HTTP Method:** GET
- **Purpose:** Retrieve rule version history
- **Request Fields:**
  - `ruleId` (path parameter, required): Rule identifier
- **Response Fields:**
  - `versions` (array):
    - `versionId` (string): Version identifier
    - `effectiveDate` (datetime): Effective date
    - `condition` (string): Condition
    - `action` (string): Action
    - `modifiedBy` (string): Modified by user
    - `modifiedAt` (datetime): Modification timestamp
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Rule versioning for audit trail

### 10.5 Trigger Rule (Internal)
- **Endpoint:** `POST /api/business-rules/{ruleId}/trigger`
- **HTTP Method:** POST
- **Purpose:** Execute specific rule action
- **Request Fields:**
  - `entityId` (string, required): Entity identifier
  - `entityType` (string, required): Entity type
  - `context` (object, required): Execution context
- **Response Fields:**
  - `triggered` (boolean): Trigger success
  - `action` (string): Executed action
  - `result` (object): Result data
  - `logId` (string): Audit log ID
- **Access Tier / Permissions:** System (internal)
- **Validation Rules:**
  - All triggers logged with context
  - Action execution validation

---

## 11. Document Storage Module

### 11.1 Upload Document
- **Endpoint:** `POST /api/documents/upload`
- **HTTP Method:** POST
- **Purpose:** Upload document file
- **Request Fields:**
  - `file` (multipart file, required): Document file
  - `entityType` (string, required): Entity type
  - `entityId` (string, required): Entity identifier
  - `category` (string, required): Document category
  - `metadata` (object, optional): Additional metadata
- **Response Fields:**
  - `documentId` (string): Created document ID
  - `fileName` (string): Original file name
  - `fileSize` (number): File size in bytes
  - `uploadedAt` (datetime): Upload timestamp
  - `uploadedBy` (string): Uploader user
- **Access Tier / Permissions:** All authenticated (Tier 1A-6)
- **Validation Rules:**
  - File type validation
  - Size limits enforced
  - Encryption at rest (AES-256)
  - Access logged

### 11.2 Get Document
- **Endpoint:** `GET /api/documents/{documentId}`
- **HTTP Method:** GET
- **Purpose:** Retrieve document metadata
- **Request Fields:**
  - `documentId` (path parameter, required): Document identifier
- **Response Fields:**
  - `documentId` (string): Document identifier
  - `fileName` (string): File name
  - `fileSize` (number): File size
  - `mimeType` (string): MIME type
  - `entityType` (string): Entity type
  - `entityId` (string): Entity identifier
  - `uploadedAt` (datetime): Upload timestamp
  - `uploadedBy` (string): Uploader
  - `versions` (array): Version list
- **Access Tier / Permissions:** Tier-based (owner or authorized)
- **Validation Rules:**
  - Document access logged (FR8.12)
  - Tier-based access control
  - Document must exist

### 11.3 Download Document
- **Endpoint:** `GET /api/documents/{documentId}/download`
- **HTTP Method:** GET
- **Purpose:** Download document file
- **Request Fields:**
  - `documentId` (path parameter, required): Document identifier
- **Response Fields:**
  - Binary file stream
- **Access Tier / Permissions:** Tier-based (owner or authorized)
- **Validation Rules:**
  - Encryption in transit (TLS 1.2+)
  - Access logged
  - Document must exist

### 11.4 Generate PDF
- **Endpoint:** `POST /api/documents/generate-pdf`
- **HTTP Method:** POST
- **Purpose:** Generate PDF from entity data
- **Request Fields:**
  - `entityType` (string, required): Entity type
  - `entityId` (string, required): Entity identifier
  - `templateId` (string, optional): PDF template
- **Response Fields:**
  - `documentId` (string): Generated document ID
  - `fileName` (string): Generated file name
  - `generatedAt` (datetime): Generation timestamp
- **Access Tier / Permissions:** All authenticated (Tier 1A-6)
- **Validation Rules:**
  - PDF generation for assessments, ranges, plans
  - Template-based generation
  - Access logged

### 11.5 Search Documents
- **Endpoint:** `GET /api/documents/search?query={q}`
- **HTTP Method:** GET
- **Purpose:** Search documents by metadata
- **Request Fields:**
  - `query` (query parameter, required): Search query
  - `entityType` (query parameter, optional): Entity type filter
  - `dateFrom` (query parameter, optional): Start date
  - `dateTo` (query parameter, optional): End date
  - `page` (query parameter, optional): Page number
  - `pageSize` (query parameter, optional): Items per page
- **Response Fields:**
  - `documents` (array):
    - `documentId` (string): Document identifier
    - `fileName` (string): File name
    - `entityType` (string): Entity type
    - `entityId` (string): Entity identifier
    - `uploadedAt` (datetime): Upload date
    - `relevance` (number): Search relevance score
  - `totalCount` (number): Total results
- **Access Tier / Permissions:** All authenticated (tier-based filtering)
- **Validation Rules:**
  - Tier-based result filtering
  - Indexed search
  - Pagination

### 11.6 Delete Document
- **Endpoint:** `DELETE /api/documents/{documentId}`
- **HTTP Method:** DELETE
- **Purpose:** Soft delete document
- **Request Fields:**
  - `documentId` (path parameter, required): Document identifier
- **Response Fields:**
  - `success` (boolean): Deletion success
  - `deletedAt` (datetime): Deletion timestamp
- **Access Tier / Permissions:** Tier 3-6 or document owner
- **Validation Rules:**
  - Soft delete with retention period
  - Document must exist

### 11.7 Get Document Versions
- **Endpoint:** `GET /api/documents/{documentId}/versions`
- **HTTP Method:** GET
- **Purpose:** Retrieve document version history
- **Request Fields:**
  - `documentId` (path parameter, required): Document identifier
- **Response Fields:**
  - `versions` (array):
    - `versionId` (string): Version identifier
    - `uploadedAt` (datetime): Upload date
    - `uploadedBy` (string): Uploader
    - `fileSize` (number): File size
    - `changes` (array): Changes from previous
- **Access Tier / Permissions:** Tier-based (authorized users)
- **Validation Rules:**
  - All versions retained
  - Version history immutable

### 11.8 Archive Document
- **Endpoint:** `POST /api/documents/{documentId}/archive`
- **HTTP Method:** POST
- **Purpose:** Move document to cold storage
- **Request Fields:**
  - `documentId` (path parameter, required): Document identifier
- **Response Fields:**
  - `documentId` (string): Document identifier
  - `storageClass` (string): Storage tier
  - `archivedAt` (datetime): Archive timestamp
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Storage tiers: hot (<6mo), warm (6mo-3yr), cold (>3yr)
  - Archive tracking

---

## 12. Audit Logging Module

### 12.1 Create Audit Log (Internal)
- **Endpoint:** `POST /api/audit/log`
- **HTTP Method:** POST
- **Purpose:** Log audit event (internal)
- **Request Fields:**
  - `userId` (string, required): User identifier
  - `action` (string, required): Action performed
  - `entityType` (string, required): Entity type
  - `entityId` (string, required): Entity identifier
  - `changes` (object, optional):
    - `field` (string): Field name
    - `oldValue` (any): Old value
    - `newValue` (any): New value
  - `ipAddress` (string, required): IP address
  - `deviceInfo` (string, optional): Device information
- **Response Fields:**
  - `logId` (string): Created log ID
  - `timestamp` (datetime): Log timestamp
- **Access Tier / Permissions:** System (internal)
- **Validation Rules:**
  - Async logging
  - Immutable logs
  - PII encrypted
  - Centralized logging

### 12.2 Get User Audit Logs
- **Endpoint:** `GET /api/audit/logs?userId={userId}`
- **HTTP Method:** GET
- **Purpose:** Retrieve logs for specific user
- **Request Fields:**
  - `userId` (query parameter, required): User identifier
  - `dateFrom` (query parameter, optional): Start date
  - `dateTo` (query parameter, optional): End date
  - `page` (query parameter, optional): Page number
  - `pageSize` (query parameter, optional): Items per page
- **Response Fields:**
  - `logs` (array):
    - `logId` (string): Log identifier
    - `timestamp` (datetime): Timestamp
    - `action` (string): Action
    - `entityType` (string): Entity type
    - `entityId` (string): Entity ID
    - `changes` (array): Changes
    - `ipAddress` (string): IP address
  - `totalCount` (number): Total logs
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - User activity tracking
  - 7-year retention
  - Immutable logs

### 12.3 Get Entity Audit Logs
- **Endpoint:** `GET /api/audit/logs?entityType={type}&entityId={id}`
- **HTTP Method:** GET
- **Purpose:** Retrieve logs for specific entity
- **Request Fields:**
  - `entityType` (query parameter, required): Entity type
  - `entityId` (query parameter, required): Entity identifier
  - `dateFrom` (query parameter, optional): Start date
  - `dateTo` (query parameter, optional): End date
- **Response Fields:**
  - `logs` (array):
    - `logId` (string): Log identifier
    - `timestamp` (datetime): Timestamp
    - `userId` (string): User ID
    - `action` (string): Action
    - `changes` (array): Changes
    - `tier` (string): User tier
    - `org` (string): Organization
  - `totalCount` (number): Total logs
- **Access Tier / Permissions:** Tier 4-6
- **Validation Rules:**
  - Entity change history
  - All modifications logged

### 12.4 Search Audit Logs
- **Endpoint:** `GET /api/audit/logs/search`
- **HTTP Method:** GET
- **Purpose:** Search logs by criteria
- **Request Fields:**
  - `query` (query parameter, optional): Search query
  - `action` (query parameter, optional): Action filter
  - `userId` (query parameter, optional): User filter
  - `entityType` (query parameter, optional): Entity type
  - `dateFrom` (query parameter, optional): Start date
  - `dateTo` (query parameter, optional): End date
  - `page` (query parameter, optional): Page number
  - `pageSize` (query parameter, optional): Items per page
- **Response Fields:**
  - `logs` (array):
    - `logId` (string): Log identifier
    - `timestamp` (datetime): Timestamp
    - `userId` (string): User ID
    - `action` (string): Action
    - `entityType` (string): Entity type
    - `entityId` (string): Entity ID
    - `summary` (string): Change summary
  - `totalCount` (number): Total results
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Advanced search capability
  - Real-time alerting for security events
  - Pagination

### 12.5 Export Audit Logs
- **Endpoint:** `GET /api/audit/logs/export`
- **HTTP Method:** GET
- **Purpose:** Export logs for compliance/analysis
- **Request Fields:**
  - `format` (query parameter, required): Export format
  - `dateFrom` (query parameter, required): Start date
  - `dateTo` (query parameter, required): End date
  - `entityType` (query parameter, optional): Entity type filter
- **Response Fields:**
  - Binary file (CSV, JSON, Excel)
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Formats: CSV, JSON, Excel
  - PII handling in exports
  - Compliance ready

### 12.6 Get Audit Timeline
- **Endpoint:** `GET /api/audit/logs/timeline`
- **HTTP Method:** GET
- **Purpose:** Retrieve timeline of events for entity
- **Request Fields:**
  - `entityType` (query parameter, required): Entity type
  - `entityId` (query parameter, required): Entity identifier
- **Response Fields:**
  - `timeline` (array):
    - `timestamp` (datetime): Event timestamp
    - `event` (string): Event description
    - `user` (string): User who performed
    - `details` (object): Event details
  - `duration` (number): Total duration
- **Access Tier / Permissions:** Tier 4-6
- **Validation Rules:**
  - Timeline tracking (FR7.7, NFR-LOG-02)
  - Complete event history
  - Chronological order

---

## 13. Client Management Module

### 13.1 Create Client
- **Endpoint:** `POST /api/clients`
- **HTTP Method:** POST
- **Purpose:** Create new client record
- **Request Fields:**
  - `nhi` (string, required): National Health Index
  - `firstName` (string, required): First name
  - `lastName` (string, required): Last name
  - `dateOfBirth` (date, required): Date of birth
  - `contactDetails` (object, required):
    - `phone` (string): Phone number
    - `email` (string): Email address
    - `address` (string): Address
  - `organizationId` (string, required): Organization
- **Response Fields:**
  - `clientId` (string): Created client ID
  - `nhi` (string): NHI number
  - `organizationId` (string): Organization
  - `createdAt` (datetime): Creation timestamp
  - `createdBy` (string): Creator user
- **Access Tier / Permissions:** Tier 2A, 3, 4, 6
- **Validation Rules:**
  - NHI unique and validated via registry
  - PII encrypted
  - Organization must exist

### 13.2 Get Client
- **Endpoint:** `GET /api/clients/{clientId}`
- **HTTP Method:** GET
- **Purpose:** Retrieve client details
- **Request Fields:**
  - `clientId` (path parameter, required): Client identifier
- **Response Fields:**
  - `clientId` (string): Client identifier
  - `nhi` (string): NHI number
  - `firstName` (string): First name
  - `lastName` (string): Last name
  - `dateOfBirth` (date): Date of birth
  - `contactDetails` (object): Contact information
  - `status` (string): Client status
  - `organizationId` (string): Organization
  - `createdAt` (datetime): Creation date
  - `lastAssessment` (datetime): Last assessment
- **Access Tier / Permissions:** Tier 1A-6 (tier-based filtering)
- **Validation Rules:**
  - All access logged (FR8.12)
  - Org-based isolation for Tier 1A-4
  - Client must exist

### 13.3 Update Client
- **Endpoint:** `PUT /api/clients/{clientId}`
- **HTTP Method:** PUT
- **Purpose:** Update client information
- **Request Fields:**
  - `firstName` (string, optional): Updated first name
  - `lastName` (string, optional): Updated last name
  - `contactDetails` (object, optional): Updated contact
  - `status` (string, optional): Updated status
- **Response Fields:**
  - `clientId` (string): Client identifier
  - `updatedAt` (datetime): Update timestamp
  - `version` (number): Version number
- **Access Tier / Permissions:** Tier 2A, 3, 4, 6
- **Validation Rules:**
  - Changes logged
  - NHI cannot be changed
  - Version control

### 13.4 Delete Client
- **Endpoint:** `DELETE /api/clients/{clientId}`
- **HTTP Method:** DELETE
- **Purpose:** Archive client record
- **Request Fields:**
  - `clientId` (path parameter, required): Client identifier
- **Response Fields:**
  - `success` (boolean): Deletion success
  - `archivedAt` (datetime): Archive timestamp
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Soft delete
  - Client state: Active → Archived

### 13.5 Search Clients by NHI
- **Endpoint:** `GET /api/clients/search?nhi={nhi}`
- **HTTP Method:** GET
- **Purpose:** Search client by NHI within organization
- **Request Fields:**
  - `nhi` (query parameter, required): NHI number
- **Response Fields:**
  - `clientId` (string): Client identifier
  - `nhi` (string): NHI number
  - `firstName` (string): First name
  - `lastName` (string): Last name
  - `status` (string): Client status
  - `organizationId` (string): Organization
- **Access Tier / Permissions:** Tier 2A-6
- **Validation Rules:**
  - NHI validation
  - Org-scoped for Tier 2A-4
  - Case-insensitive search

### 13.6 Cross-Org Client Lookup
- **Endpoint:** `GET /api/clients/lookup-cross-org?nhi={nhi}`
- **HTTP Method:** GET
- **Purpose:** Lookup client across all organizations
- **Request Fields:**
  - `nhi` (query parameter, required): NHI number
- **Response Fields:**
  - `nhi` (string): NHI number
  - `organizationName` (string): Organization name
  - `exists` (boolean): Existence status
- **Access Tier / Permissions:** Tier 2A-6
- **Validation Rules:**
  - Returns only NHI + agency (FR1.4b)
  - No PII disclosure
  - Access logged

### 13.7 Transfer Client
- **Endpoint:** `POST /api/admin/clients/{clientId}/transfer`
- **HTTP Method:** POST
- **Purpose:** Transfer client to different organization
- **Request Fields:**
  - `targetOrganizationId` (string, required): Target org
  - `reason` (string, required): Transfer reason
  - `transferDate` (datetime, required): Transfer date
- **Response Fields:**
  - `transferId` (string): Transfer identifier
  - `clientId` (string): Client identifier
  - `fromOrg` (string): Source organization
  - `toOrg` (string): Target organization
  - `transferredAt` (datetime): Transfer timestamp
- **Access Tier / Permissions:** Tier 6 only
- **Validation Rules:**
  - Full audit trail (FR8.2)
  - Includes assessment history
  - Client state transition

### 13.8 Get Clients by Organization
- **Endpoint:** `GET /api/clients?organizationId={orgId}`
- **HTTP Method:** GET
- **Purpose:** Retrieve all clients for organization
- **Request Fields:**
  - `organizationId` (query parameter, required): Organization ID
  - `status` (query parameter, optional): Status filter
  - `page` (query parameter, optional): Page number
  - `pageSize` (query parameter, optional): Items per page
- **Response Fields:**
  - `clients` (array):
    - `clientId` (string): Client identifier
    - `nhi` (string): NHI number
    - `firstName` (string): First name
    - `lastName` (string): Last name
    - `status` (string): Client status
    - `lastAssessment` (datetime): Last assessment
  - `totalCount` (number): Total clients
- **Access Tier / Permissions:** Tier 2A-6 (own org); Tier 5-6 (all orgs)
- **Validation Rules:**
  - Tier-based filtering
  - Pagination required

---

## 14. Notification Service Module

### 14.1 Send Notification (Internal)
- **Endpoint:** `POST /api/notifications/send`
- **HTTP Method:** POST
- **Purpose:** Create and send notification (internal)
- **Request Fields:**
  - `userId` (string, required): Recipient user ID
  - `type` (string, required): Notification type
  - `title` (string, required): Notification title
  - `message` (string, required): Notification message
  - `relatedEntityType` (string, optional): Entity type
  - `relatedEntityId` (string, optional): Entity identifier
  - `channels` (array, required): Delivery channels
- **Response Fields:**
  - `notificationId` (string): Created notification ID
  - `sentAt` (datetime): Send timestamp
  - `deliveryStatus` (object): Delivery status per channel
- **Access Tier / Permissions:** System (internal)
- **Validation Rules:**
  - Channels: in-app, email, WebSocket
  - Delivery tracking
  - Retry logic

### 14.2 Get Notifications
- **Endpoint:** `GET /api/notifications`
- **HTTP Method:** GET
- **Purpose:** Retrieve user notifications
- **Request Fields:**
  - `unreadOnly` (query parameter, optional): Filter unread
  - `type` (query parameter, optional): Type filter
  - `page` (query parameter, optional): Page number
  - `pageSize` (query parameter, optional): Items per page
- **Response Fields:**
  - `notifications` (array):
    - `notificationId` (string): Notification identifier
    - `type` (string): Notification type
    - `title` (string): Title
    - `message` (string): Message
    - `isRead` (boolean): Read status
    - `createdAt` (datetime): Creation timestamp
    - `relatedEntityId` (string, optional): Entity ID
  - `unreadCount` (number): Unread count
  - `totalCount` (number): Total notifications
- **Access Tier / Permissions:** All authenticated (own notifications)
- **Validation Rules:**
  - User can only see own
  - Real-time delivery via WebSocket
  - Pagination

### 14.3 Mark as Read
- **Endpoint:** `PUT /api/notifications/{notificationId}/read`
- **HTTP Method:** PUT
- **Purpose:** Mark notification as read
- **Request Fields:**
  - `notificationId` (path parameter, required): Notification ID
- **Response Fields:**
  - `notificationId` (string): Notification identifier
  - `isRead` (boolean): Read status
  - `readAt` (datetime): Read timestamp
- **Access Tier / Permissions:** All authenticated (own only)
- **Validation Rules:**
  - Notification must belong to user
  - Must exist

### 14.4 Delete Notification
- **Endpoint:** `DELETE /api/notifications/{notificationId}`
- **HTTP Method:** DELETE
- **Purpose:** Delete notification
- **Request Fields:**
  - `notificationId` (path parameter, required): Notification ID
- **Response Fields:**
  - `success` (boolean): Deletion success
- **Access Tier / Permissions:** All authenticated (own only)
- **Validation Rules:**
  - Soft delete
  - Must belong to user

### 14.5 Get Notification Preferences
- **Endpoint:** `GET /api/notifications/preferences`
- **HTTP Method:** GET
- **Purpose:** Retrieve user notification preferences
- **Request Fields:** None
- **Response Fields:**
  - `preferences` (object):
    - `email` (boolean): Email notifications enabled
    - `inApp` (boolean): In-app notifications enabled
    - `types` (object):
      - `workflow` (boolean): Workflow notifications
      - `approval` (boolean): Approval notifications
      - `reassessment` (boolean): Reassessment notifications
- **Access Tier / Permissions:** All authenticated (own only)
- **Validation Rules:**
  - User-specific preferences
  - Preference retrieval

### 14.6 Update Notification Preferences
- **Endpoint:** `PUT /api/notifications/preferences`
- **HTTP Method:** PUT
- **Purpose:** Update notification preferences
- **Request Fields:**
  - `email` (boolean, optional): Email enabled
  - `inApp` (boolean, optional): In-app enabled
  - `types` (object, optional):
    - `workflow` (boolean): Workflow
    - `approval` (boolean): Approval
    - `reassessment` (boolean): Reassessment
- **Response Fields:**
  - `preferences` (object): Updated preferences
  - `updatedAt` (datetime): Update timestamp
- **Access Tier / Permissions:** All authenticated (own only)
- **Validation Rules:**
  - Preference changes applied immediately
  - Changes logged

---

## Cross-Cutting Concerns

### Security (All Endpoints)
- JWT-based authentication on all endpoints (except public)
- Tier-based authorization middleware
- Organization-based data filtering
- Input validation and sanitization
- Rate limiting per user/IP
- CORS configuration
- HTTPS/TLS enforcement
- PII encryption (at rest and in transit)

### Error Responses (All Endpoints)
Standard error format:
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "User-friendly message",
    "details": {},
    "timestamp": "2025-11-18T10:30:00Z",
    "requestId": "uuid"
  }
}
```

### Pagination (List Endpoints)
Standard pagination format:
```json
{
  "data": [],
  "page": 1,
  "pageSize": 20,
  "totalCount": 150,
  "totalPages": 8
}
```

### Audit Trail (All Endpoints)
All endpoints automatically log:
- User ID and tier
- Organization ID
- Timestamp (UTC)
- IP address and device info
- Action performed
- Entity type and ID accessed/modified
- Changes (old/new values)
- Success/failure status

### Performance Considerations
- Implement caching strategy (Redis)
- Database query optimization
- Async processing for heavy operations
- Pagination for large datasets
- CDN for static assets
- Connection pooling
- Response compression (gzip)

### Data Validation (All Endpoints)
- Server-side validation (primary)
- Client-side validation (UX enhancement)
- Business rule validation
- Data type enforcement
- Referential integrity checks
- Format validation (email, phone, NHI, etc.)

---