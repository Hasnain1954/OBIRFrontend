# OBIR API Gateway - Azure API Management

**Document Version:** 2.0  
**Last Updated:** November 25, 2025  
**Target Technology:** Azure API Management (Managed Service)  
**Purpose:** Specification for OBIR API Gateway using Azure API Management  

---

## Executive Summary

The OBIR API Gateway serves as the **single entry point** for all client requests to the OBIR microservices ecosystem. Built on **Azure API Management**, it provides centralized authentication, authorization, routing, rate limiting, request/response transformation, and security hardening for the disability support funding management platform.

**Key Migration Update:** The OBIRAPIGateway Ocelot-based ASP.NET Core project has been **deprecated and removed**. All gateway functionality is now managed through **Azure API Management** as a managed service. This eliminates the need to maintain a custom gateway application and provides enterprise-grade API management capabilities.

---

## Architecture Overview

### Previous Architecture (DEPRECATED)
- Custom ASP.NET Core application (OBIRAPIGateway) running Ocelot
- Gateway logic implemented in Program.cs
- Middleware pipeline for authentication, logging, rate limiting
- Configuration via appsettings.json and ocelot.json files

### New Architecture (CURRENT)
- Azure API Management (managed service) handles all gateway responsibilities
- Microservices deployed independently (no gateway dependency)
- Gateway policies configured via Azure Portal or Infrastructure as Code (Terraform)
- Monitoring centralized in Application Insights (Sentry removed)

---

## Azure API Management Components

### Key Concepts

- **API:** Logical grouping of operations representing a microservice (e.g., `/api/v1/assessments`)
- **Operations:** Individual endpoints (e.g., `POST /assessments`, `GET /assessments/{id}`)
- **Policies:** XML-based rules applied at global, API, or operation scopes; handle authentication, rate-limiting, transformation, logging
- **Products:** Bundles of APIs with usage quotas and pricing tiers
- **Backends:** Physical service endpoints (Kubernetes services, App Services, VMs)
- **Named Values:** Centralized configuration storage (service URLs, keys, secrets)

### Resources

```
Azure API Management Instance
├── APIs
│   ├── Assessment Service API
│   ├── Indicative Range Service API
│   ├── Funding Plan Service API
│   ├── Workflow Service API
│   ├── Reporting Service API
│   ├── Client Management Service API
│   └── Admin Service API
├── Policies
│   ├── Global policies (rate-limiting, CORS, security headers)
│   ├── API-level policies (authentication, authorization, caching)
│   └── Operation-level policies (request/response transformation)
├── Products
│   ├── Standard (Tier 1A-3 users)
│   ├── Professional (Tier 4 users)
│   └── Enterprise (Tier 5-6 users)
├── Backends
│   └── Microservice endpoints
├── Named Values
│   ├── Service URLs
│   ├── JWT validation keys (from Key Vault)
│   └── API subscription keys
└── Certificates
    └── TLS certificates

Azure Key Vault
├── JWT signing keys
├── API subscription keys
└── Service secrets

Application Insights
├── Distributed tracing
├── Error tracking (replaces Sentry)
└── Custom metrics
```

---

## Configuration & Policies

### Global Policies (Applied to All APIs)

Policies are defined in XML format and configured via Azure Portal or Terraform/ARM templates.

```xml
<policies>
  <inbound>
    <!-- JWT Validation -->
    <validate-jwt header-name="Authorization" failed-validation-httpcode="401">
      <openid-config url="https://login.microsoftonline.com/{tenant-id}/v2.0/.well-known/openid-configuration" />
      <audiences>
        <audience>api://obir-backend</audience>
      </audiences>
    </validate-jwt>
    
    <!-- Rate Limiting by Tier -->
    <rate-limit-by-key calls="100" renewal-period="60" 
      counter-key="@(context.Request.Headers.GetValueOrDefault('Authorization'))" />
    
    <!-- Add Correlation ID Header -->
    <set-header name="X-Correlation-ID" exists-action="override">
      <value>@(context.OperationId)</value>
    </set-header>
  </inbound>
  
  <outbound>
    <!-- Log to Application Insights -->
    <log-to-eventhub logger-id="app-insights" />
  </outbound>
</policies>
```

