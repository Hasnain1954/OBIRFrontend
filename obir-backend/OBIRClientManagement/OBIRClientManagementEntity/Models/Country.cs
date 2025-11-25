namespace OBIRClientManagementEntity.Models;

/// <summary>
/// Country lookup table entity (ISO 3166-1)
/// </summary>
public class Country
{
    public Guid Id { get; set; }
    public string CountryName { get; set; } = string.Empty;
    public string CountryCode { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    
    // Navigation properties
    public virtual ICollection<ClientAddress> Addresses { get; set; } = new List<ClientAddress>();
}
