using Microsoft.EntityFrameworkCore;
using OBIRClientManagementEntity.Interfaces;
using OBIRClientManagementEntity.Models;

namespace OBIRClientManagementInfrastructure.Persistence.Repositories;

/// <summary>
/// Repository implementation for Client entity using Entity Framework Core
/// </summary>
public class ClientRepository : IClientRepository
{
    private readonly ClientDbContext _context;

    public ClientRepository(ClientDbContext context)
    {
        _context = context;
    }

    public async Task<Client?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Clients
            .Include(c => c.Status)
            .Include(c => c.Addresses)
                .ThenInclude(a => a.Country)
            .FirstOrDefaultAsync(c => c.Id == id && !c.IsDeleted, cancellationToken);
    }

    public async Task<Client?> GetByNhiAsync(string nhi, CancellationToken cancellationToken = default)
    {
        return await _context.Clients
            .Include(c => c.Status)
            .Include(c => c.Addresses)
                .ThenInclude(a => a.Country)
            .FirstOrDefaultAsync(c => c.NHI == nhi && !c.IsDeleted, cancellationToken);
    }

    public async Task<Client> AddAsync(Client client, CancellationToken cancellationToken = default)
    {
        await _context.Clients.AddAsync(client, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
        return client;
    }

    public async Task UpdateAsync(Client client, CancellationToken cancellationToken = default)
    {
        _context.Clients.Update(client);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var client = await _context.Clients.FindAsync(new object[] { id }, cancellationToken);
        if (client != null)
        {
            client.IsDeleted = true;
            client.UpdatedAt = DateTimeOffset.UtcNow;
            await _context.SaveChangesAsync(cancellationToken);
        }
    }

    public async Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Clients.AnyAsync(c => c.Id == id && !c.IsDeleted, cancellationToken);
    }

    public async Task<bool> NhiExistsAsync(string nhi, CancellationToken cancellationToken = default)
    {
        return await _context.Clients.AnyAsync(c => c.NHI == nhi && !c.IsDeleted, cancellationToken);
    }
}
