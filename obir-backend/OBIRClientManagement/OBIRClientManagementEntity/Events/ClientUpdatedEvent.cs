namespace OBIRClientManagementEntity.Events;

/// <summary>
/// Event published when a client is updated
/// </summary>
public class ClientUpdatedEvent
{
    public Guid ClientId { get; set; }
    public List<string> UpdatedFields { get; set; } = new();
    public Guid OrganizationId { get; set; }
    public DateTimeOffset Timestamp { get; set; } = DateTimeOffset.UtcNow;
}
