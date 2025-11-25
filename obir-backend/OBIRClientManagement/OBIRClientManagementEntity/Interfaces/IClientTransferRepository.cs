using OBIRClientManagementEntity.Models;

namespace OBIRClientManagementEntity.Interfaces;

/// <summary>
/// Repository interface for ClientTransfer entity operations
/// </summary>
public interface IClientTransferRepository
{
    Task<ClientTransfer> AddAsync(ClientTransfer transfer, CancellationToken cancellationToken = default);
    Task<ClientTransfer?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<List<ClientTransfer>> GetByClientIdAsync(Guid clientId, CancellationToken cancellationToken = default);
}
