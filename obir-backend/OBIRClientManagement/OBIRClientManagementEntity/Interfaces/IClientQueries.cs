using OBIRClientManagementEntity.DTOs;

namespace OBIRClientManagementEntity.Interfaces;

/// <summary>
/// Query interface for complex client queries using Dapper
/// </summary>
public interface IClientQueries
{
    Task<PaginatedResultDto<ClientDto>> SearchClientsAsync(
        Guid? organizationId,
        string? status,
        string? searchTerm,
        int pageNumber,
        int pageSize,
        CancellationToken cancellationToken = default);
        
    Task<ClientDto?> GetClientByIdAsync(Guid id, CancellationToken cancellationToken = default);
    
    Task<CrossOrgLookupDto?> CrossOrgLookupAsync(string nhi, CancellationToken cancellationToken = default);
}
