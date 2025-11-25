# OBIR Client Management Module — Implementation-Ready Microservice Prompt

**Service Name:** `OBIRClientManagement`  
**Version:** 1.0  
**Date:** November 20, 2025  
**Target Release:** Release 1 (February 2, 2026)  
**Status:** Implementation-Ready

---

## Executive Summary

The **Client Management Module** is a foundational microservice within the OBIR system responsible for managing client records, validating National Health Index (NHI) numbers, facilitating cross-organization client lookups, and handling client transfers between NASC/EGL organizations. This service enforces strict data isolation, PII protection, and audit logging in accordance with MSD standards and the New Zealand Privacy Act.

**Core Responsibilities:**
- Client CRUD operations (Create, Read, Update, Soft Delete)
- NHI validation via external NHI Registry integration (dedicated endpoint)
- Cross-organization client lookup (privacy-protected: NHI + agency name only) — Placeholder for future implementation
- Client transfer workflow between organizations (Tier 6 authority required) — Placeholder for future implementation
- Client demographic and status management (Active → Transferred → Archived)
- Organization-based data isolation (Tiers 1A-4 access own organization only)
- Comprehensive audit logging for all client access and modifications

**Technology Stack:**
- **Runtime:** .NET 8 (C#)
- **API Framework:** ASP.NET Core Minimal APIs / WebAPI
- **Database:** SQL Server (dedicated schema: `OBIR_CLIENT_MANAGEMENT_DB`)
- **ORM:** Entity Framework Core (writes), Dapper (complex queries)
- **Messaging:** Azure Service Bus (event publishing for asynchronous communication)
- **Cache:** Redis (NHI lookup caching, session data)
- **Authentication:** JWT Bearer Tokens (validated by Azure API Management)
- **External Integration:** NHI Registry API (client validation)
- **Logging:** Serilog → Elasticsearch/Loki
- **Monitoring:** Application Insights (APM, error tracking, distributed tracing), Prometheus (metrics)

---

## 1. Module Architecture & Responsibilities

### 1.1 Bounded Context

The Client Management Module owns the **Client** domain within OBIR. It is the **single source of truth** for:
- Client demographic data (NHI, name, date of birth, contact details)
- Client-organization relationships
- Client lifecycle status (Active, Transferred, Archived)
- Client transfer history and audit trails

**Boundary Rules:**
- No other service may write to the Client database.
- Other services access client data via:
  1. **Public API** (synchronous REST calls)
  2. **Domain Events** (asynchronous via RabbitMQ): `ClientCreated`, `ClientUpdated`, `ClientTransferred`, `ClientArchived`
  3. **Read Replicas** (optional, for reporting services only)

**Anti-Pattern:** Cross-service foreign keys are **forbidden**. Services referencing clients store `ClientId` (GUID) as a simple column and query the Client Management API when full client details are needed.

### 1.2 Key Capabilities

| Capability | Description | Access Tier Restriction |
|------------|-------------|------------------------|
| **Client CRUD** | Create, read, update, soft delete client records | Tier 2A-6 (read), Tier 3-6 (write) |
| **NHI Validation** | Dedicated endpoint to validate NHI via NHI Registry API | All tiers (on client creation and via dedicated endpoint) |
| **Cross-Org Lookup** | Check if client exists in another organization (returns NHI + agency name only) — **Placeholder for future implementation** | Tier 1A-6 (FR1.4b) |
| **Client Transfer** | Transfer client records between organizations with full assessment history — **Placeholder for future implementation** | Tier 6 only (FR8.2) |
| **Status Management** | Manage client lifecycle: Active → Transferred → Archived | Tier 3-6 |
| **Audit Logging** | Log all client access and modifications (FR8.12) | System-wide (automatic) |
| **Demographic Management** | Manage client names, contact details | Tier 2A-6 |

### 1.3 External Dependencies

| Dependency | Type | Purpose | Integration Pattern |
|------------|------|---------|---------------------|
| **NHI Registry** | External API | Validate NHI numbers, cross-org lookup | REST API (synchronous) |
| **Authentication Module** | Internal Service | User/org context for authorization | JWT claims (via gateway) |
| **System Admin Module** | Internal Service | Transfer authority verification | API call (synchronous) |
| **Assessment Module** | Internal Service | Assessment history for transfers | Event subscription (asynchronous) |
| **Audit Logging Module** | Internal Service | Record all client access/modifications | Event publishing (asynchronous) |
| **API Gateway** | Infrastructure | JWT validation, routing, rate limiting | Azure API Management (upstream) |
| **RabbitMQ** | Infrastructure | Event publishing for domain events | MassTransit |
| **Redis** | Infrastructure | NHI lookup caching, session data | StackExchange.Redis |

---

## 2. Database Design

### 2.1 Schema Name & Organization

**Database Name:** `OBIR_CLIENT_MANAGEMENT_DB_<ENV>`  
**Schema Name:** `Client`  
**Normalization:** 3NF (third normal form)

**Naming Conventions:**
- Tables: `Client.tblTableName` (PascalCase with `tbl` prefix)
- Columns: `ColumnName` (PascalCase)
- Foreign Keys: `FK_ChildTable_ParentTable_ColumnName`
- Indexes: `IX_TableName_ColumnName` (non-clustered), `PK_TableName` (clustered primary key)

### 2.2 Core Tables

#### Client.tblClient

**Purpose:** Stores core client demographic data and NHI information.

**Columns:**
- `Id` (uniqueidentifier, PK, default NEWID()) — Unique client identifier
- `NHI` (nvarchar(7), UNIQUE, NOT NULL, encrypted) — National Health Index number (7 characters: 3 letters + 4 digits)
- `FirstName` (nvarchar(100), encrypted) — Client's first name (PII)
- `MiddleName` (nvarchar(100), encrypted, nullable) — Client's middle name (PII)
- `LastName` (nvarchar(100), encrypted) — Client's last name (PII)
- `PreferredName` (nvarchar(100), encrypted, nullable) — Client's preferred name (PII)
- `DateOfBirth` (date, encrypted) — Client's date of birth (PII)
- `Gender` (nvarchar(50), nullable) — Gender identity (self-reported)
- `Email` (nvarchar(255), encrypted, nullable) — Contact email (PII)
- `Phone` (nvarchar(20), encrypted, nullable) — Contact phone number (PII)
- `OrganizationId` (uniqueidentifier, NOT NULL, FK → Identity.tblOrganization) — Current owning NASC/EGL organization
- `StatusId` (uniqueidentifier, NOT NULL, FK → tblClientStatus) — Client status lookup (Active, Transferred, Archived)
- `CreatedAt` (datetimeoffset, default SYSUTCDATETIME()) — Record creation timestamp
- `CreatedBy` (uniqueidentifier, FK → Identity.tblUser) — User who created record
- `UpdatedAt` (datetimeoffset, nullable) — Last update timestamp
- `UpdatedBy` (uniqueidentifier, FK → Identity.tblUser, nullable) — User who last updated record
- `IsActive` (bit, default 1) — Record active flag
- `IsDeleted` (bit, default 0) — Soft delete flag

**Indexes:**
- `PK_tblClient` (clustered on `Id`)
- `UX_tblClient_NHI` (unique on `NHI`) — Enforce NHI uniqueness
- `IX_tblClient_OrganizationId` (non-clustered on `OrganizationId`) — Optimize org-based queries
- `IX_tblClient_StatusId` (non-clustered on `StatusId`) — Optimize status filtering
- `IX_tblClient_CreatedAt` (non-clustered on `CreatedAt`) — Optimize date range queries

**Constraints:**
- `CK_tblClient_NHI` CHECK (`NHI` LIKE '[A-Z][A-Z][A-Z][0-9][0-9][0-9][0-9]') — Validate NHI format

#### Client.tblClientStatus (Lookup Table)

**Purpose:** Stores client status enum values (Active, Transferred, Archived).

**Columns:**
- `Id` (uniqueidentifier, PK, default NEWID())
- `StatusName` (nvarchar(50), NOT NULL, UNIQUE) — Status name: Active, Transferred, Archived
- `Description` (nvarchar(255), nullable) — Human-readable description
- `IsActive` (bit, default 1)

**Sample Data:**
```sql
INSERT INTO Client.tblClientStatus (StatusName, Description) VALUES
('Active', 'Client is actively enrolled'),
('Transferred', 'Client has been transferred to another organization'),
('Archived', 'Client record is archived');
```

#### Client.tblClientAddress

**Purpose:** Stores client address information separately (addresses are optional).

**Columns:**
- `Id` (uniqueidentifier, PK, default NEWID())
- `ClientId` (uniqueidentifier, NOT NULL, FK → tblClient) — Reference to client
- `AddressLine1` (nvarchar(255), encrypted, NOT NULL) — Street address (PII)
- `AddressLine2` (nvarchar(255), encrypted, nullable) — Apartment/unit (PII)
- `City` (nvarchar(100), encrypted, NOT NULL) — City (PII)
- `Region` (nvarchar(100), encrypted, nullable) — Region/state (PII)
- `PostalCode` (nvarchar(10), encrypted, nullable) — Postal/zip code (PII)
- `CountryId` (uniqueidentifier, NOT NULL, FK → tblCountry, default New Zealand) — Country lookup
- `IsPrimary` (bit, default 1) — Flag for primary address
- `CreatedAt` (datetimeoffset, default SYSUTCDATETIME())
- `CreatedBy` (uniqueidentifier, FK → Identity.tblUser)
- `UpdatedAt` (datetimeoffset, nullable)
- `UpdatedBy` (uniqueidentifier, FK → Identity.tblUser, nullable)
- `IsActive` (bit, default 1)
- `IsDeleted` (bit, default 0)

**Indexes:**
- `PK_tblClientAddress` (clustered on `Id`)
- `IX_tblClientAddress_ClientId` (non-clustered on `ClientId`) — Optimize lookups by client
- `IX_tblClientAddress_IsPrimary` (non-clustered on `ClientId`, `IsPrimary`) — Find primary address
- `IX_tblClientAddress_CountryId` (non-clustered on `CountryId`) — Optimize country filtering

**Note:** Addresses are optional; clients may have zero or multiple addresses.

#### Client.tblCountry (Lookup Table)

**Purpose:** Stores country reference data (ISO 3166-1 standard).

**Columns:**
- `Id` (uniqueidentifier, PK, default NEWID())
- `CountryName` (nvarchar(100), NOT NULL, UNIQUE) — Country name (e.g., New Zealand, Australia)
- `CountryCode` (nvarchar(2), NOT NULL, UNIQUE) — ISO 3166-1 alpha-2 code (e.g., NZ, AU)
- `IsActive` (bit, default 1)

**Sample Data:**
```sql
INSERT INTO Client.tblCountry (CountryName, CountryCode) VALUES
('New Zealand', 'NZ'),
('Australia', 'AU'),
('Samoa', 'WS'),
('Tonga', 'TO'),
('Fiji', 'FJ');
```

#### Client.tblClientTransfer

**Purpose:** Audit trail for client transfers between organizations.

**Columns:**
- `Id` (uniqueidentifier, PK, default NEWID())
- `ClientId` (uniqueidentifier, NOT NULL, FK → tblClient)
- `FromOrganizationId` (uniqueidentifier, NOT NULL, FK → Identity.tblOrganization)
- `ToOrganizationId` (uniqueidentifier, NOT NULL, FK → Identity.tblOrganization)
- `TransferredBy` (uniqueidentifier, NOT NULL, FK → Identity.tblUser) — Must be Tier 6 user
- `TransferDate` (datetimeoffset, default SYSUTCDATETIME())
- `Reason` (nvarchar(1000), nullable) — Transfer justification
- `ApprovalStatusId` (uniqueidentifier, NOT NULL, FK → tblClientTransferApprovalStatus) — Lookup: Pending, Approved, Rejected
- `AssessmentHistoryIncluded` (bit, default 1) — Whether assessment history was transferred
- `CreatedAt` (datetimeoffset, default SYSUTCDATETIME())
- `CreatedBy` (uniqueidentifier, FK → Identity.tblUser)
- `IsActive` (bit, default 1)
- `IsDeleted` (bit, default 0)

**Indexes:**
- `PK_tblClientTransfer` (clustered on `Id`)
- `IX_tblClientTransfer_ClientId` (non-clustered on `ClientId`)
- `IX_tblClientTransfer_FromOrganizationId` (non-clustered on `FromOrganizationId`)
- `IX_tblClientTransfer_ToOrganizationId` (non-clustered on `ToOrganizationId`)
- `IX_tblClientTransfer_ApprovalStatusId` (non-clustered on `ApprovalStatusId`)

#### Client.tblClientTransferApprovalStatus (Lookup Table)

**Purpose:** Stores approval status enum values for client transfers (Pending, Approved, Rejected).

**Columns:**
- `Id` (uniqueidentifier, PK, default NEWID())
- `StatusName` (nvarchar(50), NOT NULL, UNIQUE) — Status name: Pending, Approved, Rejected
- `Description` (nvarchar(255), nullable) — Human-readable description
- `IsActive` (bit, default 1)

**Sample Data:**
```sql
INSERT INTO Client.tblClientTransferApprovalStatus (StatusName, Description) VALUES
('Pending', 'Transfer is awaiting approval'),
('Approved', 'Transfer has been approved'),
('Rejected', 'Transfer has been rejected');
```

#### Client.tblClientNote

**Purpose:** Store notes/comments about clients (e.g., special accommodations, contact preferences).

**Columns:**
- `Id` (uniqueidentifier, PK, default NEWID())
- `ClientId` (uniqueidentifier, NOT NULL, FK → tblClient)
- `NoteText` (nvarchar(MAX), encrypted) — Note content (may contain PII)
- `NoteType` (nvarchar(50)) — ContactPreference, SpecialAccommodation, GeneralNote
- `CreatedAt` (datetimeoffset, default SYSUTCDATETIME())
- `CreatedBy` (uniqueidentifier, FK → Identity.tblUser)
- `UpdatedAt` (datetimeoffset, nullable)
- `UpdatedBy` (uniqueidentifier, FK → Identity.tblUser, nullable)
- `IsActive` (bit, default 1)
- `IsDeleted` (bit, default 0)

**Indexes:**
- `PK_tblClientNote` (clustered on `Id`)
- `IX_tblClientNote_ClientId` (non-clustered on `ClientId`)

### 2.3 Relationships

```
Identity.tblOrganization (1) ←──── (N) Client.tblClient
Client.tblClientStatus (1) ←──── (N) Client.tblClient
Identity.tblUser (1) ←──── (N) Client.tblClient (CreatedBy, UpdatedBy)
Client.tblClient (1) ←──── (N) Client.tblClientAddress
Client.tblCountry (1) ←──── (N) Client.tblClientAddress
Client.tblClient (1) ←──── (N) Client.tblClientTransfer
Client.tblClientTransferApprovalStatus (1) ←──── (N) Client.tblClientTransfer
Client.tblClient (1) ←──── (N) Client.tblClientNote
```

**Foreign Key Cascade Rules:**
- `Client.tblClient.OrganizationId` → `Identity.tblOrganization.Id` (ON DELETE RESTRICT)
- `Client.tblClient.StatusId` → `Client.tblClientStatus.Id` (ON DELETE RESTRICT)
- `Client.tblClient.CreatedBy/UpdatedBy` → `Identity.tblUser.Id` (ON DELETE SET NULL)
- `Client.tblClientAddress.ClientId` → `Client.tblClient.Id` (ON DELETE CASCADE)
- `Client.tblClientAddress.CountryId` → `Client.tblCountry.Id` (ON DELETE RESTRICT)
- `Client.tblClientTransfer.ClientId` → `Client.tblClient.Id` (ON DELETE CASCADE)
- `Client.tblClientTransfer.ApprovalStatusId` → `Client.tblClientTransferApprovalStatus.Id` (ON DELETE RESTRICT)
- `Client.tblClientNote.ClientId` → `Client.tblClient.Id` (ON DELETE CASCADE)

### 2.4 Sample DDL (SQL Server)

```sql
-- Database Creation
CREATE DATABASE OBIR_CLIENT_MANAGEMENT_DB_DEV;
GO

USE OBIR_CLIENT_MANAGEMENT_DB_DEV;
GO

-- Schema Creation
CREATE SCHEMA Client;
GO

-- Client Status Lookup Table
CREATE TABLE Client.tblClientStatus (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    StatusName NVARCHAR(50) NOT NULL UNIQUE,
    Description NVARCHAR(255) NULL,
    IsActive BIT DEFAULT 1
);
GO

-- Insert default statuses
INSERT INTO Client.tblClientStatus (StatusName, Description) VALUES
('Active', 'Client is actively enrolled'),
('Transferred', 'Client has been transferred to another organization'),
('Archived', 'Client record is archived');
GO

-- Country Lookup Table (ISO 3166-1)
CREATE TABLE Client.tblCountry (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    CountryName NVARCHAR(100) NOT NULL UNIQUE,
    CountryCode NVARCHAR(2) NOT NULL UNIQUE,
    IsActive BIT DEFAULT 1
);
GO

-- Insert default countries
INSERT INTO Client.tblCountry (CountryName, CountryCode) VALUES
('New Zealand', 'NZ'),
('Australia', 'AU'),
('Samoa', 'WS'),
('Tonga', 'TO'),
('Fiji', 'FJ');
GO

-- Client Table
CREATE TABLE Client.tblClient (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    NHI NVARCHAR(7) NOT NULL UNIQUE,
    FirstName NVARCHAR(100) NOT NULL,
    MiddleName NVARCHAR(100) NULL,
    LastName NVARCHAR(100) NOT NULL,
    PreferredName NVARCHAR(100) NULL,
    DateOfBirth DATE NOT NULL,
    Gender NVARCHAR(50) NULL,
    Email NVARCHAR(255) NULL,
    Phone NVARCHAR(20) NULL,
    OrganizationId UNIQUEIDENTIFIER NOT NULL,
    StatusId UNIQUEIDENTIFIER NOT NULL,
    CreatedAt DATETIMEOFFSET DEFAULT SYSUTCDATETIME(),
    CreatedBy UNIQUEIDENTIFIER NULL,
    UpdatedAt DATETIMEOFFSET NULL,
    UpdatedBy UNIQUEIDENTIFIER NULL,
    IsActive BIT DEFAULT 1,
    IsDeleted BIT DEFAULT 0,
    CONSTRAINT CK_tblClient_NHI CHECK (NHI LIKE '[A-Z][A-Z][A-Z][0-9][0-9][0-9][0-9]'),
    CONSTRAINT FK_tblClient_tblClientStatus FOREIGN KEY (StatusId) 
        REFERENCES Client.tblClientStatus(Id) ON DELETE RESTRICT
);
GO

-- Indexes for Client Table
CREATE NONCLUSTERED INDEX IX_tblClient_OrganizationId ON Client.tblClient(OrganizationId);
CREATE NONCLUSTERED INDEX IX_tblClient_StatusId ON Client.tblClient(StatusId);
CREATE NONCLUSTERED INDEX IX_tblClient_CreatedAt ON Client.tblClient(CreatedAt);
GO

-- Client Address Table (Optional addresses)
CREATE TABLE Client.tblClientAddress (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    ClientId UNIQUEIDENTIFIER NOT NULL,
    AddressLine1 NVARCHAR(255) NOT NULL,
    AddressLine2 NVARCHAR(255) NULL,
    City NVARCHAR(100) NOT NULL,
    Region NVARCHAR(100) NULL,
    PostalCode NVARCHAR(10) NULL,
    CountryId UNIQUEIDENTIFIER NOT NULL,
    IsPrimary BIT DEFAULT 1,
    CreatedAt DATETIMEOFFSET DEFAULT SYSUTCDATETIME(),
    CreatedBy UNIQUEIDENTIFIER NULL,
    UpdatedAt DATETIMEOFFSET NULL,
    UpdatedBy UNIQUEIDENTIFIER NULL,
    IsActive BIT DEFAULT 1,
    IsDeleted BIT DEFAULT 0,
    CONSTRAINT FK_tblClientAddress_tblClient FOREIGN KEY (ClientId) 
        REFERENCES Client.tblClient(Id) ON DELETE CASCADE,
    CONSTRAINT FK_tblClientAddress_tblCountry FOREIGN KEY (CountryId) 
        REFERENCES Client.tblCountry(Id) ON DELETE RESTRICT
);
GO

-- Indexes for Client Address Table
CREATE NONCLUSTERED INDEX IX_tblClientAddress_ClientId ON Client.tblClientAddress(ClientId);
CREATE NONCLUSTERED INDEX IX_tblClientAddress_IsPrimary ON Client.tblClientAddress(ClientId, IsPrimary);
CREATE NONCLUSTERED INDEX IX_tblClientAddress_CountryId ON Client.tblClientAddress(CountryId);
GO

-- Client Transfer Approval Status Lookup Table
CREATE TABLE Client.tblClientTransferApprovalStatus (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    StatusName NVARCHAR(50) NOT NULL UNIQUE,
    Description NVARCHAR(255) NULL,
    IsActive BIT DEFAULT 1
);
GO

-- Insert default approval statuses
INSERT INTO Client.tblClientTransferApprovalStatus (StatusName, Description) VALUES
('Pending', 'Transfer is awaiting approval'),
('Approved', 'Transfer has been approved'),
('Rejected', 'Transfer has been rejected');
GO

-- Client Transfer Table
CREATE TABLE Client.tblClientTransfer (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    ClientId UNIQUEIDENTIFIER NOT NULL,
    FromOrganizationId UNIQUEIDENTIFIER NOT NULL,
    ToOrganizationId UNIQUEIDENTIFIER NOT NULL,
    TransferredBy UNIQUEIDENTIFIER NOT NULL,
    TransferDate DATETIMEOFFSET DEFAULT SYSUTCDATETIME(),
    Reason NVARCHAR(1000) NULL,
    ApprovalStatusId UNIQUEIDENTIFIER NOT NULL,
    AssessmentHistoryIncluded BIT DEFAULT 1,
    CreatedAt DATETIMEOFFSET DEFAULT SYSUTCDATETIME(),
    CreatedBy UNIQUEIDENTIFIER NULL,
    IsActive BIT DEFAULT 1,
    IsDeleted BIT DEFAULT 0,
    CONSTRAINT FK_tblClientTransfer_tblClient FOREIGN KEY (ClientId) 
        REFERENCES Client.tblClient(Id) ON DELETE CASCADE,
    CONSTRAINT FK_tblClientTransfer_ApprovalStatus FOREIGN KEY (ApprovalStatusId) 
        REFERENCES Client.tblClientTransferApprovalStatus(Id) ON DELETE RESTRICT
);
GO

-- Indexes for Client Transfer Table
CREATE NONCLUSTERED INDEX IX_tblClientTransfer_ClientId ON Client.tblClientTransfer(ClientId);
CREATE NONCLUSTERED INDEX IX_tblClientTransfer_FromOrgId ON Client.tblClientTransfer(FromOrganizationId);
CREATE NONCLUSTERED INDEX IX_tblClientTransfer_ToOrgId ON Client.tblClientTransfer(ToOrganizationId);
CREATE NONCLUSTERED INDEX IX_tblClientTransfer_ApprovalStatusId ON Client.tblClientTransfer(ApprovalStatusId);
GO

-- Client Note Table
CREATE TABLE Client.tblClientNote (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    ClientId UNIQUEIDENTIFIER NOT NULL,
    NoteText NVARCHAR(MAX) NOT NULL,
    NoteType NVARCHAR(50) NULL,
    CreatedAt DATETIMEOFFSET DEFAULT SYSUTCDATETIME(),
    CreatedBy UNIQUEIDENTIFIER NULL,
    UpdatedAt DATETIMEOFFSET NULL,
    UpdatedBy UNIQUEIDENTIFIER NULL,
    IsActive BIT DEFAULT 1,
    IsDeleted BIT DEFAULT 0,
    CONSTRAINT FK_tblClientNote_tblClient FOREIGN KEY (ClientId) 
        REFERENCES Client.tblClient(Id) ON DELETE CASCADE
);
GO

-- Indexes for Client Note Table
CREATE NONCLUSTERED INDEX IX_tblClientNote_ClientId ON Client.tblClientNote(ClientId);
GO
```

---

## 3. 4-Layer Project Structure

Follow the **MicroserviceGuide.md** 4-layer architecture pattern:

```
OBIRClientManagement/
├── OBIRClientManagementAPI/           # API Layer
│   ├── Controllers/
│   │   └── ClientController.cs                # HTTP endpoints
│   ├── Middleware/
│   │   ├── GlobalExceptionHandlingMiddleware.cs
│   │   └── RequestLoggingMiddleware.cs
│   ├── Program.cs                             # DI setup, middleware pipeline
│   ├── appsettings.json                       # Base config
│   ├── appsettings.Development.json
│   ├── appsettings.Staging.json
│   ├── appsettings.Production.json
│   ├── appsettings.example.json               # Template for new devs
│   ├── CHANGELOG.md
│   ├── FolderStructureAndPurpose.md
│   └── OBIRClientManagementAPI.csproj
│
├── OBIRClientManagementBL/            # Business Logic Layer
│   ├── Services/
│   │   └── Features/
│   │       └── Client/
│   │           ├── CreateClientCommand.cs
│   │           ├── GetClientByIdQuery.cs
│   │           ├── UpdateClientCommand.cs
│   │           ├── TransferClientCommand.cs
│   │           ├── CrossOrgLookupQuery.cs
│   │           └── ArchiveClientCommand.cs
│   ├── Handlers/
│   │   └── ClientEventHandlers.cs            # Domain event handlers
│   ├── Extensions/
│   │   └── ServiceCollectionExtensions.cs    # BL layer DI registration
│   └── OBIRClientManagementBL.csproj
│
├── OBIRClientManagementEntity/        # Entity Layer
│   ├── Common/
│   │   ├── Result.cs                          # Result<T> type
│   │   ├── ClientStatus.cs                    # Enum: Active, Transferred, Archived
│   │   └── Constants.cs
│   ├── DTOs/
│   │   ├── CreateClientDto.cs
│   │   ├── UpdateClientDto.cs
│   │   ├── ClientDto.cs
│   │   ├── ClientAddressDto.cs
│   │   ├── ValidateNhiRequestDto.cs
│   │   ├── ValidateNhiResponseDto.cs
│   │   ├── TransferClientDto.cs
│   │   ├── CrossOrgLookupDto.cs
│   │   └── Validators/
│   │       ├── CreateClientDtoValidator.cs    # FluentValidation
│   │       ├── UpdateClientDtoValidator.cs
│   │       └── ValidateNhiRequestDtoValidator.cs
│   ├── Interfaces/
│   │   ├── IClientRepository.cs
│   │   ├── IClientTransferRepository.cs
│   │   ├── IClientQueries.cs
│   │   ├── INhiRegistryClient.cs
│   │   └── IAuditService.cs
│   ├── Models/
│   │   ├── Client.cs                          # Domain entity
│   │   ├── ClientTransfer.cs
│   │   └── ClientNote.cs
│   ├── Events/
│   │   ├── ClientCreatedEvent.cs
│   │   ├── ClientUpdatedEvent.cs
│   │   ├── ClientTransferredEvent.cs
│   │   └── ClientArchivedEvent.cs
│   └── OBIRClientManagementEntity.csproj
│
└── OBIRClientManagementInfrastructure/ # Infrastructure Layer
    ├── Persistence/
    │   ├── ClientDbContext.cs                 # EF Core context
    │   ├── Migrations/                        # EF Core migrations
    │   ├── Repositories/
    │   │   ├── ClientRepository.cs
    │   │   └── ClientTransferRepository.cs
    │   └── Queries/
    │       └── ClientQueries.cs               # Dapper queries
    ├── Clients/
    │   └── NhiRegistryClient.cs               # HTTP client for NHI Registry
    ├── Messaging/
    │   └── EventPublisher.cs                  # Azure Service Bus event publishing
    ├── Caching/
    │   └── RedisCacheService.cs               # Redis caching
    ├── Extensions/
    │   └── ServiceCollectionExtensions.cs     # Infrastructure DI registration
    └── OBIRClientManagementInfrastructure.csproj
```

---

## 4. API Endpoints Specification

**Base Route:** `/api/v1/clients`  
**Authentication:** JWT Bearer (validated by API Gateway)  
**Authorization:** Tier-based (claims from JWT)

### 4.1 POST /api/v1/clients/validate-nhi

**Purpose:** Validate NHI number via external NHI Registry (standalone validation endpoint).

**Authorization:** All tiers (Tier 1A-6)

**Request Body:**
```json
{
  "nhi": "ABC1234"
}
```

**Validation Rules:**
- `nhi`: Required, 7 characters (3 uppercase letters + 4 digits)

**Business Logic:**
1. Validate NHI format (regex: `[A-Z]{3}[0-9]{4}`)
2. Call NHI Registry API to validate NHI authenticity and uniqueness
3. Check if NHI already exists in OBIR system
4. Return validation result with status

**Response (200 OK):**
```json
{
  "nhi": "ABC1234",
  "isValid": true,
  "existsInObir": false,
  "message": "NHI is valid and available"
}
```

**Error Response Examples:**
```json
{
  "nhi": "INVALID",
  "isValid": false,
  "existsInObir": false,
  "message": "NHI format is invalid. Expected 3 letters + 4 digits"
}
```

```json
{
  "nhi": "ABC1234",
  "isValid": true,
  "existsInObir": true,
  "message": "NHI already exists in OBIR system"
}
```

**Error Responses:**
- 400 Bad Request: Invalid NHI format
- 500 Internal Server Error: NHI Registry API unavailable

### 4.2 POST /api/v1/clients

**Purpose:** Create a new client record with NHI validation.

**Authorization:** Tier 2A-6

**Request Body (CreateClientDto):**
```json
{
  "nhi": "ABC1234",
  "firstName": "John",
  "middleName": "Michael",
  "lastName": "Doe",
  "preferredName": "Johnny",
  "dateOfBirth": "1985-06-15",
  "gender": "Male",
  "email": "john.doe@example.com",
  "phone": "+64211234567",
  "addresses": [
    {
      "addressLine1": "123 Queen Street",
      "addressLine2": null,
      "city": "Auckland",
      "region": "Auckland",
      "postalCode": "1010",
      "countryId": "country-guid-nz",
      "isPrimary": true
    }
  ],
  "organizationId": "org-guid-here"
}
```

**Validation Rules:**
- `nhi`: Required, 7 characters (3 uppercase letters + 4 digits), validated via NHI Registry
- `firstName`, `lastName`: Required, max 100 characters
- `dateOfBirth`: Required, valid date, client must be ≥ 0 years old
- `email`: Optional, valid email format
- `phone`: Optional, valid phone format (international or NZ format)
- `organizationId`: Required, must exist in Identity.tblOrganization

**Business Logic:**
1. Validate DTO with FluentValidation
2. Call NHI Registry API to validate NHI uniqueness and authenticity
3. Check if NHI already exists in OBIR (return 409 Conflict if duplicate)
4. Set `OrganizationId` from JWT claims (override DTO value for Tier 2A-4)
5. Encrypt PII fields (NHI, names, DOB, contact details)
6. Insert into `Client.tblClient`
7. For each address in `addresses` array: insert into `Client.tblClientAddress` (optional)
8. Publish `ClientCreatedEvent` to Azure Service Bus
9. Log audit event (FR8.12)

**Response (201 Created):**
```json
{
  "id": "client-guid-here",
  "nhi": "ABC1234",
  "firstName": "John",
  "lastName": "Doe",
  "status": "Active",
  "organizationId": "org-guid-here",
  "createdAt": "2025-11-20T10:30:00Z"
}
```

**Error Responses:**
- 400 Bad Request: Validation failure
- 401 Unauthorized: Invalid/missing JWT
- 403 Forbidden: Insufficient tier permissions
- 409 Conflict: NHI already exists
- 500 Internal Server Error: Unhandled exception

### 4.3 GET /api/v1/clients/{id}

**Purpose:** Retrieve client by ID.

**Authorization:** Tier 2A-6 (organization-scoped for Tier 2A-4, cross-org for Tier 5-6)

**Path Parameter:**
- `id` (GUID): Client ID

**Response (200 OK):**
```json
{
  "id": "client-guid-here",
  "nhi": "ABC1234",
  "firstName": "John",
  "middleName": "Michael",
  "lastName": "Doe",
  "preferredName": "Johnny",
  "dateOfBirth": "1985-06-15",
  "gender": "Male",
  "email": "john.doe@example.com",
  "phone": "+64211234567",
  "addresses": [
    {
      "id": "addr-guid",
      "addressLine1": "123 Queen Street",
      "city": "Auckland",
      "region": "Auckland",
      "postalCode": "1010",
      "countryId": "country-guid-nz",
      "countryName": "New Zealand",
      "isPrimary": true
    }
  ],
  "status": "Active",
  "organizationId": "org-guid-here",
  "createdAt": "2025-11-20T10:30:00Z",
  "updatedAt": "2025-11-20T11:00:00Z"
}
```

**Authorization Logic:**
- Tier 2A-4: Return 403 if `client.OrganizationId != userOrganizationId` (from JWT)
- Tier 5-6: Return client regardless of organization
- Log access (FR8.12)

**Error Responses:**
- 401 Unauthorized
- 403 Forbidden: Client not in user's organization (Tier 2A-4)
- 404 Not Found: Client ID does not exist

### 4.4 PUT /api/v1/clients/{id}

**Purpose:** Update client demographic data.

**Authorization:** Tier 3-6

**Request Body (UpdateClientDto):**
```json
{
  "firstName": "Jonathan",
  "email": "jonathan.doe@newmail.com",
  "addresses": [
    {
      "addressLine1": "456 High Street",
      "city": "Wellington",
      "countryId": "country-guid-nz",
      "isPrimary": true
    }
  ]
}
```

**Business Logic:**
1. Validate permissions (Tier 3-6 only)
2. Verify client exists and belongs to user's organization (Tier 3-4)
3. Update only provided fields (partial update)
4. Encrypt updated PII fields
5. If addresses provided, replace all addresses for the client with new ones
6. Set `UpdatedAt`, `UpdatedBy`
7. Publish `ClientUpdatedEvent` to Azure Service Bus
8. Log audit event

**Response (200 OK):** Updated `ClientDto`

### 4.5 DELETE /api/v1/clients/{id}

**Purpose:** Soft delete client (set `IsDeleted = 1`, `Status = 'Archived'`).

**Authorization:** Tier 4-6

**Business Logic:**
1. Verify client exists
2. Set `IsDeleted = 1`, `StatusId = Archived`, `UpdatedAt`, `UpdatedBy`
3. Publish `ClientArchivedEvent` to Azure Service Bus
4. Log audit event

**Response (204 No Content)**

### 4.6 GET /api/v1/clients

**Purpose:** Search/list clients with pagination and filters.

**Authorization:** Tier 2A-6

**Query Parameters:**
- `organizationId` (GUID, optional): Filter by organization (Tier 5-6 only)
- `status` (string, optional): Filter by status (Active, Transferred, Archived)
- `searchTerm` (string, optional): Search by name, NHI, or email
- `pageNumber` (int, default 1): Page number
- `pageSize` (int, default 20, max 100): Items per page

**Response (200 OK):**
```json
{
  "items": [
    { "id": "...", "nhi": "ABC1234", "firstName": "John", "lastName": "Doe", ... }
  ],
  "totalCount": 150,
  "pageNumber": 1,
  "pageSize": 20,
  "totalPages": 8
}
```

**Authorization Logic:**
- Tier 2A-4: Automatically filter by user's `OrganizationId` (ignore `organizationId` query param)
- Tier 5-6: Allow `organizationId` filter; default to all orgs if not provided

### 4.7 GET /api/v1/clients/lookup-cross-org?nhi={nhi}

**Purpose:** Cross-organization client lookup (FR1.4b, privacy-protected). Returns **NHI + agency name only**. 
**Status:** Placeholder for future implementation when organization lookups are available.

**Authorization:** All tiers (Tier 1A-6)

**Query Parameter:**
- `nhi` (string, required): NHI to lookup

**Response (200 OK):**
```json
{
  "nhi": "ABC1234",
  "organizationName": "NASC Auckland",
  "exists": true
}
```

**Privacy Rule:** Only return NHI and organization name. **Do not** return any other PII (names, DOB, contact details).

**Business Logic (Future Implementation):**
1. Query `Client.tblClient` where `NHI = {nhi}` and `IsDeleted = 0`
2. If found, join with `Identity.tblOrganization` to get `OrganizationName`
3. Return only NHI and organization name
4. If not found, return `{"nhi": "{nhi}", "exists": false}`

### 4.8 POST /api/v1/clients/transfer

**Purpose:** Initiate client transfer between organizations (Tier 6 only). 
**Status:** Placeholder for future implementation when organization lookups are available.

**Authorization:** Tier 6 only

**Request Body:**
```json
{
  "clientId": "client-guid",
  "toOrganizationId": "org-guid",
  "reason": "Client relocated to Wellington",
  "assessmentHistoryIncluded": true
}
```

**Business Logic (Future Implementation):**
1. Validate Tier 6 permission
2. Verify client exists in current organization
3. Verify target organization exists
4. Create record in `Client.tblClientTransfer` with `ApprovalStatusId = Pending`
5. Update `Client.tblClient.StatusId = Transferred`
6. Publish `ClientTransferredEvent` to Azure Service Bus
7. Log audit event

**Response (202 Accepted):**
```json
{
  "transferId": "transfer-guid",
  "clientId": "client-guid",
  "status": "Pending",
  "createdAt": "2025-11-20T10:30:00Z"
}
```

---

## 5. Domain Events (Azure Service Bus)

**Topic:** `obir-events.client-management`  
**Subscription:** `obir-client-events`  
**Message Format:** JSON with CloudEvents schema

### 5.1 ClientCreatedEvent

**Event Type:** `client.created`

**Payload:**
```json
{
  "specversion": "1.0",
  "type": "client.created",
  "source": "/client-management",
  "id": "event-guid",
  "time": "2025-11-20T10:30:00Z",
  "datacontenttype": "application/json",
  "data": {
    "clientId": "client-guid",
    "nhi": "ABC1234",
    "organizationId": "org-guid",
    "status": "Active"
  }
}
```

**Consumers:** Assessment Module (to link clients to assessments), Reporting Module

### 5.2 ClientUpdatedEvent

**Event Type:** `client.updated`

**Payload:**
```json
{
  "specversion": "1.0",
  "type": "client.updated",
  "source": "/client-management",
  "data": {
    "clientId": "client-guid",
    "updatedFields": ["email", "addresses"],
    "organizationId": "org-guid"
  }
}
```

### 5.3 ClientTransferredEvent

**Event Type:** `client.transferred`

**Payload:**
```json
{
  "specversion": "1.0",
  "type": "client.transferred",
  "source": "/client-management",
  "data": {
    "clientId": "client-guid",
    "fromOrganizationId": "old-org-guid",
    "toOrganizationId": "new-org-guid",
    "includeAssessmentHistory": true,
    "transferredBy": "user-guid",
    "transferDate": "2025-11-20T12:00:00Z"
  }
}
```

**Consumers:** Assessment Module (transfer assessment history), Funding Plan Module, Audit Logging Module

### 5.4 ClientArchivedEvent

**Event Type:** `client.archived`

**Payload:**
```json
{
  "specversion": "1.0",
  "type": "client.archived",
  "source": "/client-management",
  "data": {
    "clientId": "client-guid",
    "organizationId": "org-guid",
    "archivedBy": "user-guid",
    "archivedAt": "2025-11-20T13:00:00Z"
  }
}
```

---

## 6. External Integration: NHI Registry

**Purpose:** Validate NHI uniqueness and authenticity.

**Integration Type:** REST API (synchronous)

**Implementation:** `OBIRClientManagementInfrastructure/Clients/NhiRegistryClient.cs`

**Interface (Entity Layer):**
```csharp
public interface INhiRegistryClient
{
    Task<NhiValidationResult> ValidateNhiAsync(string nhi, CancellationToken ct);
    Task<NhiLookupResult> LookupNhiAsync(string nhi, CancellationToken ct);
}
```

**Configuration (appsettings.json):**
```json
{
  "ExternalServices": {
    "NhiRegistry": {
      "BaseUrl": "https://nhi-registry.health.govt.nz/api",
      "Timeout": "00:00:10",
      "RetryCount": 2
    }
  }
}
```

**Client Implementation (NhiRegistryClient.cs):**
```csharp
public class NhiRegistryClient : INhiRegistryClient
{
    private readonly HttpClient _httpClient;
    private readonly ILogger<NhiRegistryClient> _logger;

    public NhiRegistryClient(IHttpClientFactory factory, IConfiguration config, ILogger<NhiRegistryClient> logger)
    {
        _httpClient = factory.CreateClient("NhiRegistry");
        _httpClient.BaseAddress = new Uri(config["ExternalServices:NhiRegistry:BaseUrl"]);
        _httpClient.Timeout = TimeSpan.Parse(config["ExternalServices:NhiRegistry:Timeout"]);
        _logger = logger;
    }

    public async Task<NhiValidationResult> ValidateNhiAsync(string nhi, CancellationToken ct)
    {
        try
        {
            var response = await _httpClient.GetAsync($"/validate?nhi={nhi}", ct);
            if (response.IsSuccessStatusCode)
            {
                return await response.Content.ReadFromJsonAsync<NhiValidationResult>(ct);
            }
            _logger.LogWarning("NHI validation failed for {NHI}: {StatusCode}", nhi, response.StatusCode);
            return new NhiValidationResult { IsValid = false, Message = "NHI Registry unavailable" };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "NHI Registry API call failed for {NHI}", nhi);
            return new NhiValidationResult { IsValid = false, Message = "NHI validation service error" };
        }
    }
}
```

**Retry Policy (Polly):**
```csharp
builder.Services.AddHttpClient<INhiRegistryClient, NhiRegistryClient>()
    .AddTransientHttpErrorPolicy(p => 
        p.WaitAndRetryAsync(2, retryAttempt => TimeSpan.FromSeconds(Math.Pow(2, retryAttempt))));
```

**Caching Strategy (Redis):**
- Cache NHI validation results for **24 hours** to reduce API calls
- Cache key: `nhi:validation:{nhi}`
- Invalidate cache on client creation

**Fallback Behavior:**
- If NHI Registry API is unavailable, allow client creation with `NhiValidationStatus = 'Pending'`
- Background job retries validation hourly until successful

---

## 7. Security & Authorization

### 7.1 JWT Claims Extraction

**Required Claims (from JWT):**
- `sub` (Subject): User ID
- `tier`: Access tier (1A, 1B, 2A, 2B, 3, 4, 5, 6)
- `org_id`: Organization ID (for Tier 1A-4)
- `roles`: User roles (e.g., Assessor, Manager)

**Authorization Middleware:**
```csharp
app.Use(async (context, next) =>
{
    var tier = context.User.FindFirst("tier")?.Value;
    var orgId = context.User.FindFirst("org_id")?.Value;
    
    context.Items["UserTier"] = tier;
    context.Items["UserOrganizationId"] = orgId;
    
    await next();
});
```

### 7.2 Tier-Based Access Rules

| Tier | Create | Read (Own Org) | Read (Cross-Org) | Update | Delete | Transfer |
|------|--------|----------------|------------------|--------|--------|----------|
| 1A   | ❌      | ❌              | ✅ (Lookup only) | ❌      | ❌      | ❌        |
| 1B   | ❌      | ❌              | ✅ (Lookup only) | ❌      | ❌      | ❌        |
| 2A   | ✅      | ✅              | ✅ (Lookup only) | ❌      | ❌      | ❌        |
| 2B   | ❌      | ✅              | ✅ (Lookup only) | ❌      | ❌      | ❌        |
| 3    | ✅      | ✅              | ✅ (Lookup only) | ✅      | ❌      | ❌        |
| 4    | ✅      | ✅              | ✅ (Lookup only) | ✅      | ✅      | ❌        |
| 5    | ❌      | ✅ (View all)   | ✅               | ❌      | ❌      | ❌        |
| 6    | ✅      | ✅ (View all)   | ✅               | ✅      | ✅      | ✅        |

### 7.3 PII Encryption

**Encrypted Fields:**
- `NHI`, `FirstName`, `MiddleName`, `LastName`, `PreferredName`, `DateOfBirth`, `Email`, `Phone`, `AddressLine1`, `AddressLine2`, `City`, `Region`, `PostalCode`

**Encryption Strategy:**
- **Application-Level Encryption:** Use AES-256-GCM with keys stored in Azure Key Vault / HashiCorp Vault
- **Key Rotation:** Automatic 90-day rotation
- **EF Core Value Converter:** Encrypt on write, decrypt on read

**Sample Implementation:**
```csharp
public class EncryptedStringConverter : ValueConverter<string, string>
{
    public EncryptedStringConverter(IEncryptionService encryptionService)
        : base(
            v => encryptionService.Encrypt(v),
            v => encryptionService.Decrypt(v))
    { }
}
```

### 7.4 Audit Logging (FR8.12)

**Log Events:**
- Client record views (GET by ID)
- Client creation (POST)
- Client updates (PUT)
- Client deletion (DELETE)
- Cross-org lookups (GET /lookup-cross-org)
- Client transfers (POST /transfer)

**Audit Log Fields:**
- `Timestamp` (UTC)
- `UserId`, `UserTier`, `OrganizationId`
- `Action` (View, Create, Update, Delete, Lookup, Transfer)
- `EntityType` (Client)
- `EntityId` (ClientId)
- `IpAddress`, `DeviceInfo`
- `ResultStatus` (Success, Failure)

**Publish to Audit Logging Module via Azure Service Bus:**
```json
{
  "specversion": "1.0",
  "type": "audit.log",
  "source": "/client-management",
  "data": {
    "timestamp": "2025-11-20T10:30:00Z",
    "userId": "user-guid",
    "action": "View",
    "entityType": "Client",
    "entityId": "client-guid",
    "resultStatus": "Success"
  }
}
```

---

## 8. Configuration & Environment Variables

### 8.1 appsettings.example.json

```json
{
  "ConnectionStrings": {
    "ClientDb": "Server=localhost;Database=OBIR_CLIENT_MANAGEMENT_DB_DEV;Integrated Security=true;TrustServerCertificate=true;"
  },
  "ExternalServices": {
    "NhiRegistry": {
      "BaseUrl": "https://nhi-registry.health.govt.nz/api",
      "Timeout": "00:00:10",
      "RetryCount": 2
    }
  },
  "AzureServiceBus": {
    "ConnectionString": "Endpoint=sb://<namespace>.servicebus.windows.net/;SharedAccessKeyName=RootManageSharedAccessKey;SharedAccessKey=<key>"
  },
  "Redis": {
    "ConnectionString": "localhost:6379",
    "DefaultExpiration": "01:00:00"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "Serilog": {
    "MinimumLevel": {
      "Default": "Information"
    },
    "WriteTo": [
      { "Name": "Console" },
      {
        "Name": "Elasticsearch",
        "Args": {
          "nodeUris": "http://localhost:9200",
          "indexFormat": "obir-client-logs-{0:yyyy.MM.dd}"
        }
      }
    ]
  },
  "Encryption": {
    "KeyVaultUrl": "https://obir-keyvault.vault.azure.net/",
    "KeyName": "client-pii-encryption-key"
  },
  "ApplicationInsights": {
    "ConnectionString": "InstrumentationKey=<your-key>;IngestionEndpoint=https://australiaeast-1.in.applicationinsights.azure.com/"
  }
}
```

### 8.2 Required Environment Variables

```bash
# Database
ConnectionStrings__ClientDb=<SQL Server connection string>

# NHI Registry
ExternalServices__NhiRegistry__BaseUrl=https://nhi-registry.health.govt.nz/api

# Azure Service Bus
AzureServiceBus__ConnectionString=<service-bus-connection-string>

# Redis
Redis__ConnectionString=<redis-host:port>

# Encryption
Encryption__KeyVaultUrl=https://obir-keyvault.vault.azure.net/
Encryption__KeyName=client-pii-encryption-key

# Application Insights
ApplicationInsights__ConnectionString=<connection-string>


```

---

## 9. NuGet Dependencies

```xml
<ItemGroup>
  <!-- ASP.NET Core -->
  <PackageReference Include="Microsoft.AspNetCore.OpenApi" Version="8.0.0" />
  <PackageReference Include="Swashbuckle.AspNetCore" Version="6.4.0" />
  
  <!-- Entity Framework Core -->
  <PackageReference Include="Microsoft.EntityFrameworkCore" Version="8.0.0" />
  <PackageReference Include="Microsoft.EntityFrameworkCore.SqlServer" Version="8.0.0" />
  <PackageReference Include="Microsoft.EntityFrameworkCore.Design" Version="8.0.0" />
  
  <!-- Dapper (for queries) -->
  <PackageReference Include="Dapper" Version="2.1.0" />
  
  <!-- MediatR (CQRS) -->
  <PackageReference Include="MediatR" Version="12.2.0" />
  
  <!-- FluentValidation -->
  <PackageReference Include="FluentValidation.AspNetCore" Version="11.3.0" />
  
  <!-- Azure Service Bus Messaging -->
  <PackageReference Include="Azure.Messaging.ServiceBus" Version="7.14.0" />
  
  <!-- CloudEvents Support -->
  <PackageReference Include="CloudNative.CloudEvents" Version="4.8.0" />
  
  <!-- Redis -->
  <PackageReference Include="StackExchange.Redis" Version="2.6.122" />
  
  <!-- Logging -->
  <PackageReference Include="Serilog.AspNetCore" Version="8.0.0" />
  <PackageReference Include="Serilog.Sinks.Elasticsearch" Version="10.0.0" />
  <PackageReference Include="Serilog.Enrichers.Environment" Version="2.3.0" />
  
  <!-- Monitoring (Application Insights only, no Sentry) -->
  <PackageReference Include="Microsoft.ApplicationInsights.AspNetCore" Version="2.22.0" />
  <PackageReference Include="prometheus-net.AspNetCore" Version="8.2.0" />
  
  <!-- Polly (Resilience) -->
  <PackageReference Include="Microsoft.Extensions.Http.Polly" Version="8.0.0" />
  
  <!-- AutoMapper -->
  <PackageReference Include="AutoMapper.Extensions.Microsoft.DependencyInjection" Version="12.0.1" />
  
  <!-- Authentication -->
  <PackageReference Include="Microsoft.AspNetCore.Authentication.JwtBearer" Version="8.0.0" />
</ItemGroup>
```

---

## 10. Implementation Checklist

**Follow this checklist during implementation:**

### Database Setup
- [ ] Create SQL Server database `OBIR_CLIENT_MANAGEMENT_DB_<ENV>`
- [ ] Execute DDL scripts to create `Client` schema and tables
- [ ] Create database user with least-privilege permissions
- [ ] Configure TDE (Transparent Data Encryption) for SQL Server
- [ ] Set up database backups (daily full, hourly incremental)

### Project Structure
- [ ] Create 4-layer solution: API, BL, Entity, Infrastructure
- [ ] Add project references (API → BL, Entity, Infrastructure; BL → Entity, Infrastructure; Infrastructure → Entity)
- [ ] Create folder structure per MicroserviceGuide.md

### Entity Layer
- [ ] Define domain models: `Client`, `ClientAddress`, `ClientTransfer`, `ClientNote`
- [ ] Define DTOs: `CreateClientDto`, `UpdateClientDto`, `ClientDto`, `ClientAddressDto`, `ValidateNhiRequestDto`, `ValidateNhiResponseDto`, `TransferClientDto`, `CrossOrgLookupDto`
- [ ] Create FluentValidation validators for all DTOs (including `ValidateNhiRequestDtoValidator`)
- [ ] Define repository interfaces: `IClientRepository`, `IClientTransferRepository`, `IClientQueries`
- [ ] Define external client interfaces: `INhiRegistryClient`
- [ ] Define domain events: `ClientCreatedEvent`, `ClientUpdatedEvent`, `ClientTransferredEvent`, `ClientArchivedEvent`
- [ ] Create `Result<T>` type in `Common/`

### Infrastructure Layer
- [ ] Create `ClientDbContext` with EF Core entity configurations
- [ ] Implement PII encryption value converters
- [ ] Generate initial EF Core migration
- [ ] Implement `ClientRepository` and `ClientTransferRepository`
- [ ] Implement `ClientQueries` (Dapper for read-heavy operations)
- [ ] Implement `NhiRegistryClient` with HttpClientFactory
- [ ] Configure Polly retry policies for NHI Registry client
- [ ] Implement `EventPublisher` for Azure Service Bus
- [ ] Implement `RedisCacheService` for NHI lookup caching
- [ ] Create DI extension method: `AddInfrastructureServices()`

### Business Logic Layer
- [ ] Implement MediatR commands: `CreateClientCommand`, `UpdateClientCommand`, `TransferClientCommand`, `ArchiveClientCommand`
- [ ] Implement MediatR queries: `GetClientByIdQuery`, `CrossOrgLookupQuery`, `SearchClientsQuery`
- [ ] Implement command/query handlers with business logic
- [ ] Add AutoMapper profiles for DTO ↔ Entity mapping
- [ ] Implement domain event handlers
- [ ] Create DI extension method: `AddBusinessLogicServices()`

### API Layer
- [ ] Create `ClientController` with all endpoints
- [ ] Implement `GlobalExceptionHandlingMiddleware`
- [ ] Implement `RequestLoggingMiddleware`
- [ ] Configure DI in `Program.cs` (register all layers)
- [ ] Configure JWT authentication validation (read claims from gateway)
- [ ] Configure Serilog → Elasticsearch
- [ ] Configure Application Insights
- [ ] Configure Prometheus metrics endpoint (`/metrics`)
- [ ] Configure Swagger/OpenAPI with JWT Bearer auth
- [ ] Configure health checks (`/health/live`, `/health/ready`)
- [ ] Create `appsettings.json` for all environments (Dev, Staging, Prod)
- [ ] Create `appsettings.example.json` template

### Testing
- [ ] Write unit tests for command/query handlers (xUnit + Moq)
- [ ] Write integration tests for API endpoints (WebApplicationFactory)
- [ ] Test NHI Registry client with mock HTTP responses
- [ ] Test tier-based authorization (Tier 1A-6 scenarios)
- [ ] Test cross-org lookup privacy protection (only NHI + org name returned)
- [ ] Test client transfer workflow (Tier 6 only)
- [ ] Test PII encryption/decryption
- [ ] Test event publishing to Azure Service Bus
- [ ] Achieve 85%+ code coverage

### Security
- [ ] Validate JWT claims extraction from gateway
- [ ] Implement tier-based authorization middleware
- [ ] Encrypt all PII fields with AES-256-GCM
- [ ] Store encryption keys in Azure Key Vault / HashiCorp Vault
- [ ] Enable key rotation (90-day policy)
- [ ] Configure CORS for frontend origins
- [ ] Remove server headers (`Server`, `X-Powered-By`)
- [ ] Enable HSTS with 365-day max-age
- [ ] Implement input sanitization (prevent XSS, SQL injection)
- [ ] Run OWASP ZAP security scan

### Observability
- [ ] Configure Serilog structured logging
- [ ] Configure log enrichment (CorrelationId, UserId, TenantId)
- [ ] Configure Application Insights telemetry (error tracking, tracing, metrics)
- [ ] Configure Prometheus metrics (custom business metrics)
- [ ] Create Grafana dashboards for service metrics
- [ ] Set up alerting rules (error rate, latency, queue depth)

### Documentation
- [ ] Update `CHANGELOG.md` with all changes
- [ ] Update `FolderStructureAndPurpose.md` with all files created
- [ ] Create API documentation in Swagger
- [ ] Document environment variables in `appsettings.example.json`
- [ ] Create README.md with setup instructions

### Deployment
- [ ] Create Dockerfile for containerization
- [ ] Create Kubernetes manifests (Deployment, Service, ConfigMap, Secret)
- [ ] Create Helm chart with values per environment
- [ ] Configure CI/CD pipeline (GitHub Actions / Azure DevOps)
- [ ] Deploy to Dev environment and test end-to-end
- [ ] Deploy to Staging and run smoke tests
- [ ] Deploy to Production with canary rollout

---

## 11. Sample Code Snippets

### 11.1 CreateClientCommand (BL Layer)

```csharp
public record CreateClientCommand(CreateClientDto Dto) : IRequest<Result<ClientDto>>;

public class CreateClientHandler : IRequestHandler<CreateClientCommand, Result<ClientDto>>
{
    private readonly IClientRepository _repo;
    private readonly INhiRegistryClient _nhiClient;
    private readonly IEventPublisher _eventPublisher;
    private readonly IMapper _mapper;
    private readonly ILogger<CreateClientHandler> _logger;

    public CreateClientHandler(
        IClientRepository repo,
        INhiRegistryClient nhiClient,
        IEventPublisher eventPublisher,
        IMapper mapper,
        ILogger<CreateClientHandler> logger)
    {
        _repo = repo;
        _nhiClient = nhiClient;
        _eventPublisher = eventPublisher;
        _mapper = mapper;
        _logger = logger;
    }

    public async Task<Result<ClientDto>> Handle(CreateClientCommand request, CancellationToken ct)
    {
        // 1. Validate NHI via external registry
        var nhiValidation = await _nhiClient.ValidateNhiAsync(request.Dto.NHI, ct);
        if (!nhiValidation.IsValid)
            return Result<ClientDto>.Failure("Invalid NHI number");

        // 2. Check for duplicate NHI
        var existingClient = await _repo.GetByNhiAsync(request.Dto.NHI, ct);
        if (existingClient != null)
            return Result<ClientDto>.Failure("Client with this NHI already exists");

        // 3. Create client entity
        var client = _mapper.Map<Client>(request.Dto);
        client.Status = ClientStatus.Active;
        client.CreatedAt = DateTimeOffset.UtcNow;

        // 4. Save to database
        await _repo.AddAsync(client, ct);

        // 5. Publish domain event
        await _eventPublisher.PublishAsync(new ClientCreatedEvent
        {
            ClientId = client.Id,
            NHI = client.NHI,
            OrganizationId = client.OrganizationId,
            Status = client.Status.ToString()
        }, ct);

        _logger.LogInformation("Client {ClientId} created with NHI {NHI}", client.Id, client.NHI);

        return Result<ClientDto>.Success(_mapper.Map<ClientDto>(client));
    }
}
```

### 11.2 ClientController (API Layer)

```csharp
[Route("api/v1/clients")]
[ApiController]
[Authorize] // JWT validation by gateway
public class ClientController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly ILogger<ClientController> _logger;

    public ClientController(IMediator mediator, ILogger<ClientController> logger)
    {
        _mediator = mediator;
        _logger = logger;
    }

    [HttpPost]
    [ProducesResponseType(typeof(ClientDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> CreateClient([FromBody] CreateClientDto dto, CancellationToken ct)
    {
        // Extract tier from JWT claims (set by gateway)
        var tier = User.FindFirst("tier")?.Value;
        if (!new[] { "2A", "3", "4", "5", "6" }.Contains(tier))
            return Forbid("Insufficient permissions to create clients");

        var result = await _mediator.Send(new CreateClientCommand(dto), ct);
        
        if (result.IsSuccess)
            return CreatedAtAction(nameof(GetClientById), new { id = result.Value.Id }, result.Value);
        
        return result.Error.Contains("already exists") 
            ? Conflict(result.Error) 
            : BadRequest(result.Error);
    }

    [HttpGet("{id}")]
    [ProducesResponseType(typeof(ClientDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetClientById(Guid id, CancellationToken ct)
    {
        var result = await _mediator.Send(new GetClientByIdQuery(id), ct);
        
        if (result.IsSuccess)
            return Ok(result.Value);
        
        return result.Error == "Not found" ? NotFound() : Forbid();
    }

    [HttpGet("lookup-cross-org")]
    [ProducesResponseType(typeof(CrossOrgLookupDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> CrossOrgLookup([FromQuery] string nhi, CancellationToken ct)
    {
        var result = await _mediator.Send(new CrossOrgLookupQuery(nhi), ct);
        
        return result.IsSuccess ? Ok(result.Value) : NotFound();
    }

    [HttpPost("{id}/transfer")]
    [ProducesResponseType(typeof(ClientTransferDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> TransferClient(Guid id, [FromBody] TransferClientDto dto, CancellationToken ct)
    {
        var tier = User.FindFirst("tier")?.Value;
        if (tier != "6")
            return Forbid("Only Tier 6 users can transfer clients");

        var result = await _mediator.Send(new TransferClientCommand(id, dto), ct);
        
        return result.IsSuccess ? Ok(result.Value) : BadRequest(result.Error);
    }
}
```

### 11.3 NHI Registry Client (Infrastructure Layer)

```csharp
public class NhiRegistryClient : INhiRegistryClient
{
    private readonly HttpClient _httpClient;
    private readonly ICacheService _cache;
    private readonly ILogger<NhiRegistryClient> _logger;

    public NhiRegistryClient(
        IHttpClientFactory factory,
        IConfiguration config,
        ICacheService cache,
        ILogger<NhiRegistryClient> logger)
    {
        _httpClient = factory.CreateClient("NhiRegistry");
        _httpClient.BaseAddress = new Uri(config["ExternalServices:NhiRegistry:BaseUrl"]);
        _cache = cache;
        _logger = logger;
    }

    public async Task<NhiValidationResult> ValidateNhiAsync(string nhi, CancellationToken ct)
    {
        // Check cache first
        var cacheKey = $"nhi:validation:{nhi}";
        var cached = await _cache.GetAsync<NhiValidationResult>(cacheKey, ct);
        if (cached != null) return cached;

        try
        {
            var response = await _httpClient.GetAsync($"/validate?nhi={nhi}", ct);
            if (response.IsSuccessStatusCode)
            {
                var result = await response.Content.ReadFromJsonAsync<NhiValidationResult>(ct);
                
                // Cache for 24 hours
                await _cache.SetAsync(cacheKey, result, TimeSpan.FromHours(24), ct);
                
                return result;
            }

            _logger.LogWarning("NHI validation failed: {StatusCode}", response.StatusCode);
            return new NhiValidationResult { IsValid = false, Message = "NHI Registry unavailable" };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "NHI Registry API call failed for {NHI}", nhi);
            return new NhiValidationResult { IsValid = false, Message = "Service error" };
        }
    }
}
```

---

## 12. Acceptance Criteria

**The Client Management Module is complete when:**

✅ All API endpoints return correct responses with proper HTTP status codes  
✅ NHI validation via NHI Registry API works with caching and retry logic  
✅ Cross-org lookup returns **only** NHI + organization name (privacy-protected)  
✅ Client transfer requires Tier 6 authorization and publishes `ClientTransferredEvent`  
✅ All PII fields encrypted at rest with AES-256-GCM  
✅ Tier-based authorization enforced (Tier 2A-4 see own org, Tier 5-6 see all)  
✅ Audit logging for all client access/modifications (FR8.12)  
✅ Domain events published to RabbitMQ (`ClientCreated`, `ClientUpdated`, `ClientTransferred`, `ClientArchived`)  
✅ Unit tests achieve 85%+ code coverage  
✅ Integration tests pass for all endpoints  
✅ OWASP ZAP security scan passes (no high-severity issues)  
✅ Logging to Elasticsearch with correlation IDs  
✅ Application Insights telemetry configured  
✅ Prometheus metrics exposed at `/metrics`  
✅ Health checks pass (`/health/live`, `/health/ready`)  
✅ Deployed to Dev/Staging environments successfully  
✅ `CHANGELOG.md` and `FolderStructureAndPurpose.md` updated  

---

## 13. References

- **MicroserviceGuide.md**: 4-layer architecture, coding standards, security best practices
- **DatabaseGuidelines.md**: Database design rules, naming conventions, security requirements
- **OBIR_Unified_Requirements.md**: Functional requirements (FR1.4b, FR8.2, FR8.12)
- **OBIR_Architecture_Analysis.md**: Domain entities, relationships, NFRs
- **OBIR_Backend_Modules.md**: Module dependencies, API specifications, edge cases
- **OBIR_Backend_Microservices_Architecture.md**: Technology stack, integration patterns, observability

---

## 14. Final Notes

1. Follow the **Implementation Checklist** step-by-step
2. Reference the **Sample Code Snippets** for guidance
3. Adhere to **MicroserviceGuide.md** and **DatabaseGuidelines.md** standards
4. Update **CHANGELOG.md** and **FolderStructureAndPurpose.md** after each task

**Service Naming Convention (from memory):** `OBIRClientManagement`

**Questions or Clarifications:** Refer to the referenced documents or escalate to the technical lead.

---

**End of Client Management Module Implementation Prompt**
