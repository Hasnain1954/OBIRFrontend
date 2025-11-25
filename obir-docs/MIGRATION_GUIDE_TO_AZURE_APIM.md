# Migration Guide: Ocelot + Sentry → Azure API Management + Application Insights

**Document Version:** 1.0  
**Last Updated:** November 25, 2025  
**Status:** ACTIVE - All microservices must follow this guide  

---

## Overview

This guide provides step-by-step instructions for migrating backend microservices from a **Ocelot-based API Gateway with Sentry error tracking** to **Azure API Management with Application Insights**.

### What Changed

| Component | Old | New |
|-----------|-----|-----|
| **API Gateway** | OBIRAPIGateway (Ocelot, ASP.NET Core) | Azure API Management (Managed Service) |
| **Error Tracking** | Sentry | Application Insights |
| **Gateway Configuration** | `ocelot.json`, `Program.cs` | APIM Policies (XML), Azure Portal/Terraform |
| **Service Location** | Gateway handles routing | Microservices expose endpoints directly |
| **Rate Limiting** | Ocelot RateLimitOptions | APIM Rate Limit Policies |

---

## Step-by-Step Migration

### 1. Remove Ocelot Dependencies

#### From .csproj file:

**Remove these packages:**
```xml
<!-- DELETE THESE -->
<PackageReference Include="Ocelot" Version="23.0.0" />
<PackageReference Include="Ocelot.Cache.CacheManager" Version="23.0.0" />
```

#### From Program.cs:

**Remove these using statements:**
```csharp
// DELETE THESE
using Ocelot.DependencyInjection;
using Ocelot.Middleware;
using Ocelot.Cache.CacheManager;
```

**Remove Ocelot configuration:**
```csharp
// DELETE THIS SECTION
// Load Ocelot configuration
var ocelotConfigFile = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") switch
{
    "Development" => "ocelot.Development.json",
    "Staging" => "ocelot.Staging.json",
    "Production" => "ocelot.Production.json",
    _ => "ocelot.json"
};

builder.Configuration.AddJsonFile(ocelotConfigFile, optional: false, reloadOnChange: true);

// DELETE THIS SERVICE REGISTRATION
builder.Services.AddOcelot()
    .AddCacheManager(x =>
    {
        x.WithDictionaryHandle();
    });

// DELETE THIS MIDDLEWARE
await app.UseOcelot();
```

**Delete ocelot.json files:**
```
DELETE:
- ocelot.json
- ocelot.Development.json
- ocelot.Staging.json
- ocelot.Production.json
```

---

### 2. Remove Sentry Dependencies

#### From .csproj file:

**Remove these packages:**
```xml
<!-- DELETE THESE -->
<PackageReference Include="Sentry.AspNetCore" Version="4.0.0" />
<PackageReference Include="Serilog.Sinks.Sentry" Version="2.4.3" />
```

#### From Program.cs:

**Remove Sentry initialization:**
```csharp
// DELETE THIS
builder.WebHost.UseSentry(options =>
{
    options.Dsn = builder.Configuration["Sentry:Dsn"] ?? "https://examplePublicKey@o0.ingest.sentry.io/0";
    options.Environment = builder.Environment.EnvironmentName;
    options.TracesSampleRate = builder.Environment.IsDevelopment() ? 1.0 : 0.1;
    options.Debug = builder.Environment.IsDevelopment();
    options.SendDefaultPii = false;
    options.MaxBreadcrumbs = 50;
});
```

**Remove Sentry sink from Serilog configuration:**
```csharp
// DELETE THIS
.WriteTo.Sentry(options =>
{
    options.Dsn = builder.Configuration["Sentry:Dsn"];
    options.MinimumEventLevel = LogEventLevel.Error;
    options.Environment = builder.Environment.EnvironmentName;
})
```

**Remove Sentry exception captures from service code:**
```csharp
// DELETE THIS PATTERN
using Sentry;

SentrySdk.CaptureException(ex, scope =>
{
    scope.SetTag("key", "value");
    scope.SetExtra("detail", data);
});
```

---

### 3. Ensure Application Insights is Configured

#### Update Program.cs:

**Ensure this section is present:**
```csharp
// Application Insights (Primary Monitoring Solution)
builder.Services.AddApplicationInsightsTelemetry(options =>
{
    options.ConnectionString = builder.Configuration["ApplicationInsights:ConnectionString"];
    options.EnableAdaptiveSampling = true;
    options.EnableDependencyTrackingTelemetryModule = true;
    options.EnableRequestTrackingTelemetryModule = true;
});
```

**Optional: Add custom telemetry instrumentation:**
```csharp
builder.Services.AddSingleton<TelemetryClient>();
```

#### Register in Dependency Injection:

