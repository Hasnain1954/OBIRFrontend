using MediatR;
using Microsoft.Extensions.Logging;
using OBIRClientManagementEntity.Common;
using OBIRClientManagementEntity.DTOs;
using OBIRClientManagementEntity.Interfaces;

namespace OBIRClientManagementBL.Services.Features.Client;

/// <summary>
/// Query for retrieving a client by ID
/// </summary>
public record GetClientByIdQuery(Guid Id, Guid? UserOrganizationId, bool IsAdminOrAuditor) : IRequest<Result<ClientDto>>;

/// <summary>
/// Handler for GetClientByIdQuery
/// </summary>
public class GetClientByIdQueryHandler : IRequestHandler<GetClientByIdQuery, Result<ClientDto>>
{
    private readonly IClientQueries _clientQueries;
    private readonly ILogger<GetClientByIdQueryHandler> _logger;

    public GetClientByIdQueryHandler(
        IClientQueries clientQueries,
        ILogger<GetClientByIdQueryHandler> logger)
    {
        _clientQueries = clientQueries;
        _logger = logger;
    }

    public async Task<Result<ClientDto>> Handle(GetClientByIdQuery request, CancellationToken cancellationToken)
    {
        try
        {
            var client = await _clientQueries.GetClientByIdAsync(request.Id, cancellationToken);

            if (client == null)
            {
                _logger.LogWarning("Client {ClientId} not found", request.Id);
                return Result<ClientDto>.Failure("Client not found");
            }

            // Authorization: Check organization access (Tier 2A-4 can only see their own org)
            if (!request.IsAdminOrAuditor && request.UserOrganizationId.HasValue)
            {
                if (client.OrganizationId != request.UserOrganizationId.Value)
                {
                    _logger.LogWarning(
                        "User from organization {UserOrgId} attempted to access client {ClientId} from organization {ClientOrgId}",
                        request.UserOrganizationId.Value, request.Id, client.OrganizationId);
                    return Result<ClientDto>.Failure("Access denied: Client not in your organization");
                }
            }

            _logger.LogInformation("Client {ClientId} retrieved successfully", request.Id);
            return Result<ClientDto>.Success(client);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving client {ClientId}", request.Id);
            return Result<ClientDto>.Failure("An error occurred while retrieving the client");
        }
    }
}
