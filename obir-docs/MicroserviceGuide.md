# Quick Contract — .NET Core 8 Microservice APIs (TL;DR) — **v1.1 (10/10)**

**Best Practices (always):**

* Build **granular, reusable services** for business logic; **no code duplication**. Refactor if you spot repeated logic.
* Keep **controllers** in `Controllers/` (thin, route-only); **services** in `Services/` (business logic); **DTOs** in `DTOs/`; **models** in `Models/`. Use `Common/` for shared utilities and `Utilities/` for pure helpers (e.g., logging, formatting).
* Use **MediatR** for request handling (CQRS-light); isolate commands/queries by feature in `Services/Features/`.
* **All HTTP clients live in `Services/Clients/`** (HttpClientFactory). No direct `HttpClient` calls in controllers or elsewhere.
* **No hard-coded secrets/URLs.** Use `appsettings.json` (local/dev/staging/prod) and `appsettings.example.json` for configs.
* **Validate inputs** with FluentValidation; sanitize outputs (e.g., HTML-encode); avoid raw string interpolation.
* For every task, **update CHANGELOG.md** (ISO datetime, files changed, summary, why it aligns with rules, author/reviewer). Add top-of-file comments for **new files** describing purpose/security.
* For every task, **update FolderStructureAndPurpose.md** to document the purpose of created/updated files and their task context.

**Security (OWASP-aligned):**

* Server-side **auth & authorization** (JWT or OAuth2 via IdentityServer) are the source of truth; client checks are UX only.
* Use **secure cookies** for sessions; never store tokens/PII in client-facing responses or logs.
* Enforce **HTTPS**; set HSTS headers; validate all inputs server-side.
* Configure **CSP**, keep dependencies updated, and block merges on security audit failures.

---

## Purpose

This **single markdown file** is the master instruction set for writing .NET Core 8 microservice APIs for a 10-developer team doing “vibe coding” in Visual Studio/Rider. Treat it as the source of truth. Do not improvise architectures or conventions beyond this file. Adhere to the folder structure, best practices, security rules, and workflows below.

---

## CHANGELOG Management

**Mandatory for every task.** Update `CHANGELOG.md` at the project root after tasks (e.g., new endpoint, bug fix). Use semantic versioning (e.g., [v1.2.0]). Entries must include:

- **Datetime:** ISO format (e.g., 2025-10-16T08:07:00Z).
- **Files Affected:** List modified/added files (e.g., `Controllers/UserController.cs`, `Services/UserService.cs`).
- **Task Summary:** Brief description of work.
- **Functionality Explanation:** Why changes align with guidelines (e.g., “Centralized user queries in UserService; validated inputs with FluentValidation”).

**Process:**

