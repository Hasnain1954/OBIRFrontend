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
/// Command for creating a new client
/// </summary>
public record CreateClientCommand(CreateClientDto Dto, Guid UserId, Guid OrganizationId) : IRequest<Result<ClientDto>>;

/// <summary>
/// Handler for CreateClientCommand
/// </summary>
public class CreateClientCommandHandler : IRequestHandler<CreateClientCommand, Result<ClientDto>>
{
    private readonly IClientRepository _clientRepository;
    private readonly INhiRegistryClient _nhiRegistryClient;
    private readonly IEventPublisher _eventPublisher;
    private readonly IMapper _mapper;
    private readonly IValidator<CreateClientDto> _validator;
    private readonly ILogger<CreateClientCommandHandler> _logger;
    private static readonly Guid ActiveStatusId = Guid.Parse("00000000-0000-0000-0000-000000000001");

    public CreateClientCommandHandler(
        IClientRepository clientRepository,
        INhiRegistryClient nhiRegistryClient,
        IEventPublisher eventPublisher,
        IMapper mapper,
        IValidator<CreateClientDto> validator,
        ILogger<CreateClientCommandHandler> logger)
    {
        _clientRepository = clientRepository;
        _nhiRegistryClient = nhiRegistryClient;
        _eventPublisher = eventPublisher;
        _mapper = mapper;
        _validator = validator;
        _logger = logger;
    }

    public async Task<Result<ClientDto>> Handle(CreateClientCommand request, CancellationToken cancellationToken)
    {
        // Validate DTO
        var validationResult = await _validator.ValidateAsync(request.Dto, cancellationToken);
        if (!validationResult.IsValid)
        {
            var errors = validationResult.Errors.Select(e => e.ErrorMessage).ToList();
            _logger.LogWarning("Client creation validation failed: {Errors}", string.Join(", ", errors));
            return Result<ClientDto>.Failure(errors);
        }

        var nhi = request.Dto.NHI.ToUpper();

        try
        {
            // Validate NHI with external registry
            var nhiValidation = await _nhiRegistryClient.ValidateNhiAsync(nhi, cancellationToken);
            if (!nhiValidation.IsValid)
            {
                _logger.LogWarning("NHI validation failed for {NHI}", nhi);
                return Result<ClientDto>.Failure($"Invalid NHI: {nhiValidation.Message}");
            }

            // Check for duplicate NHI
            var existingClient = await _clientRepository.GetByNhiAsync(nhi, cancellationToken);
            if (existingClient != null)
            {
                _logger.LogWarning("Attempt to create duplicate client with NHI {NHI}", nhi);
                return Result<ClientDto>.Failure("A client with this NHI already exists");
            }

            // Map DTO to entity
            var client = _mapper.Map<OBIRClientManagementEntity.Models.Client>(request.Dto);
            client.Id = Guid.NewGuid();
            client.NHI = nhi;
            client.StatusId = ActiveStatusId;
            client.OrganizationId = request.OrganizationId; // Override with user's organization
            client.CreatedAt = DateTimeOffset.UtcNow;
            client.CreatedBy = request.UserId;
            client.IsActive = true;
            client.IsDeleted = false;

            // Map addresses
            if (request.Dto.Addresses?.Any() == true)
            {
                client.Addresses = request.Dto.Addresses.Select(addressDto =>
                {
                    var address = _mapper.Map<ClientAddress>(addressDto);
                    address.Id = Guid.NewGuid();
                    address.ClientId = client.Id;
                    address.CreatedAt = DateTimeOffset.UtcNow;
                    address.CreatedBy = request.UserId;
                    return address;
                }).ToList();
            }

            // Save to database
            await _clientRepository.AddAsync(client, cancellationToken);

            // Publish domain event
            await _eventPublisher.PublishAsync(new ClientCreatedEvent
            {
                ClientId = client.Id,
                NHI = client.NHI,
                OrganizationId = client.OrganizationId,
                Status = "Active",
                Timestamp = DateTimeOffset.UtcNow
            }, cancellationToken);

            _logger.LogInformation("Client {ClientId} created with NHI {NHI} by user {UserId}", 
                client.Id, client.NHI, request.UserId);

            // Retrieve with navigation properties for response
            var createdClient = await _clientRepository.GetByIdAsync(client.Id, cancellationToken);
            return Result<ClientDto>.Success(_mapper.Map<ClientDto>(createdClient));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating client with NHI {NHI}", nhi);
            return Result<ClientDto>.Failure("An error occurred while creating the client");
        }
    }
}
