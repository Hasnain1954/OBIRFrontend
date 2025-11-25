namespace OBIRClientManagementEntity.Events;

/// <summary>
/// Event published when a client is archived
/// </summary>
public class ClientArchivedEvent
{
    public Guid ClientId { get; set; }
    public Guid OrganizationId { get; set; }
    public Guid ArchivedBy { get; set; }
    public DateTimeOffset ArchivedAt { get; set; }
    public DateTimeOffset Timestamp { get; set; } = DateTimeOffset.UtcNow;
}
