using FluentValidation;
using OBIRClientManagementEntity.DTOs;

namespace OBIRClientManagementEntity.DTOs.Validators;

/// <summary>
/// Validator for UpdateClientDto
/// </summary>
public class UpdateClientDtoValidator : AbstractValidator<UpdateClientDto>
{
    public UpdateClientDtoValidator()
    {
        RuleFor(x => x.FirstName)
            .MaximumLength(100)
            .When(x => !string.IsNullOrEmpty(x.FirstName))
            .WithMessage("First name cannot exceed 100 characters");

        RuleFor(x => x.LastName)
            .MaximumLength(100)
            .When(x => !string.IsNullOrEmpty(x.LastName))
            .WithMessage("Last name cannot exceed 100 characters");

        RuleFor(x => x.MiddleName)
            .MaximumLength(100)
            .When(x => !string.IsNullOrEmpty(x.MiddleName))
            .WithMessage("Middle name cannot exceed 100 characters");

        RuleFor(x => x.PreferredName)
            .MaximumLength(100)
            .When(x => !string.IsNullOrEmpty(x.PreferredName))
            .WithMessage("Preferred name cannot exceed 100 characters");

        RuleFor(x => x.Email)
            .EmailAddress()
            .When(x => !string.IsNullOrEmpty(x.Email))
            .WithMessage("Invalid email format");

        RuleForEach(x => x.Addresses)
            .SetValidator(new CreateClientAddressDtoValidator())
            .When(x => x.Addresses != null);
    }
}
