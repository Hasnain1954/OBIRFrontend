using FluentValidation;
using OBIRClientManagementEntity.Common;
using OBIRClientManagementEntity.DTOs;

namespace OBIRClientManagementEntity.DTOs.Validators;

/// <summary>
/// Validator for CreateClientDto
/// </summary>
public class CreateClientDtoValidator : AbstractValidator<CreateClientDto>
{
    public CreateClientDtoValidator()
    {
        RuleFor(x => x.NHI)
            .NotEmpty()
            .WithMessage("NHI is required")
            .Length(7)
            .WithMessage("NHI must be exactly 7 characters")
            .Matches(Constants.NhiRegexPattern)
            .WithMessage("NHI format is invalid. Expected 3 uppercase letters followed by 4 digits (e.g., ABC1234)");

        RuleFor(x => x.FirstName)
            .NotEmpty()
            .WithMessage("First name is required")
            .MaximumLength(100)
            .WithMessage("First name cannot exceed 100 characters");

        RuleFor(x => x.LastName)
            .NotEmpty()
            .WithMessage("Last name is required")
            .MaximumLength(100)
            .WithMessage("Last name cannot exceed 100 characters");

        RuleFor(x => x.MiddleName)
            .MaximumLength(100)
            .When(x => !string.IsNullOrEmpty(x.MiddleName))
            .WithMessage("Middle name cannot exceed 100 characters");

        RuleFor(x => x.PreferredName)
            .MaximumLength(100)
            .When(x => !string.IsNullOrEmpty(x.PreferredName))
            .WithMessage("Preferred name cannot exceed 100 characters");

        RuleFor(x => x.DateOfBirth)
            .NotEmpty()
            .WithMessage("Date of birth is required")
            .LessThanOrEqualTo(DateTime.Today)
            .WithMessage("Date of birth cannot be in the future");

        RuleFor(x => x.Email)
            .EmailAddress()
            .When(x => !string.IsNullOrEmpty(x.Email))
            .WithMessage("Invalid email format");

        RuleFor(x => x.OrganizationId)
            .NotEmpty()
            .WithMessage("Organization ID is required");

        RuleForEach(x => x.Addresses)
            .SetValidator(new CreateClientAddressDtoValidator());
    }
}