### API-Level Policies (Per Service)

```xml
<policies>
  <inbound>
    <!-- Validate JWT -->
    <validate-jwt header-name="Authorization" failed-validation-httpcode="401">
      <openid-config url="https://login.microsoftonline.com/{tenant-id}/v2.0/.well-known/openid-configuration" />
      <audiences>
        <audience>api://obir-backend</audience>
      </audiences>
    </validate-jwt>
    
    <!-- Check Tier Claim -->
    <choose>
      <when condition="@(!context.Request.Headers.GetValueOrDefault('Authorization', '').AsJwt().Claims.ContainsKey('tier'))">
        <return-response>
          <set-status code="403" reason="Unauthorized Tier" />
        </return-response>
      </when>
    </choose>
    
    <!-- Route to Backend Service -->
    <set-backend-service base-url="https://assessment-service.svc.cluster.local" />
  </inbound>
  
  <outbound>
    <!-- Cache Successful Responses -->
    <cache-store duration="60" />
  </outbound>
  
  <on-error>
    <!-- Error Handling & Logging -->
    <choose>
      <when condition="@(context.Response.StatusCode >= 500)">
        <log-to-eventhub logger-id="app-insights" />
      </when>
    </choose>
  </on-error>
</policies>
```

---

## Microservice Configuration

Microservices no longer include Ocelot or Sentry dependencies. Configuration focuses on **Application Insights** for monitoring.

### appsettings.json (Microservice Example)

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
    "ConnectionString": "InstrumentationKey=<key>;IngestionEndpoint=https://region.in.applicationinsights.azure.com/"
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

### appsettings.Development.json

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
  }
}
```

### appsettings.Production.json

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Warning"
    }
  },
  "ApplicationInsights": {
    "ConnectionString": "APPLICATIONINSIGHTS_PRODUCTION_CONNECTION_STRING"
  }
}
```

---

## Program.cs for Microservices

Microservices now have a **simplified** Program.cs without Ocelot or Sentry:

```csharp
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Serilog;
using Serilog.Formatting.Json;

// Configure Serilog
Log.Logger = new LoggerConfiguration()
    .MinimumLevel.Information()
    .Enrich.WithProperty("Application", "AssessmentService")
    .Enrich.FromLogContext()
    .Enrich.WithMachineName()
    .WriteTo.Console(new JsonFormatter())
    .CreateLogger();

var builder = WebApplication.CreateBuilder(args);

// Use Serilog
builder.Host.UseSerilog();

// Application Insights (Primary Monitoring)
builder.Services.AddApplicationInsightsTelemetry(options =>
{
    options.ConnectionString = builder.Configuration["ApplicationInsights:ConnectionString"];
    options.EnableAdaptiveSampling = true;
});

// JWT Authentication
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
            ValidateIssuerSigningKey = true
        };
    });

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAzureAPIM", policy =>
    {
        policy.WithOrigins("https://api.obir.govt.nz")
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Service Registration
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Middleware
app.UseHttpsRedirection();
app.UseCors("AllowAzureAPIM");
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapHealthChecks("/health");

app.Run();
```

---

## NuGet Dependencies (Microservices)

**Required packages:** 
```xml
<PackageReference Include="Serilog.AspNetCore" Version="8.0.0" />
<PackageReference Include="Serilog.Sinks.Console" Version="5.0.1" />
<PackageReference Include="Serilog.Formatting.Compact" Version="2.0.0" />
<PackageReference Include="Microsoft.AspNetCore.Authentication.JwtBearer" Version="8.0.0" />
<PackageReference Include="Microsoft.ApplicationInsights.AspNetCore" Version="2.22.0" />
<PackageReference Include="StackExchange.Redis" Version="2.7.0" />
<PackageReference Include="MassTransit" Version="8.2.0" />
<PackageReference Include="MassTransit.RabbitMQ" Version="8.2.0" />
```

**Removed packages:**
- `Ocelot` (all versions)
- `Ocelot.Cache.CacheManager`
- `Sentry.AspNetCore`
- `Serilog.Sinks.Sentry`

---

## Monitoring with Application Insights

