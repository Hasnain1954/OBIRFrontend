namespace OBIRClientManagementEntity.DTOs;

/// <summary>
/// DTO for creating a client address
/// </summary>
public class CreateClientAddressDto
{
    public string AddressLine1 { get; set; } = string.Empty;
    public string? AddressLine2 { get; set; }
    public string City { get; set; } = string.Empty;
    public string? Region { get; set; }
    public string? PostalCode { get; set; }
    public Guid CountryId { get; set; }
    public bool IsPrimary { get; set; } = true;
}
