namespace OBIRClientManagementEntity.Models;

/// <summary>
/// Client status lookup table entity
/// </summary>
public class ClientStatusLookup
{
    public Guid Id { get; set; }
    public string StatusName { get; set; } = string.Empty;
    public string? Description { get; set; }
    public bool IsActive { get; set; } = true;
    
    // Navigation properties
    public virtual ICollection<Client> Clients { get; set; } = new List<Client>();
}