All monitoring is now handled by **Application Insights** alone. Sentry has been removed entirely.

### Auto-Instrumentation

Application Insights automatically tracks:
- HTTP requests and response times
- Dependency calls (SQL, Redis, RabbitMQ, external HTTP)
- Exceptions and error traces
- Custom events and metrics

### Custom Telemetry Example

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

    public async Task<Assessment> CreateAsync(CreateAssessmentRequest request)
    {
        using var operation = _telemetryClient.StartOperation<RequestTelemetry>("CreateAssessment");
        try
        {
            var assessment = await _repository.CreateAsync(request);
            
            _telemetryClient.TrackEvent("AssessmentCreated", new Dictionary<string, string>
            {
                ["AssessmentId"] = assessment.Id.ToString(),
                ["UserTier"] = request.UserTier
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

### Alerts & Dashboards

Application Insights provides:
- **Live Metrics:** Real-time performance monitoring
- **Performance Counters:** CPU, memory, request rates
- **Dependency Maps:** Service communication visualization
- **Alerts:** Custom rules for error rates, latency thresholds
- **Dashboards:** Pre-built and custom analytics views

---

## Deployment

### Terraform Configuration (Simplified Example)

```hcl
resource "azurerm_api_management" "obir" {
  name                = "obir-apim"
  location            = var.location
  resource_group_name = azurerm_resource_group.obir.name
  publisher_name      = "OBIR"
  publisher_email     = "admin@obir.govt.nz"
  sku_name            = "Standard_1"
}

resource "azurerm_api_management_api" "assessment" {
  name                = "assessment-api"
  resource_group_name = azurerm_resource_group.obir.name
  api_management_name = azurerm_api_management.obir.name
  revision            = "1"
  display_name        = "Assessment Service"
  path                = "assessments"
  protocols           = ["https"]
}

resource "azurerm_api_management_api_policy" "assessment_policy" {
  api_name            = azurerm_api_management_api.assessment.name
  api_management_name = azurerm_api_management.obir.name
  resource_group_name = azurerm_resource_group.obir.name
  xml_content         = file("${path.module}/policies/assessment-api-policy.xml")
}
```

---

## Security Considerations

- **JWT Validation:** Enforced at APIM level; microservices optionally re-validate
- **HTTPS Only:** TLS 1.3 enforced; certificates from Azure Key Vault
- **Rate Limiting:** Per-tier quotas defined in APIM products
- **API Keys:** Subscription keys stored in Key Vault
- **PII Handling:** Masked in logs; encrypted at rest in Application Insights

---

## Migration Checklist

- [x] Remove OBIRAPIGateway project from solution
- [x] Remove Ocelot NuGet packages from microservices
- [x] Remove Sentry configuration and code
- [x] Update Program.cs to remove Sentry sink configuration
- [x] Remove Sentry DSN from appsettings files
- [x] Configure Application Insights in all microservices
- [x] Deploy Azure API Management instance
- [x] Configure policies for JWT validation, rate limiting, routing
- [x] Test end-to-end requests through APIM
- [x] Validate Application Insights telemetry collection
- [x] Update documentation (this file)
- [x] Update architecture diagrams

---

## Support & Troubleshooting

### Common Issues

**Issue:** Service returns 401 Unauthorized
- **Cause:** JWT validation failed in APIM policy
- **Solution:** Verify Entra configuration and JWT claims; check APIM policy XML syntax

**Issue:** Requests timeout
- **Cause:** Backend service unreachable or slow
- **Solution:** Check backend health, verify network connectivity, increase timeout in APIM policy

**Issue:** Missing telemetry in Application Insights
- **Cause:** Connection string not configured or invalid
- **Solution:** Verify `ApplicationInsights:ConnectionString` in appsettings.json

---

## References

- [Azure API Management Documentation](https://docs.microsoft.com/azure/api-management/)
- [Azure API Management Policies](https://docs.microsoft.com/azure/api-management/api-management-policies)
- [Application Insights Documentation](https://docs.microsoft.com/azure/azure-monitor/app/app-insights-overview)
- [Microsoft Entra Integration](https://docs.microsoft.com/azure/api-management/api-management-howto-aad)

