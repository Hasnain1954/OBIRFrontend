namespace OBIRClientManagementEntity.Interfaces;

/// <summary>
/// Interface for publishing domain events to Azure Service Bus
/// </summary>
public interface IEventPublisher
{
    Task PublishAsync<T>(T eventMessage, CancellationToken cancellationToken = default) where T : class;
}
