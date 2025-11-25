using AutoMapper;
using FluentValidation;
using MediatR;
using Microsoft.Extensions.Logging;
using OBIRClientManagementEntity.Common;
using OBIRClientManagementEntity.DTOs;
using OBIRClientManagementEntity.Events;
using OBIRClientManagementEntity.Interfaces;
using OBIRClientManagementEntity.Models;

namespace OBIRClientManagementBL.Services.Features.Client;

/// <summary>
/// Command for updating an existing client
/// </summary>
public record UpdateClientCommand(Guid Id, UpdateClientDto Dto, Guid UserId, Guid? UserOrganizationId, bool IsAdminOrManager) 
    : IRequest<Result<ClientDto>>;

/// <summary>
/// Handler for UpdateClientCommand
/// </summary>
public class UpdateClientCommandHandler : IRequestHandler<UpdateClientCommand, Result<ClientDto>>
{
    private readonly IClientRepository _clientRepository;
    private readonly IEventPublisher _eventPublisher;
    private readonly IMapper _mapper;
    private readonly IValidator<UpdateClientDto> _validator;
    private readonly ILogger<UpdateClientCommandHandler> _logger;

    public UpdateClientCommandHandler(
        IClientRepository clientRepository,
        IEventPublisher eventPublisher,
        IMapper mapper,
        IValidator<UpdateClientDto> validator,
        ILogger<UpdateClientCommandHandler> logger)
    {
        _clientRepository = clientRepository;
        _eventPublisher = eventPublisher;
        _mapper = mapper;
        _validator = validator;
        _logger = logger;
    }

    public async Task<Result<ClientDto>> Handle(UpdateClientCommand request, CancellationToken cancellationToken)
    {
        // Validate DTO
        var validationResult = await _validator.ValidateAsync(request.Dto, cancellationToken);
        if (!validationResult.IsValid)
        {
            var errors = validationResult.Errors.Select(e => e.ErrorMessage).ToList();
            _logger.LogWarning("Client update validation failed for {ClientId}: {Errors}", 
                request.Id, string.Join(", ", errors));
            return Result<ClientDto>.Failure(errors);
        }

        try
        {
            // Retrieve existing client
            var client = await _clientRepository.GetByIdAsync(request.Id, cancellationToken);
            if (client == null)
            {
                _logger.LogWarning("Client {ClientId} not found for update", request.Id);
                return Result<ClientDto>.Failure("Client not found");
            }

            // Authorization: Check organization access (Tier 3-4 can only update their own org)
            if (!request.IsAdminOrManager && request.UserOrganizationId.HasValue)
            {
                if (client.OrganizationId != request.UserOrganizationId.Value)
                {
                    _logger.LogWarning(
                        "User from organization {UserOrgId} attempted to update client {ClientId} from organization {ClientOrgId}",
                        request.UserOrganizationId.Value, request.Id, client.OrganizationId);
                    return Result<ClientDto>.Failure("Access denied: Client not in your organization");
                }
            }

            // Track updated fields for event
            var updatedFields = new List<string>();

            // Apply updates
            if (!string.IsNullOrWhiteSpace(request.Dto.FirstName))
            {
                client.FirstName = request.Dto.FirstName;
                updatedFields.Add("FirstName");
            }
            if (request.Dto.MiddleName != null)
            {
                client.MiddleName = request.Dto.MiddleName;
                updatedFields.Add("MiddleName");
            }
            if (!string.IsNullOrWhiteSpace(request.Dto.LastName))
            {
                client.LastName = request.Dto.LastName;
                updatedFields.Add("LastName");
            }
            if (request.Dto.PreferredName != null)
            {
                client.PreferredName = request.Dto.PreferredName;
                updatedFields.Add("PreferredName");
            }
            if (request.Dto.Gender != null)
            {
                client.Gender = request.Dto.Gender;
                updatedFields.Add("Gender");
            }
            if (request.Dto.Email != null)
            {
                client.Email = request.Dto.Email;
                updatedFields.Add("Email");
            }
            if (request.Dto.Phone != null)
            {
                client.Phone = request.Dto.Phone;
                updatedFields.Add("Phone");
            }

            // Update addresses if provided
            if (request.Dto.Addresses != null)
            {
                // Clear existing addresses and add new ones
                client.Addresses.Clear();
                client.Addresses = request.Dto.Addresses.Select(addressDto =>
                {
                    var address = _mapper.Map<ClientAddress>(addressDto);
                    address.Id = Guid.NewGuid();
                    address.ClientId = client.Id;
                    address.CreatedAt = DateTimeOffset.UtcNow;
                    address.CreatedBy = request.UserId;
                    return address;
                }).ToList();
                updatedFields.Add("Addresses");
            }

            client.UpdatedAt = DateTimeOffset.UtcNow;
            client.UpdatedBy = request.UserId;

            // Save changes
            await _clientRepository.UpdateAsync(client, cancellationToken);

            // Publish domain event
            if (updatedFields.Any())
            {
                await _eventPublisher.PublishAsync(new ClientUpdatedEvent
                {
                    ClientId = client.Id,
                    UpdatedFields = updatedFields,
                    OrganizationId = client.OrganizationId,
                    Timestamp = DateTimeOffset.UtcNow
                }, cancellationToken);
            }

            _logger.LogInformation("Client {ClientId} updated by user {UserId}. Fields: {Fields}",
                request.Id, request.UserId, string.Join(", ", updatedFields));

            // Retrieve updated client with navigation properties
            var updatedClient = await _clientRepository.GetByIdAsync(client.Id, cancellationToken);
            return Result<ClientDto>.Success(_mapper.Map<ClientDto>(updatedClient));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating client {ClientId}", request.Id);
            return Result<ClientDto>.Failure("An error occurred while updating the client");
        }
    }
}
