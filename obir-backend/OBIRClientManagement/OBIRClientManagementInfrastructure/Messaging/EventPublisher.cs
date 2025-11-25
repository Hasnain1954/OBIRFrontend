using System.Text.Json;
using Azure.Messaging.ServiceBus;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using OBIRClientManagementEntity.Interfaces;

namespace OBIRClientManagementInfrastructure.Messaging;

/// <summary>
/// Azure Service Bus event publisher implementation
/// </summary>
public class EventPublisher : IEventPublisher, IAsyncDisposable
{
    private readonly ServiceBusClient _client;
    private readonly ServiceBusSender _sender;
    private readonly ILogger<EventPublisher> _logger;
    private readonly string _topicName;

    public EventPublisher(
        IConfiguration configuration,
        ILogger<EventPublisher> logger)
    {
        _logger = logger;
        
        var connectionString = configuration["AzureServiceBus:ConnectionString"]
            ?? throw new InvalidOperationException("Azure Service Bus connection string not configured");
        
        _topicName = configuration["AzureServiceBus:TopicName"] ?? "obir-events";
        
        _client = new ServiceBusClient(connectionString);
        _sender = _client.CreateSender(_topicName);
        
        _logger.LogInformation("Event publisher initialized for topic: {TopicName}", _topicName);
    }

    public async Task PublishAsync<T>(T eventMessage, CancellationToken cancellationToken = default) where T : class
    {
        try
        {
            var messageBody = JsonSerializer.Serialize(eventMessage);
            var serviceBusMessage = new ServiceBusMessage(messageBody)
            {
                ContentType = "application/json",
                Subject = typeof(T).Name,
                MessageId = Guid.NewGuid().ToString()
            };

            await _sender.SendMessageAsync(serviceBusMessage, cancellationToken);
            
            _logger.LogInformation(
                "Published event {EventType} to topic {TopicName} with MessageId {MessageId}",
                typeof(T).Name,
                _topicName,
                serviceBusMessage.MessageId
            );
        }
        catch (ServiceBusException ex)
        {
            _logger.LogError(
                ex,
                "Service Bus error publishing event {EventType} to topic {TopicName}",
                typeof(T).Name,
                _topicName
            );
            throw;
        }
        catch (Exception ex)
        {
            _logger.LogError(
                ex,
                "Unexpected error publishing event {EventType} to topic {TopicName}",
                typeof(T).Name,
                _topicName
            );
            throw;
        }
    }

    public async ValueTask DisposeAsync()
    {
        try
        {
            await _sender.DisposeAsync();
            await _client.DisposeAsync();
            _logger.LogInformation("Event publisher disposed");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error disposing event publisher");
        }
    }
}
