using System.Data;
using Dapper;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using OBIRClientManagementEntity.DTOs;
using OBIRClientManagementEntity.Interfaces;
using OBIRClientManagementEntity.Common;

namespace OBIRClientManagementInfrastructure.Persistence.Queries;

/// <summary>
/// Query implementation using Dapper for optimized read operations
/// </summary>
public class ClientQueries : IClientQueries
{
    private readonly string _connectionString;

    public ClientQueries(IConfiguration configuration)
    {
        _connectionString = configuration.GetConnectionString("ClientDb") 
            ?? throw new InvalidOperationException("Connection string 'ClientDb' not found");
    }

    public async Task<PaginatedResultDto<ClientDto>> SearchClientsAsync(
        Guid? organizationId,
        string? status,
        string? searchTerm,
        int pageNumber,
        int pageSize,
        CancellationToken cancellationToken = default)
    {
        pageSize = Math.Min(pageSize, Constants.MaxPageSize);
        var offset = (pageNumber - 1) * pageSize;

        using var connection = new SqlConnection(_connectionString);
        
        var sql = @"
            SELECT 
                c.Id, c.NHI, c.FirstName, c.MiddleName, c.LastName, c.PreferredName,
                c.DateOfBirth, c.Gender, c.Email, c.Phone, c.OrganizationId,
                cs.StatusName as Status, c.CreatedAt, c.UpdatedAt
            FROM Client.tblClient c
            INNER JOIN Client.tblClientStatus cs ON c.StatusId = cs.Id
            WHERE c.IsDeleted = 0
                AND (@OrganizationId IS NULL OR c.OrganizationId = @OrganizationId)
                AND (@Status IS NULL OR cs.StatusName = @Status)
                AND (@SearchTerm IS NULL OR 
                     c.FirstName LIKE '%' + @SearchTerm + '%' OR 
                     c.LastName LIKE '%' + @SearchTerm + '%' OR 
                     c.NHI LIKE '%' + @SearchTerm + '%' OR
                     c.Email LIKE '%' + @SearchTerm + '%')
            ORDER BY c.CreatedAt DESC
            OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;

            SELECT COUNT(*)
            FROM Client.tblClient c
            INNER JOIN Client.tblClientStatus cs ON c.StatusId = cs.Id
            WHERE c.IsDeleted = 0
                AND (@OrganizationId IS NULL OR c.OrganizationId = @OrganizationId)
                AND (@Status IS NULL OR cs.StatusName = @Status)
                AND (@SearchTerm IS NULL OR 
                     c.FirstName LIKE '%' + @SearchTerm + '%' OR 
                     c.LastName LIKE '%' + @SearchTerm + '%' OR 
                     c.NHI LIKE '%' + @SearchTerm + '%' OR
                     c.Email LIKE '%' + @SearchTerm + '%');
        ";

        using var multi = await connection.QueryMultipleAsync(sql, new
        {
            OrganizationId = organizationId,
            Status = status,
            SearchTerm = searchTerm,
            Offset = offset,
            PageSize = pageSize
        });

        var clients = (await multi.ReadAsync<ClientDto>()).ToList();
        var totalCount = await multi.ReadSingleAsync<int>();

        // Fetch addresses for each client
        foreach (var client in clients)
        {
            var addressSql = @"
                SELECT 
                    a.Id, a.AddressLine1, a.AddressLine2, a.City, a.Region, a.PostalCode,
                    a.CountryId, c.CountryName, a.IsPrimary
                FROM Client.tblClientAddress a
                INNER JOIN Client.tblCountry c ON a.CountryId = c.Id
                WHERE a.ClientId = @ClientId AND a.IsDeleted = 0
                ORDER BY a.IsPrimary DESC, a.CreatedAt DESC
            ";
            
            client.Addresses = (await connection.QueryAsync<ClientAddressDto>(addressSql, new { ClientId = client.Id })).ToList();
        }

        return new PaginatedResultDto<ClientDto>
        {
            Items = clients,
            TotalCount = totalCount,
            PageNumber = pageNumber,
            PageSize = pageSize
        };
    }

    public async Task<ClientDto?> GetClientByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        using var connection = new SqlConnection(_connectionString);
        
        var sql = @"
            SELECT 
                c.Id, c.NHI, c.FirstName, c.MiddleName, c.LastName, c.PreferredName,
                c.DateOfBirth, c.Gender, c.Email, c.Phone, c.OrganizationId,
                cs.StatusName as Status, c.CreatedAt, c.UpdatedAt
            FROM Client.tblClient c
            INNER JOIN Client.tblClientStatus cs ON c.StatusId = cs.Id
            WHERE c.Id = @Id AND c.IsDeleted = 0
        ";

        var client = await connection.QuerySingleOrDefaultAsync<ClientDto>(sql, new { Id = id });
        
        if (client != null)
        {
            var addressSql = @"
                SELECT 
                    a.Id, a.AddressLine1, a.AddressLine2, a.City, a.Region, a.PostalCode,
                    a.CountryId, c.CountryName, a.IsPrimary
                FROM Client.tblClientAddress a
                INNER JOIN Client.tblCountry c ON a.CountryId = c.Id
                WHERE a.ClientId = @ClientId AND a.IsDeleted = 0
                ORDER BY a.IsPrimary DESC, a.CreatedAt DESC
            ";
            
            client.Addresses = (await connection.QueryAsync<ClientAddressDto>(addressSql, new { ClientId = client.Id })).ToList();
        }

        return client;
    }

    public async Task<CrossOrgLookupDto?> CrossOrgLookupAsync(string nhi, CancellationToken cancellationToken = default)
    {
        using var connection = new SqlConnection(_connectionString);
        
        // Note: This query assumes an Identity.tblOrganization table exists
        // For now, we'll return a placeholder implementation
        var sql = @"
            SELECT 
                c.NHI,
                'Organization Name' as OrganizationName,
                CAST(1 AS BIT) as Exists
            FROM Client.tblClient c
            WHERE c.NHI = @NHI AND c.IsDeleted = 0
        ";

        var result = await connection.QuerySingleOrDefaultAsync<CrossOrgLookupDto>(sql, new { NHI = nhi });
        
        return result ?? new CrossOrgLookupDto { NHI = nhi, Exists = false };
    }
}
