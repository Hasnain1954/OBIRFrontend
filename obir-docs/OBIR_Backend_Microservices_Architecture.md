# OBIR — Backend Microservice Architecture (High Level)

**Date:** November 19, 2025  
**Author:** Technical Architecture Team  
**Version:** 0.1  
**Status:** Draft for Review

---

## Executive Summary

This document describes the high-level backend microservices architecture for the **Online Budget Information and Reporting (OBIR) System**, a disability support funding management platform for New Zealand's Ministry of Social Development. OBIR replaces legacy Excel-based workflows with a modern, scalable, cloud-native solution that supports assessment creation, indicative range calculation, funding plan management, workflow orchestration, and cross-organization reporting.

**Core Design Goals:**
- **Scalability:** Support 200+ concurrent users across all NASC/EGL organizations with 10,000+ assessments annually
- **Resilience:** High availability (99.5% uptime during business hours), fault isolation, and graceful degradation
- **Observability:** Comprehensive metrics, distributed tracing, structured logging, and real-time alerting
- **Security:** Zero-trust architecture, encryption at rest and in transit, MFA, SSO, RBAC with 7-tier access control
- **Independent Deployability:** Autonomous microservices with independent data stores, CI/CD pipelines, and release cycles

**Technology Stack:**
- **Runtime:** .NET 8 (C#), ASP.NET Core Minimal APIs / WebAPI
- **API Gateway:** Azure API Management (Managed Service) — routes requests, enforces authentication, rate-limiting, policies
- **Messaging:** RabbitMQ (async communication, event-driven workflows)
- **Data Stores:** SQL Server (per-service databases), Redis (distributed cache)
- **Orchestration:** Kubernetes (AKS/EKS/GKE), Helm for deployment
- **Observability:** Application Insights (distributed tracing, APM, error tracking), Prometheus (metrics collection at service level), Serilog + ELK/Loki (logs)
- **Infrastructure:** Terraform (IaC), GitHub Actions / Azure DevOps (CI/CD)
- **Security:** Azure Key Vault (secrets), TLS everywhere, Microsoft Entra (SSO/OIDC)

---

## Design Principles & Non-Functional Requirements

### Core Principles
1. **Single Responsibility:** Each microservice owns a bounded context (e.g., Assessment, Indicative Range, Funding Plan, Workflow, Reporting)
2. **Bounded Contexts:** Domain-driven design (DDD) principles; services align with business capabilities
3. **Fault Isolation:** Service failures must not cascade; circuit breakers, bulkheads, and timeouts enforced
4. **Eventual Consistency:** Accept eventual consistency for cross-service workflows; use saga patterns for distributed transactions
5. **Autonomy:** Services own their data stores, schema migrations, and deployment lifecycle
6. **API-First Design:** OpenAPI contracts versioned and published; client SDKs auto-generated
7. **Zero Trust Security:** Mutual TLS, JWT validation at gateway, claims-based authorization, least privilege DB access

### Non-Functional Requirements
- **Performance:** Page load < 2s, API response < 500ms (simple queries), calculation engine < 5s, dashboard refresh < 3s
- **Availability:** 99.5% uptime during operational hours (9 AM - 5 PM NZST, weekdays)
- **Scalability:** Horizontal scaling for stateless services, read replicas for reporting databases
- **Recoverability:** RTO < 4 hours, RPO < 1 hour; daily full backups, hourly incremental, 7-year retention
- **Observability:** Sub-second latency for metrics queries, 100% trace sampling in non-prod, 1% sampling in prod
- **Security:** TLS 1.3, AES-256 encryption at rest, MFA mandatory, audit logs immutable and retained for 7 years
- **Compliance:** New Zealand Privacy Act, MSD PII protection standards, WCAG 2.1 AA accessibility

---

## System Overview (C4 System Context)

OBIR integrates with external systems (Socrates reassessment triggers, NHI Registry for client validation, DSS Snowflake for analytics, BI tools, SSO providers, and digital signature services) and serves multiple user tiers: Contractors (Tier 1A), Providers (Tier 1B), Assessors (Tier 2A), Coordinators (Tier 2B), General Staff (Tier 3), Managers (Tier 4), DSS Staff (Tier 5), and System Administrators (Tier 6). The backend exposes RESTful APIs via an Ocelot API Gateway, which routes requests to domain-specific microservices.

**Key Actors:**
- **End Users:** Seven-tier RBAC (Contractors, Providers, Assessors, Coordinators, General Staff, Managers, DSS Staff, Admins)
- **External Systems:** Socrates (reassessment triggers), NHI Registry (client validation), Snowflake (analytics), BI Tools (reporting), SSO Provider, Digital Signature Service

**System Components:**
- **API Gateway (Azure API Management):** Single entry point with routing, authentication, rate limiting, policies
- **Core Microservices:** Authentication, Assessment, Indicative Range, Funding Plan, Workflow, Reporting, Administration, Integration
- **Data Layer:** SQL Server (5 databases), Redis Cache, RabbitMQ Event Bus
- **Communication:** HTTPS + JWT for user requests, OAuth/OIDC for SSO, REST/Events for external integrations

---

## Container View (C4 Container Diagrams)

Runtime containers include the API Gateway, microservices, databases, cache, message broker, and observability sidecars. Each microservice is deployed as an independent containerized workload in Kubernetes with dedicated SQL Server database instances (logical separation; can share physical server with schema-level isolation).

**Key Containers & Services:**

**API Gateway & Security:**
- **API Gateway (Ocelot):** Single entry point, routing, JWT validation, rate-limiting, circuit breaking, response caching
- **Session Management:** Distributed session storage in Redis
- **Audit Logging:** Immutable audit trail service

**Core Microservices (.NET 8):**
1. **Authentication & Identity Service:** User provisioning, MFA, SSO federation, session management
2. **Assessment Service:** Assessment creation/editing, draft management, question presentation, scoring, attribution tracking
3. **Indicative Range Calculation Service:** Range calculation, attribution review, service package recommendations, override management
4. **Funding Plan Service:** Plan creation, provider collaboration, free text editor integration, version management
5. **Review/Reassessment Service:** Historical assessment storage, reassessment workflow, outcome tracking, Socrates integration
6. **Reporting & Analytics Service:** Report generation, BI tool data exposure, cross-org reporting, dashboard builder
7. **Workflow Engine Service:** Workflow definition, step tracking, approval queue management, escalation handling
8. **Business Rules Engine Service:** Rule evaluation, conditional flagging, rule audit logging
9. **User Management & Administration Service:** User/org management, tier assignment, configuration (weightings, life stages)
10. **Document Service:** Document versioning, storage management, digital signature integration
11. **Audit Service:** Audit log viewer, compliance reporting, timeline tracking

**Data & Infrastructure:**
- **Databases (SQL Server):** Five logical schemas:
  - **Identity DB:** Users, organizations, sessions, MFA credentials, access tiers
  - **Assessment DB:** Assessments, questions, responses, attributions, versions
  - **Support DB:** Indicative ranges, service packages, funding plans, allocations
  - **Calculation DB:** Weightings, business rules, calculation parameters
  - **System DB:** Audit logs, workflow definitions, configurations, life stages
- **Message Broker (RabbitMQ):** Event-driven async communication (assessment completed, range approved, workflow triggered, reassessment initiated)
- **Cache (Redis):** Session storage, draft caching, NHI lookup caching, configuration caching, rate limit counters, deduplication keys
- **Blob Storage (Azure Blob / S3):** Assessment/plan/report documents, PDF versions, historical snapshots, digital signatures
- **Data Warehouse (Snowflake):** Nightly/weekly ETL export for analytics, trend analysis, cross-org reporting

**External Integrations:**
- **Microsoft Entra (Identity Provider):** OAuth 2.0/OIDC authentication, MFA, SSO federation
- **Socrates System:** Reassessment trigger events, completion confirmations
- **NHI Registry:** Client validation, cross-org lookup (privacy-protected)
- **BI Tools:** Data exposure API (read-only, tier-aware filtering)
- **Digital Signature Service:** Legal signature capture and verification

---

## Component View (C4 Component Diagrams)

Example: **Assessment Service** internal components (4-layer architecture).

**4-Layer Architecture Components:**

**API Layer (Presentation):**
- **REST API Endpoints:** Controllers using Minimal APIs or traditional Controllers
- **Request Validation:** Input validation, model binding
- **OpenAPI Specs:** Swagger documentation, client SDK generation

**Business Logic Layer (BL):**
- **CQRS Handlers:** MediatR command/query handlers for Create, Update, Delete, Query operations
- **Domain Services:** Business rule execution, calculation logic, orchestration
- **Domain Events:** AssessmentCompleted, AssessmentUpdated, published for downstream services

**Entity Layer:**
- **Domain Models:** Core entities (Assessment, AssessmentSection, AssessmentQuestion, AssessmentResponse, Attribution)
- **DTOs:** Separate data transfer objects for API contracts (CreateAssessmentDTO, UpdateAssessmentDTO, GetAssessmentDTO)
- **Interfaces:** Repository interfaces (IAssessmentRepository), Query interfaces (IAssessmentQueries)

**Infrastructure Layer:**
- **EF Core:** Object-relational mapping, repositories, Unit of Work pattern
- **Dapper:** Lightweight SQL for complex read models, performance-optimized queries
- **Database Migrations:** Entity Framework migrations for schema versioning and updates
- **Event Publisher:** RabbitMQ integration, Outbox Pattern for transactional event publishing
- **Health Checks:** Liveness (`/health/live`) and readiness (`/health/ready`) probes for Kubernetes
- **Prometheus Metrics:** Custom metrics for business operations (assessments created, calculation duration)

---

## Container Architecture Notes

### Database Schema Organization
Each microservice owns its database schema within the logical databases:

```
Primary SQL Server Instance
├── Identity DB
│   ├── [Identity].[tblUser]
│   ├── [Identity].[tblUserTier]
│   ├── [Identity].[tblUserOrganization]
│   ├── [Identity].[tblOrganization]
│   └── [Identity].[tblUserSession]
├── Assessment DB
│   ├── [Assessment].[tblAssessment]
│   ├── [Assessment].[tblAssessmentSection]
│   ├── [Assessment].[tblAssessmentQuestion]
│   ├── [Assessment].[tblAssessmentResponse]
│   ├── [Assessment].[tblLikertRating]
│   ├── [Assessment].[tblAssessmentAttribution]
│   └── [Assessment].[tblOutboxEvents]
├── Support DB
│   ├── [Support].[tblIndicativeRange]
│   ├── [Support].[tblRangeAttribution]
│   ├── [Support].[tblServicePackage]
│   ├── [Support].[tblRangeServicePackage]
│   ├── [Support].[tblFunderAllocation]
│   ├── [Support].[tblFundingPlan]
│   ├── [Support].[tblFundingPlanItem]
│   └── [Support].[tblPlanCollaboration]
├── Calculation DB
│   ├── [Calculation].[tblCalculationWeighting]
│   ├── [Calculation].[tblBusinessRule]
│   ├── [Calculation].[tblDomain]
│   └── [Calculation].[tblLifeStage]
└── System DB
    ├── [System].[tblAuditLog]
    ├── [System].[tblWorkflowDefinition]
    ├── [System].[tblWorkflowInstance]
    ├── [System].[tblWorkflowStep]
    ├── [System].[tblApprovalQueue]
    ├── [System].[tblClient]
    └── [System].[tblClientTransfer]
```

### Microservice Dependencies
- **Assessment Service:** Owns Identity, Assessment DBs; calls NHI Registry
- **Indicative Range Service:** Owns Support, Calculation DBs; consumes AssessmentCompleted event
- **Funding Plan Service:** Owns Support DB; consumes IndicativeRangeApproved event
- **Review/Reassessment Service:** Reads Assessment, Support DBs; calls Socrates API
- **Reporting & Analytics Service:** Read-only access to all DBs; publishes to Snowflake
- **Workflow Engine:** Owns System DB; orchestrates approval workflows
- **Business Rules Engine:** Owns Calculation DB; evaluates rules on Assessment completion
- **User Management:** Owns Identity DB; coordinates with Authentication Service

---

## Integration Patterns & Communication

### Synchronous Communication (REST/HTTP)
- **Primary Protocol:** REST over HTTPS (JSON payloads)
- **Versioning Strategy:** URL-based versioning (`/api/v1/assessments`, `/api/v2/assessments`) and header-based versioning (`Accept: application/vnd.obir.v1+json`) for backward compatibility
- **API Contracts:** OpenAPI 3.0 specs published per service; client SDKs generated via NSwag or Swashbuckle
- **Gateway Routing:** Ocelot routes `/api/v1/assessments/*` → Assessment Service, `/api/v1/ranges/*` → Indicative Range Service
- **HTTP Methods:** All GET operations are handled through POST requests at the gateway level for enhanced security (prevents sensitive data exposure in URLs and logs)
- **Timeouts:** Default 30s for read operations, 60s for write operations, 120s for long-running calculations
- **Retry Policy:** Exponential backoff (3 retries, 2s/4s/8s delays) for transient failures (HTTP 429, 503, 504)

### Asynchronous Communication (RabbitMQ)
- **Messaging Patterns:** Publish/subscribe for domain events, queue-per-consumer for commands
- **Exchange Topology:** Topic exchange for event routing (e.g., `obir.events.assessment.*`, `obir.events.workflow.*`)
- **Message Format:** JSON with CloudEvents schema (event type, source, data, timestamp, correlation ID)
- **Idempotency:** All event handlers must be idempotent; use event deduplication via Redis (store message ID + TTL)
- **Dead Letter Queues (DLQ):** Failed messages routed to DLQ after 3 retries; manual intervention required
- **Example Events:**
  - `AssessmentCompleted`: Published by Assessment Service, consumed by Indicative Range Service and Reporting Service
  - `IndicativeRangeApproved`: Published by Indicative Range Service, consumed by Funding Plan Service and Workflow Service
  - `WorkflowStepCompleted`: Published by Workflow Service, consumed by Notification Service

### Saga Patterns (Distributed Transactions)
- **Choreography-Based Saga:** Recommended for most workflows (e.g., Assessment → Indicative Range → Funding Plan)
  - Each service publishes domain events; downstream services react autonomously
  - Compensating transactions for rollback (e.g., `AssessmentRejected` triggers cleanup in downstream services)
- **Orchestration-Based Saga:** Use for complex multi-step workflows requiring centralized control (e.g., Manager Approval Workflow)
  - Workflow Service acts as orchestrator, sends commands to services, tracks state
- **Outbox Pattern:** Ensures atomicity of database writes and event publishing
  - Insert domain event into `OutboxEvents` table within same transaction as aggregate update
  - Background worker polls outbox table, publishes events to RabbitMQ, marks as published
  - Alternative: Use CDC (Change Data Capture) with Debezium to stream outbox events

```csharp
// Example: Outbox Pattern in Assessment Service
public async Task<Result> CompleteAssessmentAsync(Guid assessmentId)
{
    using var transaction = await _dbContext.Database.BeginTransactionAsync();
    try
    {
        var assessment = await _repository.GetByIdAsync(assessmentId);
        assessment.MarkAsCompleted();
        
        // Insert outbox event
        var outboxEvent = new OutboxEvent
        {
            EventType = "AssessmentCompleted",
            AggregateId = assessmentId,
            Payload = JsonSerializer.Serialize(new AssessmentCompletedEvent(assessmentId)),
            CreatedAt = DateTime.UtcNow
        };
        _dbContext.OutboxEvents.Add(outboxEvent);
        
        await _dbContext.SaveChangesAsync();
        await transaction.CommitAsync();
        return Result.Success();
    }
    catch (Exception ex)
    {
        await transaction.RollbackAsync();
        return Result.Failure(ex.Message);
    }
}
```

---

## Gateway (Azure API Management) Responsibilities & Configuration

**Azure API Management Responsibilities:**
1. **Routing:** Path-based and header-based routing to downstream services
2. **Authentication:** JWT Bearer token validation via policies, claim extraction, forwarding to services
3. **Authorization:** Policy-based authorization (e.g., require `tier` claim for `/api/v1/admin/*`)
4. **Rate Limiting:** Per-product rate limits (tiers map to products: Standard, Professional, Enterprise)
5. **Request/Response Transformation:** Rewrite rules, header manipulation, GET-to-POST conversion (security)
6. **Request Aggregation:** Combine multiple downstream requests into single response (optional)
7. **Response Caching:** Cache GET responses for configured TTL
8. **Load Balancing:** Round-robin across multiple backend instances
9. **Monitoring:** Native integration with Application Insights for telemetry

**Azure API Management Configuration:**

Configuration is managed via:
- **Azure Portal:** Interactive UI for policies, backends, products
- **Terraform/ARM Templates:** Infrastructure as Code for repeatable deployments
- **Azure CLI:** Script-based management

Key resources:
- **APIs:** Represent microservices (Assessment, Range, Funding Plan, etc.)
- **Operations:** Individual endpoints (POST /assessments, GET /assessments/{id}, etc.)
- **Policies:** XML-based rules defining behavior (authentication, rate-limiting, transformation)
- **Products:** Collections of APIs with quotas and tiers
- **Named Values:** Centralized configuration (service URLs, secrets from Key Vault)

**Example APIM Policy (JWT Validation + Rate Limiting):**

```xml
<policies>
  <inbound>
    <!-- Validate JWT Token -->
    <validate-jwt header-name="Authorization" failed-validation-httpcode="401">
      <openid-config url="https://login.microsoftonline.com/{tenant-id}/v2.0/.well-known/openid-configuration" />
      <audiences>
        <audience>api://obir-backend</audience>
      </audiences>
    </validate-jwt>
    
    <!-- Rate Limit by Tier -->
    <rate-limit-by-key calls="100" renewal-period="60" 
      counter-key="@(context.Request.Headers.GetValueOrDefault('Authorization'))" />
  </inbound>
  
  <outbound>
    <!-- Log to Application Insights -->
    <log-to-eventhub logger-id="app-insights" />
  </outbound>
</policies>
```

---



---

## Data Architecture

### Per-Service Database Ownership
Each microservice owns its database schema, migrations, and data model. Services **never** query another service's database directly; cross-service data access requires API calls or eventual consistency via events.

**Database Schema Organization:**
1. **Identity DB:** Users, Organizations, Sessions, MFA credentials, Access Tiers
2. **Assessment DB:** Assessments, Questions, Responses, Attributions, Versions
3. **Support DB:** Indicative Ranges, Service Packages, Funding Plans, Allocations
4. **Calculation DB:** Weightings, Business Rules, Calculation Parameters
5. **System DB:** Audit Logs, Workflow Definitions, Configurations, Life Stages

**Schema Migrations:**
- **Tool:** EF Core Migrations (code-first) or Flyway (SQL-first)
- **Strategy:** Versioned migrations applied on service startup or via init containers in Kubernetes
- **Rollback:** Maintain backward-compatible migrations; use feature flags to toggle new columns/tables

**Cross-Service Queries:**
- **Anti-Pattern:** Direct DB access across services (violates bounded context)
- **Correct Approach:** API calls for real-time data, event-driven replication for read models
- **Example:** Reporting Service maintains denormalized read models populated via events (e.g., `AssessmentCompleted` → insert into reporting DB)

**Data Replication & Reporting:**
- **ETL to Snowflake:** Scheduled batch export (nightly) via Integration Service
- **Read Models:** CQRS pattern; separate read models optimized for queries (denormalized, indexed)
- **Change Data Capture (CDC):** Use SQL Server CDC or Debezium to stream changes to Kafka/RabbitMQ, replicate to read models

**Data Retention:**
- **Hot Storage:** 5 years (operational queries)
- **Warm Storage:** 5-7 years (archival, compliance)
- **Cold Storage:** 7+ years (Snowflake, Azure Archive Blob)

---

## Authentication & Authorization

### Third-Party Identity Provider (Microsoft Entra)
- **Implementation Owner:** External authentication team (not OBIR backend team)
- **Provider:** Microsoft Entra (formerly Azure AD) Registration Application System
- **Integration Type:** Third-party API consumed by OBIR backend
- **Protocol:** OAuth 2.0 / OpenID Connect (OIDC)
- **Token Types:** JWT access tokens (short-lived, 15 min), refresh tokens (long-lived, 7 days)
- **MFA:** Managed by Entra; TOTP, SMS, or Authenticator app enforced at identity provider level
- **SSO:** SAML 2.0 or OIDC federation for government SSO integration (Release 3)

### OBIR Backend Responsibilities
The OBIR backend does **not** implement authentication logic. The backend team is responsible for:
1. **JWT Validation:** Validate tokens issued by Microsoft Entra at the API Gateway (Ocelot)
2. **Claims Extraction:** Extract user claims (user ID, tier, organization ID, roles) from JWT payload
3. **Authorization Enforcement:** Implement tier-based access control (7-tier RBAC) based on claims
4. **Token Introspection (Optional):** Call Entra token introspection endpoint for revocation checks (if required)
5. **User Profile Synchronization:** Sync user metadata (tier, organization) from Entra to OBIR Identity DB via API calls or webhooks

### Authentication Flow
1. **User Login:** UI → Microsoft Entra API → returns `id_token` (identity) and `access_token` (API access)
2. **API Request:** UI → Ocelot Gateway (validates JWT signature, expiry, audience, issuer using Entra's public JWKS endpoint) → forwards to downstream service with `Authorization: Bearer <token>` header
3. **Service-Level Authorization:** Each service validates JWT claims (user ID, tier, organization ID) and enforces tier-based access control
4. **Token Refresh:** UI sends `refresh_token` to Microsoft Entra API → returns new `access_token` (no OBIR backend involvement)

**Example JWT Claims (Issued by Microsoft Entra):**
```json
{
  "sub": "user-123",
  "email": "assessor@nasc.org.nz",
  "tier": "2A",
  "org_id": "org-456",
  "roles": ["Assessor"],
  "exp": 1732003200,
  "iss": "https://login.microsoftonline.com/{tenant-id}/v2.0",
  "aud": "api://obir-backend"
}
```

**Note:** The exact claim structure depends on Microsoft Entra configuration. The OBIR backend team must coordinate with the authentication team to:
- Define custom claims for `tier` and `org_id`
- Map Entra roles to OBIR access tiers
- Configure audience (`aud`) and issuer (`iss`) values

### Authorization Models
- **Role-Based Access Control (RBAC):** Seven tiers (1A-6); roles mapped to permissions (e.g., Tier 1A: create assessments only)
- **Policy-Based Authorization:** ASP.NET Core policy requirements (e.g., `[Authorize(Policy = "CanApproveRanges")]`)
- **Resource-Based Authorization:** Check ownership (e.g., user can only modify their own drafts)

**Integration with Microsoft Entra:**
- User roles and tiers are managed in Microsoft Entra (via app roles or custom claims)
- OBIR backend reads `tier` and `roles` claims from JWT
- OBIR Identity DB stores a local copy of user-tier-organization mappings for fast lookups (synced via API or webhooks)

**Example Authorization Policy:**
```csharp
services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.Authority = "https://login.microsoftonline.com/{tenant-id}/v2.0";
        options.Audience = "api://obir-backend";
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true
        };
    });

services.AddAuthorization(options =>
{
    options.AddPolicy("CanApproveRanges", policy =>
        policy.RequireClaim("tier", "4", "5", "6")); // Managers, DSS Staff, Admins

    options.AddPolicy("CanViewCrossOrg", policy =>
        policy.RequireClaim("tier", "5", "6")); // DSS Staff, Admins
});
```

**User Synchronization API Call (Optional):**
If Microsoft Entra does not include all required claims in the JWT, the OBIR backend can call Entra's Graph API to fetch additional user metadata:
```csharp
public async Task<UserProfile> GetUserProfileAsync(string userId)
{
    var httpClient = _httpClientFactory.CreateClient("EntraGraphAPI");
    var response = await httpClient.GetAsync($"https://graph.microsoft.com/v1.0/users/{userId}");
    response.EnsureSuccessStatusCode();
    return await response.Content.ReadFromJsonAsync<UserProfile>();
}
```
```

---

## Reliability, Resilience & Fault Tolerance

### Circuit Breakers (Polly)
- **Purpose:** Prevent cascade failures; fail fast when downstream service is unhealthy
- **Configuration:** Open circuit after 5 consecutive failures, half-open after 30s, close after 3 successful requests
- **Implementation:** Polly policies injected into `HttpClient` or service calls

```csharp
services.AddHttpClient<IAssessmentServiceClient, AssessmentServiceClient>()
    .AddPolicyHandler(GetRetryPolicy())
    .AddPolicyHandler(GetCircuitBreakerPolicy());

static IAsyncPolicy<HttpResponseMessage> GetRetryPolicy() =>
    HttpPolicyExtensions
        .HandleTransientHttpError()
        .WaitAndRetryAsync(3, retryAttempt => TimeSpan.FromSeconds(Math.Pow(2, retryAttempt)));

static IAsyncPolicy<HttpResponseMessage> GetCircuitBreakerPolicy() =>
    HttpPolicyExtensions
        .HandleTransientHttpError()
        .CircuitBreakerAsync(5, TimeSpan.FromSeconds(30));
```

### Retry Policies
- **Exponential Backoff:** 3 retries with 2s, 4s, 8s delays for transient failures (HTTP 429, 503, 504)
- **Idempotency:** All retryable operations must be idempotent (e.g., use idempotency keys in request headers)

### Bulkhead Isolation
- **Thread Pool Isolation:** Limit concurrent requests to external services (e.g., max 10 concurrent NHI lookups)
- **Rate Limiting:** Per-client and per-service rate limits prevent resource exhaustion

### Idempotency Keys
- **Client-Provided Keys:** UI sends `Idempotency-Key` header (e.g., UUID) for POST/PUT requests
- **Server-Side Deduplication:** Service stores key + response hash in Redis; returns cached response for duplicate requests

### Health Checks
- **Liveness Probe:** `/health/live` (returns 200 if process is running)
- **Readiness Probe:** `/health/ready` (returns 200 if service can handle requests; checks DB, cache, MQ connectivity)
- **Kubernetes Integration:** Configure liveness/readiness probes in pod spec; K8s restarts unhealthy pods

```yaml
# Kubernetes deployment snippet
livenessProbe:
  httpGet:
    path: /health/live
    port: 80
  initialDelaySeconds: 10
  periodSeconds: 10

readinessProbe:
  httpGet:
    path: /health/ready
    port: 80
  initialDelaySeconds: 5
  periodSeconds: 5
```

---

## Observability & Monitoring

### Metrics (Prometheus)
- **Instrumentation:** Use `prometheus-net` NuGet package; expose `/metrics` endpoint
- **Default Metrics:** HTTP request duration, request count, error rate, active connections, GC stats, thread pool usage
- **Custom Metrics:** Business metrics (e.g., assessments created per hour, indicative range calculation time, approval queue depth)
- **Prometheus Scraping:** Prometheus server scrapes `/metrics` every 15s
- **Grafana Dashboards:** Pre-built dashboards for latency percentiles (p50, p95, p99), error rates, throughput

**Example Metrics:**
```csharp
using Prometheus;

private static readonly Counter AssessmentCreatedCounter = Metrics.CreateCounter(
    "obir_assessments_created_total", "Total assessments created");

private static readonly Histogram CalculationDuration = Metrics.CreateHistogram(
    "obir_range_calculation_duration_seconds", "Indicative range calculation duration");

public async Task<IndicativeRange> CalculateAsync(Guid assessmentId)
{
    using (CalculationDuration.NewTimer())
    {
        // Calculation logic
        var range = await _calculator.CalculateIndicativeRangeAsync(assessmentId);
        AssessmentCreatedCounter.Inc();
        return range;
    }
}
```

**Prometheus Configuration in Program.cs:**
```csharp
app.UseHttpMetrics(); // Track HTTP metrics
app.MapMetrics();     // Expose /metrics endpoint
```

### Tracing & Error Tracking (Application Insights Only)

#### Application Insights (Primary APM & Error Tracking)
- **Purpose:** Distributed tracing, performance monitoring, dependency tracking, request telemetry, **error tracking** (replaces Sentry)
- **Instrumentation:** Use `Microsoft.ApplicationInsights.AspNetCore` NuGet package
- **Auto-Instrumentation:** HTTP requests, SQL queries, Redis calls, RabbitMQ messages, external HTTP calls, exceptions
- **Custom Telemetry:** Track custom events, metrics, and dependencies
- **Correlation:** Automatic correlation of telemetry across services using `Operation-Id` and `Request-Id` headers
- **Sampling:** Adaptive sampling enabled by default (reduces cost while maintaining trace fidelity)
- **Error Tracking:** All exceptions, warnings, and errors are automatically captured and sent to Application Insights
- **Integration:** Native Azure integration; supports on-prem via ingestion endpoint

**Application Insights Configuration:**
```csharp
// Program.cs
builder.Services.AddApplicationInsightsTelemetry(options =>
{
    options.ConnectionString = builder.Configuration["ApplicationInsights:ConnectionString"];
    options.EnableAdaptiveSampling = true;
    options.EnableDependencyTrackingTelemetryModule = true;
    options.EnableRequestTrackingTelemetryModule = true;
});

builder.Services.AddApplicationInsightsTelemetryProcessor<CustomTelemetryProcessor>();
```

**appsettings.json:**
```json
{
  "ApplicationInsights": {
    "ConnectionString": "InstrumentationKey=<your-key>;IngestionEndpoint=https://australiaeast-1.in.applicationinsights.azure.com/"
  }
}
```

**Custom Telemetry Example:**
```csharp
using Microsoft.ApplicationInsights;
using Microsoft.ApplicationInsights.DataContracts;

public class AssessmentService
{
    private readonly TelemetryClient _telemetryClient;

    public AssessmentService(TelemetryClient telemetryClient)
    {
        _telemetryClient = telemetryClient;
    }

    public async Task<Assessment> CreateAssessmentAsync(CreateAssessmentRequest request)
    {
        using var operation = _telemetryClient.StartOperation<RequestTelemetry>("CreateAssessment");
        try
        {
            var assessment = await _repository.CreateAsync(request);
            _telemetryClient.TrackEvent("AssessmentCreated", new Dictionary<string, string>
            {
                ["AssessmentId"] = assessment.Id.ToString(),
                ["LifeStage"] = assessment.LifeStageId.ToString(),
                ["Tier"] = request.UserTier
            });
            return assessment;
        }
        catch (Exception ex)
        {
            _telemetryClient.TrackException(ex);
            operation.Telemetry.Success = false;
            throw;
        }
    }
}
```

### Logging (Serilog + ELK / Loki)
- **Structured Logging:** JSON format with correlation IDs, user IDs, trace IDs, operation IDs (Application Insights)
- **Log Levels:** Error (exceptions, sent to Sentry), Warning (validation failures), Info (state changes), Debug (diagnostics)
- **Centralized Logging:** Serilog → Logstash → Elasticsearch → Kibana or Serilog → Grafana Loki
- **Log Correlation:** Include `TraceId`, `UserId`, `TenantId`, `OperationId` in all log entries
- **Integration:** Serilog automatically enriches logs with Application Insights `Operation-Id` for correlation

**Example Serilog Configuration:**
```csharp
using Serilog;
using Serilog.Formatting.Json;
using Serilog.Sinks.Elasticsearch;

Log.Logger = new LoggerConfiguration()
    .MinimumLevel.Information()
    .Enrich.WithProperty("Application", "OBIR-AssessmentService")
    .Enrich.FromLogContext()
    .Enrich.WithMachineName()
    .Enrich.WithThreadId()
    .WriteTo.Console(new JsonFormatter())
    .WriteTo.Sentry(options =>
    {
        options.Dsn = builder.Configuration["Sentry:Dsn"];
        options.MinimumEventLevel = LogEventLevel.Error;
    })
    .WriteTo.Elasticsearch(new ElasticsearchSinkOptions(new Uri("http://elasticsearch:9200"))
    {
        AutoRegisterTemplate = true,
        IndexFormat = "obir-logs-{0:yyyy.MM.dd}",
        ModifyConnectionSettings = conn => conn.BasicAuthentication("elastic", "password")
    })
    .CreateLogger();

builder.Host.UseSerilog();
```

**Contextual Logging Example:**
```csharp
using Serilog;
using Microsoft.ApplicationInsights;

public async Task<FundingPlan> CreatePlanAsync(CreatePlanRequest request)
{
    using (LogContext.PushProperty("AssessmentId", request.AssessmentId))
    using (LogContext.PushProperty("UserId", _currentUser.Id))
    {
        Log.Information("Creating funding plan for assessment {AssessmentId}", request.AssessmentId);
        try
        {
            var plan = await _planService.CreateAsync(request);
            Log.Information("Funding plan {PlanId} created successfully", plan.Id);
            return plan;
        }
        catch (Exception ex)
        {
            Log.Error(ex, "Failed to create funding plan for assessment {AssessmentId}", request.AssessmentId);
            throw;
        }
    }
}
```

### Dashboards & Alerting
- **Grafana Dashboards:** Service-level SLIs (latency, error rate, throughput), infrastructure metrics (CPU, memory, disk)
- **Application Insights Dashboards:** End-to-end transaction traces, dependency maps, failure analysis, performance trends
- **Sentry Dashboards:** Error frequency, release health, affected users, stack trace aggregation
- **Alerting Rules:** 
  - Slack/PagerDuty alerts for high error rates (>1%), high latency (p99 > 5s), queue depth > 1000
  - Sentry alerts for new error types, regression spikes, critical exceptions
  - Application Insights alerts for dependency failures, availability drops, slow queries
- **SLO Tracking:** Track SLOs (99.5% uptime, 95th percentile latency < 1s); burn rate alerts for SLO violations

**Example Application Insights Alert (via Terraform):**
```hcl
resource "azurerm_monitor_metric_alert" "high_error_rate" {
  name                = "obir-high-error-rate"
  resource_group_name = azurerm_resource_group.obir.name
  scopes              = [azurerm_application_insights.obir.id]
  description         = "Alert when error rate exceeds 1%"
  severity            = 2
  frequency           = "PT1M"
  window_size         = "PT5M"

  criteria {
    metric_namespace = "Microsoft.Insights/components"
    metric_name      = "requests/failed"
    aggregation      = "Average"
    operator         = "GreaterThan"
    threshold        = 1.0
  }

  action {
    action_group_id = azurerm_monitor_action_group.pagerduty.id
  }
}
```

**Example Sentry Alert Rule:**
```yaml
# .sentryclirc or sentry.properties
defaults.project=obir-backend
defaults.org=your-org

# Alert rule: notify on new errors
type: issue.first_seen
actions:
  - type: slack
    channel: "#obir-alerts"
    message: "New error in {project}: {title}"
```

---

## Security & Compliance

### TLS Everywhere
- **Ingress:** HTTPS only; TLS 1.3 with strong cipher suites; certificates from Let's Encrypt or Azure Key Vault
- **Service-to-Service:** Mutual TLS (mTLS) optional for high-security environments; Istio/Linkerd service mesh recommended

### Secrets Management
- **Storage:** Azure Key Vault (cloud) or HashiCorp Vault (on-prem)
- **Access:** Managed identities (Azure) or Kubernetes service accounts (vault-agent sidecar)
- **Rotation:** Automatic secret rotation; 90-day rotation policy for DB credentials, API keys

### Network Segmentation
- **Kubernetes Network Policies:** Restrict pod-to-pod communication; only allow gateway → services, services → databases
- **Firewall Rules:** SQL Server accessible only from service subnets; RabbitMQ accessible only from service pods

### Database Security
- **Least Privilege:** Each service has dedicated SQL user with schema-scoped permissions (e.g., `AssessmentService_User` can only access `Assessment` schema)
- **Encryption at Rest:** TDE (Transparent Data Encryption) for SQL Server
- **Connection Strings:** Stored in Key Vault; injected at runtime via environment variables

### PII Handling
- **Encryption:** Encrypt sensitive fields (NHI, names, DOB) at application level using AES-256 (keys in Key Vault)
- **Audit Logs:** Log all PII access (client record views, NHI lookups); immutable audit logs retained for 7 years
- **Data Masking:** Mask PII in logs; redact in non-production environments

### Compliance
- **New Zealand Privacy Act:** Right to access, right to correction, right to erasure (anonymize data)
- **MSD PII Standards:** Follow MSD-specific guidelines for data handling, encryption, and retention
- **WCAG 2.1 AA:** Accessibility compliance for UI (not covered in backend architecture but enforced at frontend)

---

## Deployment & Infrastructure

### Target Platform: Kubernetes
- **Recommended:** Azure Kubernetes Service (AKS) — aligns with Microsoft Entra integration
- **Alternative:** Amazon EKS or Google GKE (requires additional Entra federation configuration)
- **Alternative:** Azure App Service (if Kubernetes expertise unavailable; reduced flexibility)

### Infrastructure as Code (Terraform)
- **Modules:** VPC/VNet, subnets, AKS cluster, SQL Server managed instances, Redis cluster, RabbitMQ (AKS-hosted or cloud-managed)
- **State Management:** Remote state in Azure Blob Storage or Terraform Cloud

**Example Terraform Module Structure:**
```
terraform/
├── environments/
│   ├── dev/
│   ├── staging/
│   └── prod/
├── modules/
│   ├── aks/
│   ├── sql-server/
│   ├── redis/
│   └── rabbitmq/
└── main.tf
```

### Helm Charts (Application Deployment)
- **Chart Structure:** One Helm chart per microservice with values per environment (dev, staging, prod)
- **Shared Charts:** Use Helm umbrella chart for common dependencies (Prometheus, Grafana, Jaeger)

**Example Helm Values (Assessment Service):**
```yaml
replicaCount: 3
image:
  repository: obir.azurecr.io/assessment-service
  tag: "1.2.3"
resources:
  limits:
    cpu: "1000m"
    memory: "1Gi"
  requests:
    cpu: "500m"
    memory: "512Mi"
env:
  - name: ConnectionStrings__AssessmentDb
    valueFrom:
      secretKeyRef:
        name: sql-secrets
        key: assessment-db-connection
  - name: RabbitMQ__Host
    value: "rabbitmq.obir-prod.svc.cluster.local"
```

### CI/CD Pipeline (GitHub Actions)
1. **Build:** Restore dependencies, compile .NET 8 projects, run unit tests
2. **Static Analysis:** Run SonarQube, Roslyn analyzers, dependency vulnerability scan (Dependabot)
3. **Container Image:** Build Docker image, scan with Trivy/Clair, push to Azure Container Registry
4. **Deploy to Dev:** Helm upgrade to dev namespace, run smoke tests
5. **Deploy to Staging:** Manual approval, Helm upgrade to staging, run integration/contract tests
6. **Deploy to Prod:** Canary deployment (10% traffic → 50% → 100%), monitor error rates, auto-rollback on failure

**Example GitHub Actions Workflow:**
```yaml
name: CI/CD Pipeline
on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup .NET 8
        uses: actions/setup-dotnet@v3
        with:
          dotnet-version: '8.0.x'
      - name: Restore dependencies
        run: dotnet restore
      - name: Build
        run: dotnet build --no-restore
      - name: Test
        run: dotnet test --no-build --verbosity normal
      - name: Build Docker Image
        run: docker build -t obir.azurecr.io/assessment-service:${{ github.sha }} .
      - name: Push to ACR
        run: |
          echo ${{ secrets.ACR_PASSWORD }} | docker login obir.azurecr.io -u ${{ secrets.ACR_USERNAME }} --password-stdin
          docker push obir.azurecr.io/assessment-service:${{ github.sha }}

  deploy-dev:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Dev
        run: |
          helm upgrade assessment-service ./helm/assessment-service \
            --set image.tag=${{ github.sha }} \
            --namespace obir-dev
```

### Deployment Strategies
- **Canary Deployment:** Gradual rollout (10% → 50% → 100%); monitor metrics, auto-rollback on error rate spike
- **Blue/Green Deployment:** Maintain two environments (blue = current, green = new); switch traffic after validation
- **Feature Flags:** Use LaunchDarkly or custom feature flag service; toggle features without redeployment

---

## Operational Runbook (High-Level)

### Common Failure Scenarios

#### 1. Message Backlog in RabbitMQ
- **Symptom:** Queue depth > 1000, delayed event processing
- **Root Cause:** Consumer service down, slow processing, or event storm
- **Remediation:**
  - Scale consumer service horizontally (increase pod replicas)
  - Check consumer logs for exceptions
  - Drain dead-letter queue, replay failed messages
  - Implement backpressure (rate-limit event publishers)

#### 2. Database Connection Pool Exhaustion
- **Symptom:** `TimeoutException` connecting to SQL Server
- **Root Cause:** Connection leak, slow queries, or insufficient pool size
- **Remediation:**
  - Check connection pool metrics in Prometheus
  - Identify slow queries via SQL Server DMVs or Application Insights
  - Increase `MaxPoolSize` in connection string (default: 100)
  - Fix connection leaks (ensure `using` statements or explicit disposal)

#### 3. Authentication Service Outage
- **Symptom:** All API requests return 401 Unauthorized
- **Root Cause:** Identity provider down, certificate expired, or misconfigured JWT validation
- **Remediation:**
  - Check identity provider status (Azure AD B2C health dashboard)
  - Verify JWT signing certificate expiry in Key Vault
  - Fallback: Enable cached token validation (short-term mitigation)

### Routine Maintenance
- **Database Backups:** Daily full backups at 2 AM NZST, hourly incremental backups
- **Certificate Rotation:** Automated via cert-manager in Kubernetes; 30-day renewal window for Let's Encrypt
- **Dependency Updates:** Monthly patch cycle; critical security patches within 24 hours
- **Capacity Planning:** Quarterly review of resource usage, scale vertically/horizontally as needed

---

## Example API Contract (OpenAPI Snippet)

**Assessment Service - Create Assessment**

```yaml
openapi: 3.0.0
info:
  title: OBIR Assessment Service API
  version: 1.0.0
paths:
  /api/v1/assessments:
    post:
      summary: Create a new assessment
      operationId: createAssessment
      tags:
        - Assessments
      security:
        - BearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CreateAssessmentRequest'
      responses:
        '201':
          description: Assessment created successfully
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/AssessmentResponse'
        '400':
          description: Invalid request
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ErrorResponse'
        '401':
          description: Unauthorized
        '429':
          description: Rate limit exceeded
          headers:
            Retry-After:
              schema:
                type: integer
                description: Seconds to wait before retrying

components:
  schemas:
    CreateAssessmentRequest:
      type: object
      required:
        - clientId
        - lifeStageId
      properties:
        clientId:
          type: string
          format: uuid
        lifeStageId:
          type: string
          format: uuid
        planTemplateId:
          type: string
          format: uuid
    AssessmentResponse:
      type: object
      properties:
        assessmentId:
          type: string
          format: uuid
        clientId:
          type: string
          format: uuid
        status:
          type: string
          enum: [Draft, Completed, Historical]
        createdAt:
          type: string
          format: date-time
    ErrorResponse:
      type: object
      properties:
        error:
          type: string
        message:
          type: string
        traceId:
          type: string

  securitySchemes:
    BearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
```

**Client SDK Generation:**
- Use NSwag CLI: `nswag openapi2csclient /input:openapi.yaml /output:AssessmentServiceClient.cs`
- Publish NuGet package for internal consumption

---

## Dev DX & Code Structure (.NET 8)

### Solution Organization
```
OBIR.sln
├── src/
│   ├── ApiGateway/
│   │   └── OBIR.ApiGateway/
│   ├── Services/
│   │   ├── OBIR.Assessment.API/
│   │   ├── OBIR.Assessment.Application/  (CQRS handlers, MediatR)
│   │   ├── OBIR.Assessment.Domain/       (Entities, Value Objects)
│   │   ├── OBIR.Assessment.Infrastructure/ (EF Core, Repositories)
│   │   ├── OBIR.Range.API/
│   │   ├── OBIR.Range.Application/
│   │   └── ...
│   └── Shared/
│       ├── OBIR.Contracts/               (Shared DTOs, Events)
│       ├── OBIR.Observability/           (Logging, Metrics, Tracing)
│       └── OBIR.Common/                  (Extensions, Utilities)
├── tests/
│   ├── OBIR.Assessment.UnitTests/
│   ├── OBIR.Assessment.IntegrationTests/
│   └── OBIR.ContractTests/
└── infrastructure/
    ├── terraform/
    └── helm/
```

### Shared Libraries
- **OBIR.Contracts:** Shared DTOs, event schemas (versioned, published as NuGet package)
- **OBIR.Observability:** Serilog configuration, OpenTelemetry setup, Prometheus metrics
- **OBIR.Common:** Extension methods, result types, guard clauses

### Build & Test Recommendations
- **Unit Tests:** xUnit, Moq, FluentAssertions; 80%+ code coverage
- **Integration Tests:** WebApplicationFactory, Testcontainers (SQL Server, RabbitMQ, Redis)
- **Contract Tests:** Pact for consumer-driven contracts (verify API compatibility between services)
- **Load Tests:** k6 or NBomber for performance regression testing

---

## Patterns & Anti-Patterns

### ✅ Recommended Patterns
- **CQRS:** Separate read/write models; use MediatR for command/query handlers
- **Outbox Pattern:** Ensure atomicity of DB writes and event publishing
- **Circuit Breaker:** Polly policies for all external service calls
- **Health Checks:** Liveness and readiness probes for Kubernetes
- **Idempotency Keys:** Prevent duplicate requests; use Redis for deduplication

### ❌ Anti-Patterns to Avoid
- **Distributed Transactions:** Never use 2PC across microservices; use sagas instead
- **Shared Databases:** Each service must own its data; no direct DB queries across services
- **Chatty APIs:** Avoid N+1 queries; use request aggregation or GraphQL for complex queries
- **God Services:** Keep services focused on single bounded contexts; split if too large
- **Synchronous Coupling:** Prefer async events over synchronous HTTP for non-critical workflows

---

## Migration & Phased Rollout Plan

### Strangling Layer Approach (if migrating from monolith)
1. **Phase 1:** Deploy new microservices alongside legacy Excel workflows; no data migration yet
2. **Phase 2:** Implement adapter layer to synchronize legacy Excel → OBIR database (one-way sync)
3. **Phase 3:** Migrate one organization at a time; run dual systems in parallel for 3 months
4. **Phase 4:** Decommission Excel workflows after full validation; delete adapter layer

### Prioritization by Bounded Context
1. **Release 1 (Feb 2026):** Authentication, Assessment, Indicative Range, Funding Plan, Basic Reporting
2. **Release 2 (Apr 2026):** Provider Collaboration, Offline Sync, Advanced Reporting, BI Integration
3. **Release 3 (Jun 2026):** SSO, Automated Reassessment Triggers, Template Parsing, Dictation

---

## Security / Compliance Appendix

### Pre-Deployment Checklist
- [ ] All secrets stored in Key Vault (no hardcoded credentials)
- [ ] TLS 1.3 enabled for all endpoints
- [ ] SQL Server TDE enabled (encryption at rest)
- [ ] JWT signature validation enforced at gateway
- [ ] MFA enabled for all user accounts
- [ ] Network policies restrict pod-to-pod communication
- [ ] OWASP dependency check passes (no critical vulnerabilities)
- [ ] Penetration test completed and issues remediated
- [ ] PII access audit logs enabled and tested
- [ ] Disaster recovery plan documented and tested (RTO < 4h, RPO < 1h)

### Required Security Scans
- **SAST:** SonarQube, Roslyn analyzers (integrated in CI/CD)
- **DAST:** OWASP ZAP or Burp Suite (pre-production)
- **Container Scan:** Trivy, Clair (block deployment if critical CVEs found)
- **Dependency Scan:** Dependabot, Snyk (automated PRs for updates)

---

## Acceptance Criteria & Checklist

### Service Readiness Checklist
- [ ] OpenAPI spec published and versioned
- [ ] Health endpoints (`/health/live`, `/health/ready`) implemented and tested
- [ ] Prometheus metrics endpoint (`/metrics`) exposed
- [ ] Structured logging (Serilog) configured with correlation IDs
- [ ] OpenTelemetry tracing instrumented (auto-instrumentation + custom spans)
- [ ] Circuit breaker and retry policies configured (Polly)
- [ ] Idempotency keys supported for write operations
- [ ] Database migrations automated (EF Core Migrations or Flyway)
- [ ] Unit tests (>80% coverage), integration tests, contract tests passing
- [ ] Security scan (SAST, container scan) passing with no critical issues
- [ ] Helm chart created with values for dev/staging/prod
- [ ] Terraform modules for infrastructure provisioned
- [ ] CI/CD pipeline deploys to dev/staging successfully
- [ ] Load testing completed (95th percentile latency < 1s at 100 RPS)
- [ ] Disaster recovery tested (DB failover, pod restart, region failure)

---

## References & Next Steps

### Documentation Links
- **Infrastructure Repo:** `https://github.com/obir/infra` (Terraform modules, Helm charts)
- **API Contracts:** `https://api.obir.govt.nz/docs` (Swagger UI for all services)
- **Runbooks:** `https://wiki.obir.govt.nz/runbooks` (Operational procedures)
- **Architecture Decision Records (ADRs):** `https://github.com/obir/docs/adrs`

### Ownership
- **Architecture Owner:** [TODO: Name, Email]
- **DevOps Lead:** [TODO: Name, Email]
- **Security Lead:** [TODO: Name, Email]

### Next Steps
1. Review and approve this architecture document with stakeholders
2. Provision dev environment (Terraform + Helm)
3. Implement Authentication Service (Release 1 critical path)
4. Implement Assessment Service with CQRS + Outbox pattern
5. Set up observability stack (Prometheus, Grafana, Jaeger, ELK)
6. Conduct architecture review and threat modeling workshop
7. Create ADRs for key technology choices (Ocelot vs. Kong, RabbitMQ vs. Kafka, etc.)

---

**End of Document**
