using FluentValidation;
using OBIRClientManagementEntity.Common;
using OBIRClientManagementEntity.DTOs;

namespace OBIRClientManagementEntity.DTOs.Validators;

/// <summary>
/// Validator for ValidateNhiRequestDto
/// </summary>
public class ValidateNhiRequestDtoValidator : AbstractValidator<ValidateNhiRequestDto>
{
    public ValidateNhiRequestDtoValidator()
    {
        RuleFor(x => x.NHI)
            .NotEmpty()
            .WithMessage("NHI is required")
            .Length(7)
            .WithMessage("NHI must be exactly 7 characters")
            .Matches(Constants.NhiRegexPattern)
            .WithMessage("NHI format is invalid. Expected 3 uppercase letters followed by 4 digits (e.g., ABC1234)");
    }
}
