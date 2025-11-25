namespace OBIRClientManagementEntity.Models;

/// <summary>
/// Client address entity - stores client address information
/// </summary>
public class ClientAddress
{
    public Guid Id { get; set; }
    public Guid ClientId { get; set; }
    public string AddressLine1 { get; set; } = string.Empty;
    public string? AddressLine2 { get; set; }
    public string City { get; set; } = string.Empty;
    public string? Region { get; set; }
    public string? PostalCode { get; set; }
    public Guid CountryId { get; set; }
    public bool IsPrimary { get; set; } = true;
    public DateTimeOffset CreatedAt { get; set; }
    public Guid? CreatedBy { get; set; }
    public DateTimeOffset? UpdatedAt { get; set; }
    public Guid? UpdatedBy { get; set; }
    public bool IsActive { get; set; } = true;
    public bool IsDeleted { get; set; } = false;
    
    // Navigation properties
    public virtual Client? Client { get; set; }
    public virtual Country? Country { get; set; }
}