1. Code task in Rider/Visual Studio.
2. Test locally (unit/integration/security).
3. Update `CHANGELOG.md` and `FolderStructureAndPurpose.md`.
4. Reference both in PR notes (e.g., “feat: add user endpoint [see CHANGELOG.md #12, FolderStructureAndPurpose.md]”).

**Sample Entry:**

```md
## [Unreleased]
- [2025-10-16T08:07:00Z] feat: add user creation endpoint
  - Files: Controllers/UserController.cs, Services/Features/User/CreateUserCommand.cs, DTOs/UserDto.cs
  - Task: Added POST /api/users with validation and async DB save.
  - Why: Aligns with CQRS via MediatR; input validation prevents injection; no secrets in code.
  - Author: Dev1 | Reviewer: Dev2
```

**CI Enforcement:** Build fails if `CHANGELOG.md` or `FolderStructureAndPurpose.md` lacks entries for changed files in the PR.

---

## 1) Core Rules — Follow / Avoid

**Follow (always):**

* Reuse services and utilities; extract shared logic to `Common/`; organize imports; use dependency injection (DI) for all services.
* Keep **controllers** in `Controllers/` (thin, API-only); **services** in `Services/` (business logic); **commands/queries** in `Services/Features/`; **DTOs** in `DTOs/`; **models** in `Models/`.
* Centralize **all HTTP client calls** in `Services/Clients/` using `IHttpClientFactory`. **Never** instantiate `HttpClient` directly.
* Use **MediatR** for command/query handling; scope data by tenant/user; clear caches on session end.
* Store configs in `appsettings.*.json` (local/dev/staging/prod). **No hard-coded URLs or secrets.**
* Validate inputs with **FluentValidation**; register validators in DI.
* Update `CHANGELOG.md` and `FolderStructureAndPurpose.md` per task; include file list, purpose, rationale, author/reviewer.
* Run lint, tests, and security checks; code merges only on green CI.

**Avoid (always):**

* Code duplication; copy-paste across services/controllers; unreviewed utilities.
* Storing secrets/PII in code, logs, or responses.
* Direct DB access in controllers; bypassing DI or MediatR.
* Cross-tenant/user data leaks via stale caches.
* Raw string concatenation for SQL/HTML; use parameterized queries and encoding.

**Vibe Coding Ethos:** Prototype fast in Rider → harden: lint → test → security → perf → docs → CHANGELOG → FolderStructureAndPurpose.

---

## 2) Folder & File Structure (simple, authoritative)

```
project-root/
├─ Controllers/                     # Thin API endpoints
│  └─ UserController.cs
├─ DTOs/                           # Data transfer objects (input/output)
│  ├─ UserDto.cs
│  └─ Validators/                  # FluentValidation schemas
│     └─ UserDtoValidator.cs
├─ Models/                         # Domain entities (DB-mapped)
│  └─ User.cs
├─ Services/                       # Business logic
│  ├─ Clients/                     # HTTP client wrappers (IHttpClientFactory)
│  │  └─ ExternalApiClient.cs
│  ├─ Features/                    # MediatR commands/queries by feature
│  │  └─ User/
│  │     ├─ CreateUserCommand.cs
│  │     └─ GetUserQuery.cs
│  └─ UserService.cs               # Orchestrates feature logic
├─ Common/                         # Shared utilities (e.g., mappers, constants)
│  └─ Result.cs
├─ Utilities/                      # Pure helpers (e.g., logging, date formatting)
│  └─ Logger.cs
├─ Program.cs                      # Entry point, DI setup
├─ appsettings.json                # Base config
├─ appsettings.Development.json    # Dev config
├─ appsettings.Staging.json        # Staging
├─ appsettings.Production.json     # Prod (injected via CI)
├─ appsettings.example.json        # Template for new devs
├─ CHANGELOG.md
├─ FolderStructureAndPurpose.md    # Purpose and task context for all files
├─ README.md
├─ .gitignore
├─ ProjectName.sln
└─ ProjectName.csproj
```

**Structure Rules:**

* **Controllers**: Thin; only handle HTTP routing and validation; delegate to services.
* **Services**: Contain business logic; use `Features/` for MediatR commands/queries (e.g., `CreateUserCommand.cs`).
* **DTOs**: Input/output shapes in `DTOs/`; validators in `DTOs/Validators/`; no logic.
* **Models**: EF Core entities or domain objects; no direct controller access.
* **Clients**: HTTP client wrappers in `Services/Clients/`; use `IHttpClientFactory`.
* **Common**: Shared utilities (e.g., result types, mappers); no business logic.
* **Utilities**: Pure functions (e.g., string formatting, logging helpers).
* **FolderStructureAndPurpose.md**: Document purpose and task context for every created/updated file.

**FolderStructureAndPurpose.md Requirements:**

* For every task, add/update entries in `FolderStructureAndPurpose.md` detailing:
  - **File Path**: Full path (e.g., `Controllers/UserController.cs`).
  - **Purpose**: What the file does (e.g., “Handles HTTP routes for user operations”).
  - **Task Context**: Why it was created/updated (e.g., “Added for user creation endpoint [CHANGELOG #12]”).
* CI fails if `FolderStructureAndPurpose.md` lacks entries for modified files.

**Sample Entry in `FolderStructureAndPurpose.md`:**

```md
# Folder Structure and Purpose

## Controllers/UserController.cs
- **Purpose**: Defines HTTP endpoints for user operations (e.g., POST /api/users).
- **Task Context**: Added for user creation endpoint; delegates to MediatR [2025-10-16, CHANGELOG #12].

## Services/Features/User/CreateUserCommand.cs
- **Purpose**: Handles user creation logic via MediatR; saves to DB.
- **Task Context**: Added for POST /api/users; validated with FluentValidation [2025-10-16, CHANGELOG #12].
```

---

## 3) 4-Layer Architecture (API, BL, Entity, Infrastructure)

### Overview

Each microservice follows a **4-layer architecture** to ensure clean separation of concerns, maintainability, and testability:

```
┌─────────────────────────────────────────────────────┐
│         API Layer (Presentation)                    │
│  - Controllers, HTTP routing, request/response      │
│  - Thin, validation only; delegates to BL           │
│  - Example: OctansHealthUserManagementAPI            │
└──────────────────┬──────────────────────────────────┘
                   │ depends on
                   ▼
┌─────────────────────────────────────────────────────┐
│      BL Layer (Business Logic)                      │
│  - MediatR commands/queries, business rules         │
│  - Services, handlers, orchestration logic          │
│  - No direct DB/HTTP access; uses Infrastructure    │
│  - Example: OctansHealthUserManagementBL             │
└──────────────────┬──────────────────────────────────┘
                   │ depends on
                   ▼
┌──────────────────────────────────────────────────┐
│   Entity Layer (Domain Models & Contracts)       │
│  - Domain entities, DTOs, interfaces, constants  │
│  - No dependencies on other layers (bottom)      │
│  - Example: OctansHealthUserManagementEntity      │
└──────────────────┬───────────────────────────────┘
                   │ referenced by
                   ▼
┌──────────────────────────────────────────────────┐
│ Infrastructure Layer (Data & External Services)  │
│  - EF Core DbContext, repositories, Dapper       │
│  - HTTP clients for external APIs                │
│  - Database access, logging, caching             │
│  - Example: OctansHealthUserManagementInfra       │
└──────────────────────────────────────────────────┘
```

### Layer Responsibilities

#### **API Layer** (e.g., `OctansHealthUserManagementAPI`)

**Purpose:** HTTP entry point; request routing and response serialization.

**Contains:**
- `Controllers/` — HTTP endpoints (thin, no business logic)
- `Program.cs` — DI setup, middleware configuration
- `appsettings.*.json` — Configuration files

**Rules:**
- Controllers delegate all work to BL layer (MediatR).
- Validate DTOs; throw validation errors to clients.
- No direct DB access; no business rules.
- Return 200/201/400/401/403/500 with consistent JSON error format.

**Example:**
```csharp
[Route("api/users")]
[ApiController]
public class UserController : ControllerBase
{
    private readonly IMediator _mediator;
    public UserController(IMediator mediator) => _mediator = mediator;

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateUserDto dto)
    {
        // Delegate to BL via MediatR
        var result = await _mediator.Send(new CreateUserCommand(dto.Email, dto.Name));
        return result.IsSuccess ? Ok(result.Value) : BadRequest(result.Error);
    }
}
```

**Dependencies:**
- `BL` layer (via MediatR)
- `Entity` layer (DTOs, result types)

---

#### **BL Layer** (e.g., `OctansHealthUserManagementBL`)

**Purpose:** Business logic, orchestration, command/query handling.

**Contains:**
- `Services/Features/{Feature}/` — MediatR commands/queries and handlers
- `Services/` — Business service classes
- `BackgroundTasks/` — Hangfire-based scheduled jobs
- `Helpers/` — Business logic utilities
- `Extensions/` — Service registration extensions

**Rules:**
- MediatR commands/queries in `Services/Features/{Feature}/`.
- Handlers contain business rules; validate using `Entity` layer DTOs/validators.
- Use repositories from Infrastructure layer (injected via DI).
- Return strongly-typed results (e.g., `Result<T>`).
- No direct HTTP calls; no DB context; delegates to Infrastructure layer.
- Use `IMapper` (AutoMapper) for DTO ↔ Entity conversions.

**Example:**
```csharp
/* CreateUserCommand.cs */
public record CreateUserCommand(string Email, string Name) : IRequest<Result<UserDto>>;

public class CreateUserHandler : IRequestHandler<CreateUserCommand, Result<UserDto>>
{
    private readonly IUserRepository _repo;
    private readonly IMapper _mapper;
    
    public CreateUserHandler(IUserRepository repo, IMapper mapper)
    {
        _repo = repo;
        _mapper = mapper;
    }

    public async Task<Result<UserDto>> Handle(CreateUserCommand request, CancellationToken ct)
    {
        // Business logic: validate, create, save
        var user = new User { Email = request.Email, Name = request.Name };
        await _repo.AddAsync(user, ct);
        return Result<UserDto>.Success(_mapper.Map<UserDto>(user));
    }
}
```

**Dependencies:**
- `Entity` layer (DTOs, validators, domain models)
- `Infrastructure` layer (repositories, external clients)

---

#### **Entity Layer** (e.g., `OctansHealthUserManagementEntity`)

**Purpose:** Domain models, data transfer objects, interfaces, constants.

**Contains:**
- `Common/` — Enums, constants, result types
- `DTOs/` — Data transfer objects (input/output)
- `DTOs/Validators/` — FluentValidation schemas
- `Interfaces/` — Repository interfaces, service contracts
- `Models/` — Domain entities (if shared)
- `Helpers/` — Domain logic utilities

**Rules:**
- **Zero dependencies** on other layers (bottom layer).
- Contains only data structures, interfaces, and validators.
- No business logic; no database access; no HTTP calls.
- DTOs define API contracts.
- Interfaces define contracts for repositories and services.
- Result<T> provides success/failure semantics.

**Example:**
```csharp
/* DTOs/CreateUserDto.cs */
public class CreateUserDto
{
    public string Email { get; set; }
    public string Name { get; set; }
}

/* DTOs/UserDto.cs */
public class UserDto
{
    public string Id { get; set; }
    public string Email { get; set; }
    public string Name { get; set; }
}

/* Interfaces/IUserRepository.cs */
public interface IUserRepository
{
    Task AddAsync(User user, CancellationToken ct);
    Task<User> GetByIdAsync(string id, CancellationToken ct);
}

/* Common/Result.cs */
public class Result<T>
{
    public bool IsSuccess { get; set; }
    public T Value { get; set; }
    public string Error { get; set; }

    public static Result<T> Success(T value) => new() { IsSuccess = true, Value = value };
    public static Result<T> Failure(string error) => new() { IsSuccess = false, Error = error };
}
```

**Dependencies:**
- None (no external dependencies except standard libraries)

---

#### **Infrastructure Layer** (e.g., `OctansHealthUserManagementInfrastructure`)

**Purpose:** Data persistence, external API integration, cross-cutting concerns.

**Contains:**
- `Persistence/` — DbContext, EF Core migrations, Dapper queries
  - `DbContext.cs` — EF Core context
  - `Repositories/` — Repository implementations
  - `Queries/` — Dapper query classes
- `Clients/` — HTTP client wrappers for external APIs
- `Extensions/` — Service registration, configuration
- `Logging/` — Serilog configuration

**Rules:**
- Implement repository interfaces from Entity layer.
- Use EF Core for writes; Dapper for read-heavy queries.
- HTTP clients centralized; use `IHttpClientFactory`.
- All external service integrations (URLs, credentials) from `IConfiguration`.
- No business logic; pure data access.
- Queries use parameterized SQL; prevent injection.

**Example:**
```csharp
/* Persistence/Repositories/UserRepository.cs */
public class UserRepository : IUserRepository
{
    private readonly UserDbContext _db;
    public UserRepository(UserDbContext db) => _db = db;

    public async Task AddAsync(User user, CancellationToken ct)
    {
        _db.Users.Add(user);
        await _db.SaveChangesAsync(ct);
    }

    public async Task<User> GetByIdAsync(string id, CancellationToken ct)
    {
        return await _db.Users.FindAsync(new object[] { id }, ct);
    }
}

/* Clients/ExternalUserServiceClient.cs */
public class ExternalUserServiceClient
{
    private readonly HttpClient _http;
    public ExternalUserServiceClient(IHttpClientFactory factory, IConfiguration config)
    {
        _http = factory.CreateClient();
        _http.BaseAddress = new Uri(config["ExternalServices:UserServiceUrl"]);
    }

    public async Task<ExternalUserDto> GetUserAsync(string userId, CancellationToken ct)
    {
        var response = await _http.GetAsync($"/users/{userId}", ct);
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<ExternalUserDto>(ct);
    }
}
```

**Dependencies:**
- `Entity` layer (interfaces, DTOs)
- External libraries (EF Core, Dapper, HttpClientFactory)

---

### Dependency Graph

```
API → BL → Entity ← Infrastructure
      ↓     ↑         ↓
     (delegates to BL via MediatR)
```

**Key Points:**
- **API** depends on **BL** and **Entity**.
- **BL** depends on **Entity** and **Infrastructure**.
- **Entity** depends on **nothing**.
- **Infrastructure** depends on **Entity**.
- **Circular dependencies are forbidden**.

---

### DI Registration (Program.cs)

**API Layer** registers all layers:

```csharp
var builder = WebApplicationBuilder.CreateBuilder(args);

// Entity Layer (DTOs, validators)
builder.Services.AddValidatorsFromAssemblyContaining<CreateUserDtoValidator>();

// BL Layer (MediatR, services)
builder.Services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(typeof(Program).Assembly));
builder.Services.AddScoped<IUserService, UserService>();

// Infrastructure Layer (repositories, clients, DbContext)
builder.Services.AddScoped<UserDbContext>();
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddHttpClient<ExternalUserServiceClient>();
builder.Services.AddSerilog();

var app = builder.Build();
app.MapControllers();
app.Run();
```

---

### Project File Structure

```
OctansHealthUserManagement/
├─ OctansHealthUserManagementAPI/               # API Layer
│  ├─ Controllers/
│  ├─ Program.cs
│  ├─ appsettings.json
│  └─ OctansHealthUserManagementAPI.csproj
├─ OctansHealthUserManagementBL/                # BL Layer
│  ├─ Services/
│  │  └─ Features/User/
│  │     ├─ CreateUserCommand.cs
│  │     └─ GetUserQuery.cs
│  ├─ BackgroundTasks/
│  ├─ Extensions/
│  └─ OctansHealthUserManagementBL.csproj
├─ OctansHealthUserManagementEntity/            # Entity Layer
│  ├─ DTOs/
│  │  └─ Validators/
│  ├─ Interfaces/
│  ├─ Common/
│  └─ OctansHealthUserManagementEntity.csproj
├─ OctansHealthUserManagementInfrastructure/    # Infrastructure Layer
│  ├─ Persistence/
│  │  ├─ DbContext.cs
│  │  ├─ Repositories/
│  │  └─ Queries/
│  ├─ Clients/
│  ├─ Extensions/
│  └─ OctansHealthUserManagementInfrastructure.csproj
└─ OctansHealthUserManagement.sln
```

**Project References:**
- API → BL, Entity, Infrastructure
- BL → Entity, Infrastructure
- Entity → (none)
- Infrastructure → Entity

---

### Configuration

**3) Configuration (appsettings.json)


**Template (`appsettings.example.json`):**

```json
{
  "ApiBaseUrl": "https://api.example.com",
  "FeatureFlags": { "Beta": true },
  "ConnectionStrings": { "Default": "Server=localhost;Database=MyDb;..." }
}
```

**Rules:**

* **Do not** commit real `appsettings.*.json` except `appsettings.example.json`.
* Treat `ApiBaseUrl` as public; secrets go in environment variables or Key Vault.
* Local: `ApiBaseUrl=http://localhost:5000`.
* CI injects configs for staging/prod. Access via `IConfiguration`.

**Config Validation (at startup):**

* Use FluentValidation in `Program.cs` to validate required configs (e.g., `ApiBaseUrl`, DB connection); fail fast with clear error in dev; abort build in CI.

---

## 4) API Layer — `Services/Clients/` (single source of truth)

**Policy:** All external HTTP calls live in `Services/Clients/` using `IHttpClientFactory`. Controllers and services call these wrappers only.

**Example (`Services/Clients/ExternalApiClient.cs`):**

```csharp
/* Purpose: Wraps HTTP calls to external user API.
   Security: Uses IHttpClientFactory; no secrets in code.
*/
namespace ProjectName.Services.Clients;
public class ExternalApiClient
{
    private readonly HttpClient _client;
    public ExternalApiClient(IHttpClientFactory factory, IConfiguration config)
    {
        _client = factory.CreateClient();
        _client.BaseAddress = new Uri(config["ApiBaseUrl"]);
        _client.DefaultRequestHeaders.Add("X-Locale", "en-US");
    }

    public async Task<UserDto> GetUserAsync(string userId)
    {
        var response = await _client.GetAsync($"/users/{userId}");
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<UserDto>();
    }
}
```

**Required Behaviors:**

* **Retries**: Idempotent GET retries (max 2, exponential backoff).
* **Dedupe**: Coalesce in-flight GETs for same URL+params.
* **Error Handling**: Normalize to `{ Status, Code, Message }`; log non-PII only.
* **Registration**: Add to DI in `Program.cs` (e.g., `services.AddHttpClient<ExternalApiClient>()`).

**Never do:** Direct `HttpClient` instantiation or calls outside `Services/Clients/`.

---

## 5) MediatR — Command/Query Handling

**Setup (`Program.cs`):**

```csharp
services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(typeof(Program).Assembly));
```

**Example Command (`Services/Features/User/CreateUserCommand.cs`):**

```csharp
/* Purpose: Creates a user in DB.
   Security: Validates input; no direct DB access.
   Task Context: Added for POST /api/users [2025-10-16, CHANGELOG #12].
*/
namespace ProjectName.Services.Features.User;
public record CreateUserCommand(string Email, string Name) : IRequest<Result<UserDto>>;
public class CreateUserHandler : IRequestHandler<CreateUserCommand, Result<UserDto>>
{
    private readonly DbContext _db;
    public CreateUserHandler(DbContext db) => _db = db;
    public async Task<Result<UserDto>> Handle(CreateUserCommand request, CancellationToken ct)
    {
        var user = new User { Email = request.Email, Name = request.Name };
        _db.Users.Add(user);
        await _db.SaveChangesAsync(ct);
        return Result<UserDto>.Success(new UserDto { Id = user.Id, Email = user.Email });
    }
}
```

**Rules:**

* Commands/queries in `Services/Features/{Feature}/`.
* Scope data by tenant/user; clear caches on session end.
* Use `Result<T>` from `Common/` for consistent success/failure handling.

---

## 6) Validation (FluentValidation)

* Validate DTOs in `DTOs/Validators/`; register in DI.
* Example (`DTOs/Validators/UserDtoValidator.cs`):

```csharp
/* Purpose: Validates UserDto inputs.
   Task Context: Added for user creation endpoint [2025-10-16, CHANGELOG #12].
*/
public class UserDtoValidator : AbstractValidator<UserDto>
{
    public UserDtoValidator()
    {
        RuleFor(x => x.Email).NotEmpty().EmailAddress();
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
    }
}
```

* Register: `services.AddValidatorsFromAssemblyContaining<UserDtoValidator>();`
* Use in controllers: `validator.ValidateAndThrow(dto);`

---

## 7) Error Handling & Logging

* **Global Exception Middleware**: Catch unhandled errors in `Program.cs`; return `{ status, code, message }` JSON; log non-PII.
* **Serilog**: Structured logging with context; redact PII (e.g., emails, IDs).
* Example:

```csharp
app.UseExceptionHandler(errorApp =>
{
    errorApp.Run(async context =>
    {
        var error = context.Features.Get<IExceptionHandlerFeature>();
        Log.Error(error.Error, "Unhandled error");
        await context.Response.WriteAsJsonAsync(new { Status = 500, Message = "Server error" });
    });
});
```

---

## 8) Security — OWASP Top 10 (API Focus)

| OWASP | Risk | Mitigation |
|-------|------|------------|
| A01 | Broken Access Control | Server-side RBAC; JWT scope checks; tenant/user isolation |
| A02 | Cryptographic Failures | HTTPS; HSTS; secure cookies; no PII in responses |
| A03 | Injection | Parameterized EF Core queries; FluentValidation; HTML-encode outputs |
| A04 | Insecure Design | Tenant-scoped data; cache clearing on session end |
| A05 | Security Misconfiguration | CSP headers; no debug in prod; Key Vault for secrets |
| A06 | Vulnerable Components | Dependabot; block high-severity issues |
| A07 | Auth Failures | Rate limiting; short-lived JWTs; refresh tokens |
| A08 | Integrity Failures | Signed builds; pinned dependencies |
| A09 | Logging/Monitoring | Serilog; no PII in logs; monitor 401/403 |
| A10 | SSRF | Allow-listed URLs in `Services/Clients/` |

**CSP (set in `Program.cs`):**

```csharp
app.Use((context, next) =>
{
    context.Response.Headers.Append("Content-Security-Policy", 
        "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://api.example.com; frame-ancestors 'none';");
    return next();
});
```

---

## 9) Testing

* **Unit**: xUnit + Moq; 85% coverage min; test services and handlers.
* **Integration**: Test endpoints with `WebApplicationFactory`; mock external APIs.
* **Security**: OWASP ZAP in CI; block high-severity issues.
* Example (`Services/Features/User/CreateUserCommandTests.cs`):

```csharp
/* Purpose: Tests user creation logic.
   Task Context: Added for POST /api/users [2025-10-16, CHANGELOG #12].
*/
public class CreateUserCommandTests
{
    [Fact]
    public async Task Handle_ValidCommand_ReturnsSuccess()
    {
        var db = new Mock<DbContext>();
        var handler = new CreateUserHandler(db.Object);
        var command = new CreateUserCommand("test@example.com", "Test User");
        var result = await handler.Handle(command, default);
        Assert.True(result.IsSuccess);
    }
}
```

---

## 10) CI/CD

* Pipeline: restore → build → test → audit → deploy.
* Fail on: lint errors, test coverage <85%, security issues, missing CHANGELOG or `FolderStructureAndPurpose.md`.

---

## 11) Developer Checklist (paste into PR)

* [ ] Controllers in `Controllers/`; services in `Services/`; DTOs in `DTOs/`; models in `Models/`
* [ ] HTTP calls via `Services/Clients/`; no direct HttpClient
* [ ] No hard-coded secrets; `appsettings.*.json` updated; validated at boot
* [ ] MediatR for commands/queries; tenant/user data scoped
* [ ] FluentValidation for inputs; outputs encoded
* [ ] Error middleware; Serilog with no PII
* [ ] Linted, tested (unit/integration), security scanned
* [ ] CHANGELOG and `FolderStructureAndPurpose.md` updated with files + purpose + rationale

---

## 12) Quick Examples

**Controller (`Controllers/UserController.cs`):**

```csharp
/* Purpose: Handles user API routes.
   Security: Validates DTOs; delegates to MediatR.
   Task Context: Added for user creation endpoint [2025-10-16, CHANGELOG #12].
*/
[Route("api/users")]
[ApiController]
public class UserController : ControllerBase
{
    private readonly IMediator _mediator;
    public UserController(IMediator mediator) => _mediator = mediator;

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] UserDto dto)
    {
        var result = await _mediator.Send(new CreateUserCommand(dto.Email, dto.Name));
        return result.IsSuccess ? Ok(result.Value) : BadRequest(result.Error);
    }
}
```

**DTO (`DTOs/UserDto.cs`):**

```csharp
/* Purpose: Defines input/output shape for user operations.
   Task Context: Added for user creation endpoint [2025-10-16, CHANGELOG #12].
*/
public class UserDto
{
    public string Id { get; set; }
    public string Email { get; set; }
    public string Name { get; set; }
}
```

**Config Validation (`Program.cs`):**

```csharp
/* Purpose: Validates configuration at startup.
   Task Context: Ensures required configs are set [2025-10-16, CHANGELOG #12].
*/
builder.Services.AddSingleton(sp =>
{
    var config = sp.GetRequiredService<IConfiguration>();
    var validator = new AppConfigValidator();
    validator.ValidateAndThrow(config);
    return config;
});
```

---

## 13) FolderStructureAndPurpose Management

**Mandatory for every task.** Update `FolderStructureAndPurpose.md` to document the purpose and task context of every created or updated file. This ensures team clarity and traceability.

**Format:**

- **File Path**: Full path (e.g., `Controllers/UserController.cs`).
- **Purpose**: What the file does and its role in the project.
- **Task Context**: Why it was created/updated, with CHANGELOG reference.

**Process:**

1. During task, note all created/updated files.
2. Add/update entries in `FolderStructureAndPurpose.md` alongside `CHANGELOG.md`.
3. CI checks for matching entries; fails if missing.

**Example Entry:**

```md
# Folder Structure and Purpose

## Controllers/UserController.cs
- **Purpose**: Defines HTTP endpoints for user operations (e.g., POST /api/users).
- **Task Context**: Added for user creation endpoint; delegates to MediatR [2025-10-16, CHANGELOG #12].

## Services/Features/User/CreateUserCommand.cs
- **Purpose**: Handles user creation logic via MediatR; saves to DB.
- **Task Context**: Added for POST /api/users; validated with FluentValidation [2025-10-16, CHANGELOG #12].

## DTOs/UserDto.cs
- **Purpose**: Defines input/output shape for user operations.
- **Task Context**: Added for user creation endpoint [2025-10-16, CHANGELOG #12].
```

---

## 14) Review Cadence

* Review this guide quarterly or post-major upgrades (.NET Core, libraries).
* Update examples to match enforced patterns.

> **Final Note:** If code conflicts with this guide, **this guide wins**. Resolve conflicts before proceeding.