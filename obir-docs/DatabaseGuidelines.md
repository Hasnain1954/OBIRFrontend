# Database Design Guidelines for OBIR Microservices

### Use these rules whenever generating database schemas, migrations, ERDs, or SQL for any OBIR microservice.

---

## 1. General Principles
- One service — one database (bounded context ownership).
- Clear, consistent naming: `OBIR_<SERVICE_NAME>_DB_<ENV>` for database names. Use uppercase letters and underscores.
- Use lowercase + PascalCase for schemas and tables: e.g., Identity.tblPersonType.
- Normalization: Default to 3NF, denormalize only for performance.
- Mapping tables (many-to-many): Explicit tables named <Left>_<Right>_Map.
- Security-first: Encrypt PII, least-privilege users, audit logging, parameterized queries.
- No business logic or computed logic in the database layer.  -- All business logic belongs in the application layer.
- No stored procedures or functions.  -- All logic belongs in the application layer.
- No triggers.  -- All logic belongs in the application layer.
- No views.  -- All logic belongs in the application layer.

---

## 2. Table & Column Conventions

### Every table must include:
- `Id`        (primary key, uniqueidentifier, default NEWID())  -- Unique identifier for the record.
- `CreatedAt` (datetimeoffset, default SYSUTCDATETIME())  -- Timestamp when the record was created.
- `CreatedBy` (nullable)  -- User who created the record.
- `UpdatedAt` (nullable datetimeoffset)  -- Timestamp when the record was last updated.
- `UpdatedBy` (nullable)  -- User who last updated the record.
- `IsActive`  (bit, default 1)  -- Record is active flag.
- `IsDeleted` (bit, default 0)  -- Soft delete flag.

---

## 3. Relationships & Mapping Tables

### For many-to-many relationships, always create explicit mapping tables:
- Table name pattern: `<left>_<right>_map`
- Must include composite unique constraint:  
  `UNIQUE (<left>_id, <right>_id, tenant_id)`
- Must include indexing on foreign keys.

### Example: 

### Assessment.tblAssessmentProviderMap  -- Example mapping table for many-to-many relationship between Assessment and Provider.

- `AssessmentID` (foreign key)
- `ProviderID` (foreign key)
- `CreatedAt` (datetimeoffset, default SYSUTCDATETIME())  -- Timestamp when the record was created.
- `CreatedBy` (nullable)  -- User who created the record.
- `UpdatedAt` (nullable datetimeoffset)  -- Timestamp when the record was last updated.
- `UpdatedBy` (nullable)  -- User who last updated the record.
- `IsActive`  (bit, default 1)  -- Record is active flag.
- `IsDeleted` (bit, default 0)  -- Soft delete flag.

---

## 4. Security Requirements
- No sensitive data in plain text (passwords, tokens).
- Use salted & hashed passwords (never store raw or reversible values).
- PII columns should support encryption-at-rest.
- Use parameterized queries or ORM models (no dynamic SQL).
- Soft delete using `IsDeleted = 0`.

---

## 5. Microservice Boundaries
- The owning microservice is the ONLY writer to its database.
- Other services may only access data through:
  - Public API
  - Events (RabbitMQ)
  - Read replicas (if required)

### No cross-service foreign keys.

---

## 6. File Storage Rules
- Databases store ONLY metadata for documents.
- File binaries MUST be stored in object storage (S3, Azure Blob, etc.).

## 7. Deliverables Expected From Qoder
When asked to generate database for a microservice, Qoder must provide:
1. Complete normalized table schema (3NF)
2. Proper mapping tables (if required)
3. Indexing strategy
4. Sample DDL SQL (SQL Server format)

---

**Follow these rules exactly when designing OBIR microservice databases.**
