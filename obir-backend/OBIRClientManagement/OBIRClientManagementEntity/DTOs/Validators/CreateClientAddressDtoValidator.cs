using FluentValidation;
using OBIRClientManagementEntity.DTOs;

namespace OBIRClientManagementEntity.DTOs.Validators;

/// <summary>
/// Validator for CreateClientAddressDto
/// </summary>
public class CreateClientAddressDtoValidator : AbstractValidator<CreateClientAddressDto>
{
    public CreateClientAddressDtoValidator()
    {
        RuleFor(x => x.AddressLine1)
            .NotEmpty()
            .WithMessage("Address Line 1 is required")
            .MaximumLength(255)
            .WithMessage("Address Line 1 cannot exceed 255 characters");

        RuleFor(x => x.AddressLine2)
            .MaximumLength(255)
            .When(x => !string.IsNullOrEmpty(x.AddressLine2))
            .WithMessage("Address Line 2 cannot exceed 255 characters");

        RuleFor(x => x.City)
            .NotEmpty()
            .WithMessage("City is required")
            .MaximumLength(100)
            .WithMessage("City cannot exceed 100 characters");

        RuleFor(x => x.Region)
            .MaximumLength(100)
            .When(x => !string.IsNullOrEmpty(x.Region))
            .WithMessage("Region cannot exceed 100 characters");

        RuleFor(x => x.PostalCode)
            .MaximumLength(10)
            .When(x => !string.IsNullOrEmpty(x.PostalCode))
            .WithMessage("Postal code cannot exceed 10 characters");

        RuleFor(x => x.CountryId)
            .NotEmpty()
            .WithMessage("Country ID is required");
    }
}
