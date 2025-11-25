using Microsoft.EntityFrameworkCore;
using OBIRClientManagementEntity.Interfaces;
using OBIRClientManagementEntity.Models;

namespace OBIRClientManagementInfrastructure.Persistence.Repositories;

/// <summary>
/// Repository implementation for ClientTransfer entity using Entity Framework Core
/// </summary>
public class ClientTransferRepository : IClientTransferRepository
{
    private readonly ClientDbContext _context;

    public ClientTransferRepository(ClientDbContext context)
    {
        _context = context;
    }

    public async Task<ClientTransfer> AddAsync(ClientTransfer transfer, CancellationToken cancellationToken = default)
    {
        await _context.ClientTransfers.AddAsync(transfer, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
        return transfer;
    }

    public async Task<ClientTransfer?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.ClientTransfers
            .Include(t => t.ApprovalStatus)
            .Include(t => t.Client)
            .FirstOrDefaultAsync(t => t.Id == id && !t.IsDeleted, cancellationToken);
    }

    public async Task<List<ClientTransfer>> GetByClientIdAsync(Guid clientId, CancellationToken cancellationToken = default)
    {
        return await _context.ClientTransfers
            .Include(t => t.ApprovalStatus)
            .Where(t => t.ClientId == clientId && !t.IsDeleted)
            .OrderByDescending(t => t.TransferDate)
            .ToListAsync(cancellationToken);
    }
}
