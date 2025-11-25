using MediatR;
using Microsoft.Extensions.Logging;
using OBIRClientManagementEntity.Common;
using OBIRClientManagementEntity.DTOs;
using OBIRClientManagementEntity.Interfaces;

namespace OBIRClientManagementBL.Services.Features.Client;

/// <summary>
/// Query for searching clients with pagination and filters
/// </summary>
public record SearchClientsQuery(
    Guid? OrganizationId,
    string? Status,
    string? SearchTerm,
    int PageNumber,
    int PageSize,
    Guid? UserOrganizationId,
    bool IsAdminOrAuditor) : IRequest<Result<PaginatedResultDto<ClientDto>>>;

/// <summary>
/// Handler for SearchClientsQuery
/// </summary>
public class SearchClientsQueryHandler : IRequestHandler<SearchClientsQuery, Result<PaginatedResultDto<ClientDto>>>
{
    private readonly IClientQueries _clientQueries;
    private readonly ILogger<SearchClientsQueryHandler> _logger;

    public SearchClientsQueryHandler(
        IClientQueries clientQueries,
        ILogger<SearchClientsQueryHandler> logger)
    {
        _clientQueries = clientQueries;
        _logger = logger;
    }

    public async Task<Result<PaginatedResultDto<ClientDto>>> Handle(SearchClientsQuery request, CancellationToken cancellationToken)
    {
        try
        {
            // Authorization: Tier 2A-4 can only see their own organization
            var orgIdFilter = request.IsAdminOrAuditor 
                ? request.OrganizationId 
                : request.UserOrganizationId;

            var pageNumber = Math.Max(1, request.PageNumber);
            var pageSize = Math.Min(Math.Max(1, request.PageSize), Constants.MaxPageSize);

            var result = await _clientQueries.SearchClientsAsync(
                orgIdFilter,
                request.Status,
                request.SearchTerm,
                pageNumber,
                pageSize,
                cancellationToken);

            _logger.LogInformation(
                "Client search completed. Found {Count} clients (Page {Page}/{TotalPages})",
                result.TotalCount,
                result.PageNumber,
                result.TotalPages);

            return Result<PaginatedResultDto<ClientDto>>.Success(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error searching clients");
            return Result<PaginatedResultDto<ClientDto>>.Failure("An error occurred while searching clients");
        }
    }
}