```csharp
// Application Insights is auto-registered via AddApplicationInsightsTelemetry()
// Access in services via constructor injection:

public class YourService
{
    private readonly TelemetryClient _telemetryClient;

    public YourService(TelemetryClient telemetryClient)
    {
        _telemetryClient = telemetryClient;
    }

    public async Task<Result> DoWorkAsync()
    {
        try
        {
            // Work here
            _telemetryClient.TrackEvent("WorkCompleted");
            return Result.Success();
        }
        catch (Exception ex)
        {
            _telemetryClient.TrackException(ex);
            throw;
        }
    }
}
```

---

### 4. Update appsettings.json Files

#### Remove Sentry section:

**appsettings.json - BEFORE:**
```json
{
  "ApplicationInsights": {
    "ConnectionString": "..."
  },
  "Sentry": {
    "Dsn": "...",
    "Environment": "production",
    "TracesSampleRate": 0.1
  }
}
```

**appsettings.json - AFTER:**
```json
{
  "ApplicationInsights": {
    "ConnectionString": "InstrumentationKey=<key>;IngestionEndpoint=https://region.in.applicationinsights.azure.com/"
  }
}
```

#### Remove Ocelot references:

**Logging section - BEFORE:**
```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning",
      "Ocelot": "Information"
    }
  }
}
```

**Logging section - AFTER:**
```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  }
}
```

#### Example Complete appsettings.json:

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*",
  "ApplicationInsights": {
    "ConnectionString": "InstrumentationKey=<instrumentation-key>;IngestionEndpoint=https://australiaeast-1.in.applicationinsights.azure.com/"
  },
  "Authentication": {
    "EntraAuthority": "https://login.microsoftonline.com/{tenant-id}/v2.0",
    "EntraAudience": "api://obir-backend"
  },
  "Redis": {
    "ConnectionString": "localhost:6379",
    "InstanceName": "OBIR:",
    "CacheDurationSeconds": 60
  },
  "RabbitMQ": {
    "Host": "rabbitmq.default.svc.cluster.local",
    "Port": 5672,
    "Username": "guest",
    "Password": "guest"
  }
}
```

---

### 5. Update Development & Environment-Specific Settings

#### appsettings.Development.json:

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Debug",
      "Microsoft.AspNetCore": "Information"
    }
  },
  "ApplicationInsights": {
    "ConnectionString": ""
  },
  "Authentication": {
    "EntraAuthority": "https://login.microsoftonline.com/{tenant-id}/v2.0",
    "EntraAudience": "api://obir-backend-dev"
  },
  "Redis": {
    "ConnectionString": "localhost:6379"
  },
  "RabbitMQ": {
    "Host": "localhost",
    "Port": 5672,
    "Username": "guest",
    "Password": "guest"
  }
}
```

#### appsettings.Production.json:

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Warning"
    }
  },
  "ApplicationInsights": {
    "ConnectionString": "APPLICATIONINSIGHTS_PRODUCTION_CONNECTION_STRING"
  },
  "Authentication": {
    "EntraAuthority": "https://login.microsoftonline.com/{tenant-id}/v2.0",
    "EntraAudience": "api://obir-backend"
  }
}
```

---

### 6. Update Program.cs Template

**Complete, minimal Program.cs for microservice:**

```csharp
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Serilog;
using Serilog.Formatting.Json;

// Configure Serilog (no Sentry sink)
Log.Logger = new LoggerConfiguration()
    .MinimumLevel.Information()
    .Enrich.WithProperty("Application", "YourServiceName")
    .Enrich.FromLogContext()
    .Enrich.WithMachineName()
    .WriteTo.Console(new JsonFormatter())
    .CreateLogger();

var builder = WebApplication.CreateBuilder(args);

// Use Serilog
builder.Host.UseSerilog();

// Application Insights (Primary Monitoring Solution)
builder.Services.AddApplicationInsightsTelemetry(options =>
{
    options.ConnectionString = builder.Configuration["ApplicationInsights:ConnectionString"];
    options.EnableAdaptiveSampling = true;
});

// JWT Authentication (from Microsoft Entra)
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer("Bearer", options =>
    {
        options.Authority = builder.Configuration["Authentication:EntraAuthority"];
        options.Audience = builder.Configuration["Authentication:EntraAudience"];
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ClockSkew = TimeSpan.Zero
        };
    });

