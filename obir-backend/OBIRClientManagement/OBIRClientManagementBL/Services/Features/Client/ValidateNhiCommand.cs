using MediatR;
using OBIRClientManagementEntity.Common;
using OBIRClientManagementEntity.DTOs;
using OBIRClientManagementEntity.Interfaces;
using Microsoft.Extensions.Logging;
using FluentValidation;

namespace OBIRClientManagementBL.Services.Features.Client;

/// <summary>
/// Command for validating NHI number
/// </summary>
public record ValidateNhiCommand(ValidateNhiRequestDto Request) : IRequest<Result<ValidateNhiResponseDto>>;

/// <summary>
/// Handler for ValidateNhiCommand
/// </summary>
public class ValidateNhiCommandHandler : IRequestHandler<ValidateNhiCommand, Result<ValidateNhiResponseDto>>
{
    private readonly INhiRegistryClient _nhiRegistryClient;
    private readonly IClientRepository _clientRepository;
    private readonly IValidator<ValidateNhiRequestDto> _validator;
    private readonly ILogger<ValidateNhiCommandHandler> _logger;

    public ValidateNhiCommandHandler(
        INhiRegistryClient nhiRegistryClient,
        IClientRepository clientRepository,
        IValidator<ValidateNhiRequestDto> validator,
        ILogger<ValidateNhiCommandHandler> logger)
    {
        _nhiRegistryClient = nhiRegistryClient;
        _clientRepository = clientRepository;
        _validator = validator;
        _logger = logger;
    }

    public async Task<Result<ValidateNhiResponseDto>> Handle(ValidateNhiCommand request, CancellationToken cancellationToken)
    {
        // Validate request
        var validationResult = await _validator.ValidateAsync(request.Request, cancellationToken);
        if (!validationResult.IsValid)
        {
            var errors = validationResult.Errors.Select(e => e.ErrorMessage).ToList();
            return Result<ValidateNhiResponseDto>.Failure(errors);
        }

        var nhi = request.Request.NHI.ToUpper();

        try
        {
            // Validate NHI with external registry
            var registryResult = await _nhiRegistryClient.ValidateNhiAsync(nhi, cancellationToken);

            if (!registryResult.IsValid)
            {
                _logger.LogWarning("NHI validation failed for {NHI}: {Message}", nhi, registryResult.Message);
                return Result<ValidateNhiResponseDto>.Success(new ValidateNhiResponseDto
                {
                    NHI = nhi,
                    IsValid = false,
                    ExistsInObir = false,
                    Message = registryResult.Message
                });
            }

            // Check if NHI already exists in OBIR
            var existsInObir = await _clientRepository.NhiExistsAsync(nhi, cancellationToken);

            var response = new ValidateNhiResponseDto
            {
                NHI = nhi,
                IsValid = true,
                ExistsInObir = existsInObir,
                Message = existsInObir 
                    ? "NHI already exists in OBIR system" 
                    : "NHI is valid and available"
            };

            _logger.LogInformation("NHI validation successful for {NHI}. Exists in OBIR: {Exists}", nhi, existsInObir);
            return Result<ValidateNhiResponseDto>.Success(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error validating NHI {NHI}", nhi);
            return Result<ValidateNhiResponseDto>.Failure("An error occurred during NHI validation");
        }
    }
}
