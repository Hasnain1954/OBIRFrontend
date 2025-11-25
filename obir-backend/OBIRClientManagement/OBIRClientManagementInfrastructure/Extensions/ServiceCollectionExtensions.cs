using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using OBIRClientManagementEntity.Interfaces;
using OBIRClientManagementInfrastructure.Caching;
using OBIRClientManagementInfrastructure.Clients;
using OBIRClientManagementInfrastructure.Messaging;
using OBIRClientManagementInfrastructure.Persistence;
using OBIRClientManagementInfrastructure.Persistence.Queries;
using OBIRClientManagementInfrastructure.Persistence.Repositories;
using StackExchange.Redis;
using Polly;
using Polly.Extensions.Http;

namespace OBIRClientManagementInfrastructure.Extensions;

/// <summary>
/// Dependency injection extension methods for Infrastructure layer
/// </summary>
public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddInfrastructureServices(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        // Database - Entity Framework Core
        services.AddDbContext<ClientDbContext>(options =>
            options.UseSqlServer(
                configuration.GetConnectionString("ClientDb"),
                sqlOptions =>
                {
                    sqlOptions.EnableRetryOnFailure(
                        maxRetryCount: 3,
                        maxRetryDelay: TimeSpan.FromSeconds(5),
                        errorNumbersToAdd: null);
                    sqlOptions.CommandTimeout(30);
                }));

        // Repositories
        services.AddScoped<IClientRepository, ClientRepository>();
        services.AddScoped<IClientTransferRepository, ClientTransferRepository>();
        
        // Queries (Dapper)
        services.AddScoped<IClientQueries, ClientQueries>();

        // Redis Cache
        var redisConnection = configuration["Redis:ConnectionString"];
        if (!string.IsNullOrEmpty(redisConnection))
        {
            services.AddSingleton<IConnectionMultiplexer>(sp =>
                ConnectionMultiplexer.Connect(redisConnection));
            services.AddSingleton<ICacheService, RedisCacheService>();
        }

        // Azure Service Bus Event Publisher
        services.AddSingleton<IEventPublisher, EventPublisher>();

        // NHI Registry HTTP Client with Polly retry policy
        services.AddHttpClient<INhiRegistryClient, NhiRegistryClient>()
            .AddPolicyHandler(GetRetryPolicy(configuration));

        return services;
    }

    private static IAsyncPolicy<HttpResponseMessage> GetRetryPolicy(IConfiguration configuration)
    {
        var retryCount = configuration.GetValue<int>("ExternalServices:NhiRegistry:RetryCount", 2);
        
        return HttpPolicyExtensions
            .HandleTransientHttpError()
            .Or<TaskCanceledException>()
            .WaitAndRetryAsync(
                retryCount,
                retryAttempt => TimeSpan.FromSeconds(Math.Pow(2, retryAttempt)));
    }
}
