namespace OBIRClientManagementEntity.Events;

/// <summary>
/// Event published when a new client is created
/// </summary>
public class ClientCreatedEvent
{
    public Guid ClientId { get; set; }
    public string NHI { get; set; } = string.Empty;
    public Guid OrganizationId { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTimeOffset Timestamp { get; set; } = DateTimeOffset.UtcNow;
}
