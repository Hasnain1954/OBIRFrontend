namespace OBIRClientManagementEntity.Models;

/// <summary>
/// Client transfer entity - audit trail for client transfers between organizations
/// </summary>
public class ClientTransfer
{
    public Guid Id { get; set; }
    public Guid ClientId { get; set; }
    public Guid FromOrganizationId { get; set; }
    public Guid ToOrganizationId { get; set; }
    public Guid TransferredBy { get; set; }
    public DateTimeOffset TransferDate { get; set; }
    public string? Reason { get; set; }
    public Guid ApprovalStatusId { get; set; }
    public bool AssessmentHistoryIncluded { get; set; } = true;
    public DateTimeOffset CreatedAt { get; set; }
    public Guid? CreatedBy { get; set; }
    public bool IsActive { get; set; } = true;
    public bool IsDeleted { get; set; } = false;
    
    // Navigation properties
    public virtual Client? Client { get; set; }
    public virtual ClientTransferApprovalStatus? ApprovalStatus { get; set; }
}
