using OBIRClientManagementEntity.Models;

namespace OBIRClientManagementEntity.Interfaces;

/// <summary>
/// Repository interface for Client entity operations
/// </summary>
public interface IClientRepository
{
    Task<Client?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<Client?> GetByNhiAsync(string nhi, CancellationToken cancellationToken = default);
    Task<Client> AddAsync(Client client, CancellationToken cancellationToken = default);
    Task UpdateAsync(Client client, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken = default);
    Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default);
    Task<bool> NhiExistsAsync(string nhi, CancellationToken cancellationToken = default);
}
