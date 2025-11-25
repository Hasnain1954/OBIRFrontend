# OBIR Client Management Database Schema

## Database Creation

```sql
-- Create Database
CREATE DATABASE OBIR_CLIENT_MANAGEMENT_DB_DEV;
GO

USE OBIR_CLIENT_MANAGEMENT_DB_DEV;
GO

-- Create Schema
CREATE SCHEMA Client;
GO
```

## Lookup Tables

### Client Status Lookup Table

```sql
-- Client Status Lookup Table
CREATE TABLE Client.tblClientStatus (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    StatusName NVARCHAR(50) NOT NULL UNIQUE,
    Description NVARCHAR(255) NULL,
    IsActive BIT DEFAULT 1
);
GO

-- Insert default statuses
INSERT INTO Client.tblClientStatus (Id, StatusName, Description) VALUES
('00000000-0000-0000-0000-000000000001', 'Active', 'Client is actively enrolled'),
('00000000-0000-0000-0000-000000000002', 'Transferred', 'Client has been transferred to another organization'),
('00000000-0000-0000-0000-000000000003', 'Archived', 'Client record is archived');
GO
```

### Country Lookup Table

```sql
-- Country Lookup Table (ISO 3166-1)
CREATE TABLE Client.tblCountry (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    CountryName NVARCHAR(100) NOT NULL UNIQUE,
    CountryCode NVARCHAR(2) NOT NULL UNIQUE,
    IsActive BIT DEFAULT 1
);
GO

-- Insert default countries
INSERT INTO Client.tblCountry (Id, CountryName, CountryCode) VALUES
('00000000-0000-0000-0000-000000000011', 'New Zealand', 'NZ'),
('00000000-0000-0000-0000-000000000012', 'Australia', 'AU'),
('00000000-0000-0000-0000-000000000013', 'Samoa', 'WS'),
('00000000-0000-0000-0000-000000000014', 'Tonga', 'TO'),
('00000000-0000-0000-0000-000000000015', 'Fiji', 'FJ');
GO
```

### Client Transfer Approval Status Lookup Table

```sql
-- Client Transfer Approval Status Lookup Table
CREATE TABLE Client.tblClientTransferApprovalStatus (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    StatusName NVARCHAR(50) NOT NULL UNIQUE,
    Description NVARCHAR(255) NULL,
    IsActive BIT DEFAULT 1
);
GO

-- Insert default approval statuses
INSERT INTO Client.tblClientTransferApprovalStatus (Id, StatusName, Description) VALUES
('00000000-0000-0000-0000-000000000021', 'Pending', 'Transfer is awaiting approval'),
('00000000-0000-0000-0000-000000000022', 'Approved', 'Transfer has been approved'),
('00000000-0000-0000-0000-000000000023', 'Rejected', 'Transfer has been rejected');
GO
```

## Main Tables

### Client Table

```sql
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
        REFERENCES Client.tblClientStatus(Id)
);
GO

-- Indexes for Client Table
CREATE NONCLUSTERED INDEX IX_tblClient_OrganizationId ON Client.tblClient(OrganizationId);
CREATE NONCLUSTERED INDEX IX_tblClient_StatusId ON Client.tblClient(StatusId);
CREATE NONCLUSTERED INDEX IX_tblClient_CreatedAt ON Client.tblClient(CreatedAt);
CREATE NONCLUSTERED INDEX IX_tblClient_NHI ON Client.tblClient(NHI) WHERE IsDeleted = 0;
GO
```

### Client Address Table

```sql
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
        REFERENCES Client.tblCountry(Id)
);
GO

-- Indexes for Client Address Table
CREATE NONCLUSTERED INDEX IX_tblClientAddress_ClientId ON Client.tblClientAddress(ClientId);
CREATE NONCLUSTERED INDEX IX_tblClientAddress_IsPrimary ON Client.tblClientAddress(ClientId, IsPrimary);
CREATE NONCLUSTERED INDEX IX_tblClientAddress_CountryId ON Client.tblClientAddress(CountryId);
GO
```

### Client Transfer Table

```sql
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
        REFERENCES Client.tblClientTransferApprovalStatus(Id)
);
GO

-- Indexes for Client Transfer Table
CREATE NONCLUSTERED INDEX IX_tblClientTransfer_ClientId ON Client.tblClientTransfer(ClientId);
CREATE NONCLUSTERED INDEX IX_tblClientTransfer_FromOrgId ON Client.tblClientTransfer(FromOrganizationId);
CREATE NONCLUSTERED INDEX IX_tblClientTransfer_ToOrgId ON Client.tblClientTransfer(ToOrganizationId);
CREATE NONCLUSTERED INDEX IX_tblClientTransfer_ApprovalStatusId ON Client.tblClientTransfer(ApprovalStatusId);
GO
```

### Client Note Table

```sql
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

## Database Cleanup (Optional - for development only)

```sql
-- WARNING: This will delete all data and drop the database
-- USE ONLY IN DEVELOPMENT ENVIRONMENT

USE master;
GO

IF EXISTS (SELECT name FROM sys.databases WHERE name = 'OBIR_CLIENT_MANAGEMENT_DB_DEV')
BEGIN
    ALTER DATABASE OBIR_CLIENT_MANAGEMENT_DB_DEV SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE OBIR_CLIENT_MANAGEMENT_DB_DEV;
END
GO
```

## Verification Queries

```sql
-- Verify schema creation
SELECT 
    TABLE_SCHEMA,
    TABLE_NAME,
    TABLE_TYPE
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_SCHEMA = 'Client'
ORDER BY TABLE_NAME;
GO

-- Verify lookup data
SELECT * FROM Client.tblClientStatus;
SELECT * FROM Client.tblCountry;
SELECT * FROM Client.tblClientTransferApprovalStatus;
GO

-- Check foreign key constraints
SELECT 
    fk.name AS ForeignKeyName,
    tp.name AS ParentTable,
    cp.name AS ParentColumn,
    tr.name AS ReferencedTable,
    cr.name AS ReferencedColumn
FROM sys.foreign_keys AS fk
INNER JOIN sys.tables AS tp ON fk.parent_object_id = tp.object_id
INNER JOIN sys.tables AS tr ON fk.referenced_object_id = tr.object_id
INNER JOIN sys.foreign_key_columns AS fkc ON fk.object_id = fkc.constraint_object_id
INNER JOIN sys.columns AS cp ON fkc.parent_column_id = cp.column_id AND fkc.parent_object_id = cp.object_id
INNER JOIN sys.columns AS cr ON fkc.referenced_column_id = cr.column_id AND fkc.referenced_object_id = cr.object_id
WHERE OBJECT_SCHEMA_NAME(tp.object_id) = 'Client'
ORDER BY tp.name, fk.name;
GO
```

## Notes

- **NHI Format**: 3 uppercase letters followed by 4 digits (e.g., ABC1234)
- **Soft Deletes**: All main tables use `IsDeleted` flag instead of hard deletes
- **Audit Fields**: `CreatedAt`, `CreatedBy`, `UpdatedAt`, `UpdatedBy` on all tables
- **Organization Isolation**: `OrganizationId` enforces multi-tenancy
- **Cascading Deletes**: Child records (addresses, transfers, notes) cascade when client is deleted
- **Lookup Tables**: Pre-populated with seed data using fixed GUIDs for consistency
- **Encryption**: PII fields should be encrypted at application level before storage
- **Indexes**: Optimized for common query patterns (organization, status, NHI lookups)
