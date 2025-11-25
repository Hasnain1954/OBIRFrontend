using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using OBIRClientManagementEntity.DTOs.Validators;

namespace OBIRClientManagementBL.Extensions;

/// <summary>
/// Dependency injection extension methods for Business Logic layer
/// </summary>
public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddBusinessLogicServices(this IServiceCollection services)
    {
        // MediatR - Register all handlers from this assembly
        services.AddMediatR(cfg => 
            cfg.RegisterServicesFromAssembly(typeof(ServiceCollectionExtensions).Assembly));

        // AutoMapper - Register all profiles from this assembly
        services.AddAutoMapper(typeof(ServiceCollectionExtensions).Assembly);

        // FluentValidation - Register all validators from Entity layer
        services.AddValidatorsFromAssemblyContaining<CreateClientDtoValidator>();

        return services;
    }
}
