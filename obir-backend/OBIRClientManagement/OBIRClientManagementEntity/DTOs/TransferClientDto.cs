namespace OBIRClientManagementEntity.DTOs;

/// <summary>
/// DTO for transferring a client between organizations
/// </summary>
public class TransferClientDto
{
    public Guid ClientId { get; set; }
    public Guid ToOrganizationId { get; set; }
    public string? Reason { get; set; }
    public bool AssessmentHistoryIncluded { get; set; } = true;
}
