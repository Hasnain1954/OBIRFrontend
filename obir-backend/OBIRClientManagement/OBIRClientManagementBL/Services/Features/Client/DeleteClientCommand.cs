using MediatR;
using Microsoft.Extensions.Logging;
using OBIRClientManagementEntity.Common;
using OBIRClientManagementEntity.Events;
using OBIRClientManagementEntity.Interfaces;

namespace OBIRClientManagementBL.Services.Features.Client;

/// <summary>
/// Command for soft deleting a client (archive)
/// </summary>
public record DeleteClientCommand(Guid Id, Guid UserId, Guid? UserOrganizationId, bool IsAdmin) 
    : IRequest<Result>;

/// <summary>
/// Handler for DeleteClientCommand
/// </summary>
public class DeleteClientCommandHandler : IRequestHandler<DeleteClientCommand, Result>
{
    private readonly IClientRepository _clientRepository;
    private readonly IEventPublisher _eventPublisher;
    private readonly ILogger<DeleteClientCommandHandler> _logger;
    private static readonly Guid ArchivedStatusId = Guid.Parse("00000000-0000-0000-0000-000000000003");

    public DeleteClientCommandHandler(
        IClientRepository clientRepository,
        IEventPublisher eventPublisher,
        ILogger<DeleteClientCommandHandler> logger)
    {
        _clientRepository = clientRepository;
        _eventPublisher = eventPublisher;
        _logger = logger;
    }

    public async Task<Result> Handle(DeleteClientCommand request, CancellationToken cancellationToken)
    {
        try
        {
            // Retrieve existing client
            var client = await _clientRepository.GetByIdAsync(request.Id, cancellationToken);
            if (client == null)
            {
                _logger.LogWarning("Client {ClientId} not found for deletion", request.Id);
                return Result.Failure("Client not found");
            }

            // Authorization: Check organization access (Tier 4 can only delete their own org)
            if (!request.IsAdmin && request.UserOrganizationId.HasValue)
            {
                if (client.OrganizationId != request.UserOrganizationId.Value)
                {
                    _logger.LogWarning(
                        "User from organization {UserOrgId} attempted to delete client {ClientId} from organization {ClientOrgId}",
                        request.UserOrganizationId.Value, request.Id, client.OrganizationId);
                    return Result.Failure("Access denied: Client not in your organization");
                }
            }

            // Soft delete
            client.IsDeleted = true;
            client.StatusId = ArchivedStatusId;
            client.UpdatedAt = DateTimeOffset.UtcNow;
            client.UpdatedBy = request.UserId;

            await _clientRepository.UpdateAsync(client, cancellationToken);

            // Publish domain event
            await _eventPublisher.PublishAsync(new ClientArchivedEvent
            {
                ClientId = client.Id,
                OrganizationId = client.OrganizationId,
                ArchivedBy = request.UserId,
                ArchivedAt = DateTimeOffset.UtcNow,
                Timestamp = DateTimeOffset.UtcNow
            }, cancellationToken);

            _logger.LogInformation("Client {ClientId} archived by user {UserId}", request.Id, request.UserId);
            return Result.Success();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting client {ClientId}", request.Id);
            return Result.Failure("An error occurred while deleting the client");
        }
    }
}
