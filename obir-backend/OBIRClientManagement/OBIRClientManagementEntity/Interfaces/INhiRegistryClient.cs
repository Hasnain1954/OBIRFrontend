using OBIRClientManagementEntity.DTOs;

namespace OBIRClientManagementEntity.Interfaces;

/// <summary>
/// Interface for NHI Registry external service client
/// </summary>
public interface INhiRegistryClient
{
    Task<NhiValidationResult> ValidateNhiAsync(string nhi, CancellationToken cancellationToken = default);
}
