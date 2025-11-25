namespace OBIRClientManagementEntity.Models;

/// <summary>
/// Client transfer approval status lookup table entity
/// </summary>
public class ClientTransferApprovalStatus
{
    public Guid Id { get; set; }
    public string StatusName { get; set; } = string.Empty;
    public string? Description { get; set; }
    public bool IsActive { get; set; } = true;
    
    // Navigation properties
    public virtual ICollection<ClientTransfer> Transfers { get; set; } = new List<ClientTransfer>();
}
