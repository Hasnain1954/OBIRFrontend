namespace OBIRClientManagementEntity.DTOs;

/// <summary>
/// DTO for client address response
/// </summary>
public class ClientAddressDto
{
    public Guid Id { get; set; }
    public string AddressLine1 { get; set; } = string.Empty;
    public string? AddressLine2 { get; set; }
    public string City { get; set; } = string.Empty;
    public string? Region { get; set; }
    public string? PostalCode { get; set; }
    public Guid CountryId { get; set; }
    public string CountryName { get; set; } = string.Empty;
    public bool IsPrimary { get; set; }
}
