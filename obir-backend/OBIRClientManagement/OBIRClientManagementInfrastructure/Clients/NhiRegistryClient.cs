using System.Net.Http.Json;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using OBIRClientManagementEntity.DTOs;
using OBIRClientManagementEntity.Interfaces;

namespace OBIRClientManagementInfrastructure.Clients;

/// <summary>
/// HTTP client for NHI Registry external service integration
/// </summary>
public class NhiRegistryClient : INhiRegistryClient
{
    private readonly HttpClient _httpClient;
    private readonly ICacheService _cacheService;
    private readonly ILogger<NhiRegistryClient> _logger;
    private readonly string _baseUrl;

    public NhiRegistryClient(
        IHttpClientFactory httpClientFactory,
        IConfiguration configuration,
        ICacheService cacheService,
        ILogger<NhiRegistryClient> logger)
    {
        _httpClient = httpClientFactory.CreateClient("NhiRegistry");
        _cacheService = cacheService;
        _logger = logger;
        
        _baseUrl = configuration["ExternalServices:NhiRegistry:BaseUrl"] 
            ?? throw new InvalidOperationException("NHI Registry BaseUrl not configured");
        
        var timeout = configuration["ExternalServices:NhiRegistry:Timeout"];
        if (!string.IsNullOrEmpty(timeout) && TimeSpan.TryParse(timeout, out var timeoutValue))
        {
            _httpClient.Timeout = timeoutValue;
        }
        
        _httpClient.BaseAddress = new Uri(_baseUrl);
    }

    public async Task<NhiValidationResult> ValidateNhiAsync(string nhi, CancellationToken cancellationToken = default)
    {
        // Check cache first
        var cacheKey = $"nhi:validation:{nhi}";
        var cached = await _cacheService.GetAsync<NhiValidationResult>(cacheKey, cancellationToken);
        if (cached != null)
        {
            _logger.LogInformation("NHI validation result retrieved from cache for {NHI}", nhi);
            return cached;
        }

        try
        {
            _logger.LogInformation("Validating NHI {NHI} with NHI Registry", nhi);
            
            // Call external NHI Registry API
            var response = await _httpClient.GetAsync($"/validate?nhi={nhi}", cancellationToken);
            
            if (response.IsSuccessStatusCode)
            {
                var result = await response.Content.ReadFromJsonAsync<NhiValidationResult>(cancellationToken);
                
                if (result != null && result.IsValid)
                {
                    // Cache validation result for 24 hours
                    await _cacheService.SetAsync(cacheKey, result, TimeSpan.FromHours(24), cancellationToken);
                    _logger.LogInformation("NHI {NHI} validation successful", nhi);
                }
                
                return result ?? new NhiValidationResult 
                { 
                    IsValid = false, 
                    Message = "Invalid response from NHI Registry" 
                };
            }

            _logger.LogWarning("NHI validation failed for {NHI}: HTTP {StatusCode}", nhi, response.StatusCode);
            
            return new NhiValidationResult 
            { 
                IsValid = false, 
                Message = $"NHI Registry returned {response.StatusCode}" 
            };
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "HTTP error calling NHI Registry for {NHI}", nhi);
            return new NhiValidationResult 
            { 
                IsValid = false, 
                Message = "NHI Registry service unavailable" 
            };
        }
        catch (TaskCanceledException ex)
        {
            _logger.LogError(ex, "Timeout calling NHI Registry for {NHI}", nhi);
            return new NhiValidationResult 
            { 
                IsValid = false, 
                Message = "NHI Registry request timeout" 
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error validating NHI {NHI}", nhi);
            return new NhiValidationResult 
            { 
                IsValid = false, 
                Message = "NHI validation service error" 
            };
        }
    }
}
