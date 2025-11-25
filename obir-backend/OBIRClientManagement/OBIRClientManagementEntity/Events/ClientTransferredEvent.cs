namespace OBIRClientManagementEntity.Events;

/// <summary>
/// Event published when a client is transferred between organizations
/// </summary>
public class ClientTransferredEvent
{
    public Guid ClientId { get; set; }
    public Guid FromOrganizationId { get; set; }
    public Guid ToOrganizationId { get; set; }
    public bool IncludeAssessmentHistory { get; set; }
    public Guid TransferredBy { get; set; }
    public DateTimeOffset TransferDate { get; set; }
    public DateTimeOffset Timestamp { get; set; } = DateTimeOffset.UtcNow;
}
