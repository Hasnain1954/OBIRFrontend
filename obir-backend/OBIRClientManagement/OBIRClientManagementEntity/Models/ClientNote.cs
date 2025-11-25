namespace OBIRClientManagementEntity.Models;

/// <summary>
/// Client note entity - stores notes/comments about clients
/// </summary>
public class ClientNote
{
    public Guid Id { get; set; }
    public Guid ClientId { get; set; }
    public string NoteText { get; set; } = string.Empty;
    public string? NoteType { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public Guid? CreatedBy { get; set; }
    public DateTimeOffset? UpdatedAt { get; set; }
    public Guid? UpdatedBy { get; set; }
    public bool IsActive { get; set; } = true;
    public bool IsDeleted { get; set; } = false;
    
    // Navigation properties
    public virtual Client? Client { get; set; }
}