// CORS (Optional, if needed for development)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAPIM", policy =>
    {
        policy.WithOrigins("https://api.obir.govt.nz", "https://localhost:3000")
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Service Registration
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Redis Cache (Optional)
builder.Services.AddStackExchangeRedisCache(options =>
{
    options.Configuration = builder.Configuration["Redis:ConnectionString"];
    options.InstanceName = builder.Configuration["Redis:InstanceName"];
});

// Health Checks
builder.Services.AddHealthChecks();

var app = builder.Build();

// Middleware
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("AllowAPIM");
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapHealthChecks("/health");

app.Run();
```

---

### 7. Verify No Sentry References

Run these grep commands to ensure all Sentry code is removed:

```bash
# Check for Sentry references
grep -r "Sentry" .  --include="*.cs" --include="*.csproj"
grep -r "SENTRY" .  --include="*.json" --include="*.cs"
grep -r "SentrySdk" . --include="*.cs"

# Check for Ocelot references
grep -r "Ocelot" . --include="*.cs" --include="*.csproj" --include="*.json"

# These should return NO results
```

---

### 8. Verify Application Insights Configuration

**Test Application Insights connectivity:**

```csharp
// In your service startup, verify the connection string is loaded:
var connString = builder.Configuration["ApplicationInsights:ConnectionString"];
if (string.IsNullOrEmpty(connString))
{
    Log.Warning("Application Insights connection string not configured");
}
else
{
    Log.Information("Application Insights configured: {Endpoint}", 
        connString.Split(';')[1]); // Log endpoint, not the full key
}
```

---

### 9. Build and Test

```bash
# Clean solution
dotnet clean

# Restore dependencies
dotnet restore

# Build (should have NO errors)
dotnet build

# Run tests
dotnet test

# Run locally (with local appsettings.Development.json)
dotnet run
```

---

### 10. Deployment Checklist

- [ ] OBIRAPIGateway project removed from solution
- [ ] All Ocelot NuGet packages removed from .csproj
- [ ] All Sentry NuGet packages removed from .csproj
- [ ] Program.cs cleaned (no Ocelot, no Sentry configuration)
- [ ] appsettings.json files updated (no Sentry, no Ocelot refs)
- [ ] ocelot.json files deleted
- [ ] Application Insights configuration present in all appsettings
- [ ] Build successful with no warnings/errors
- [ ] All tests passing
- [ ] Swagger/OpenAPI working
- [ ] Service endpoints accessible directly (no gateway in path)
- [ ] Application Insights telemetry flowing in Azure Portal

---

## Monitoring in Application Insights

### Auto-Collected Telemetry

Application Insights automatically tracks:
- **HTTP Requests:** Response time, status codes, throughput
- **Exceptions:** All unhandled exceptions with stack traces
- **Dependencies:** Database calls, external HTTP requests, Redis, RabbitMQ
- **Logs:** Serilog logs are automatically correlated
- **Custom Events:** Track via `TelemetryClient.TrackEvent()`

### Example: Custom Event Tracking

```csharp
using Microsoft.ApplicationInsights;

public class AssessmentService
{
    private readonly TelemetryClient _telemetryClient;

    public AssessmentService(TelemetryClient telemetryClient)
    {
        _telemetryClient = telemetryClient;
    }

    public async Task<Assessment> CreateAsync(CreateAssessmentRequest request)
    {
        using var operation = _telemetryClient.StartOperation<RequestTelemetry>("CreateAssessment");
        try
        {
            var assessment = await _repository.CreateAsync(request);
            
            // Track custom event
            _telemetryClient.TrackEvent("AssessmentCreated", new Dictionary<string, string>
            {
                ["AssessmentId"] = assessment.Id.ToString(),
                ["UserTier"] = request.UserTier,
                ["LifeStage"] = assessment.LifeStageId.ToString()
            });
            
            Log.Information("Assessment {Id} created by user {User}", 
                assessment.Id, request.UserId);
            
            return assessment;
        }
        catch (Exception ex)
        {
            _telemetryClient.TrackException(ex);
            operation.Telemetry.Success = false;
            
            Log.Error(ex, "Failed to create assessment");
            throw;
        }
    }
}
```

---

## Azure API Management Routing

Services no longer need to worry about routing—Azure API Management handles it.

**Example API in APIM:**
```
Front-end: https://api.obir.govt.nz/assessments/*
Backend: https://assessment-service.svc.cluster.local/*
```

Services expose endpoints at:
- `http://assessment-service:8080/api/v1/assessments`
- `http://range-service:8080/api/v1/ranges`
- Etc.

Azure API Management routes:
- `https://api.obir.govt.nz/assessments/...` → Assessment Service
- `https://api.obir.govt.nz/ranges/...` → Range Service
- Etc.

---

## Support & Troubleshooting

**Issue:** Build fails with "Ocelot not found"
- **Solution:** Remove all `using Ocelot.*` statements and Ocelot service registration

**Issue:** "Sentry not found" compilation errors
- **Solution:** Remove `using Sentry;` and all Sentry references from code and config

**Issue:** No telemetry in Application Insights
- **Solution:** Check `ApplicationInsights:ConnectionString` in running environment's appsettings

**Issue:** "Bearer token invalid"
- **Solution:** Verify Entra Authority and Audience in appsettings match Azure AD app registration

---

## References

- [Application Insights Documentation](https://docs.microsoft.com/azure/azure-monitor/app/app-insights-overview)
- [Azure API Management Policies](https://docs.microsoft.com/azure/api-management/api-management-policies)
- [Serilog Documentation](https://serilog.net/)

