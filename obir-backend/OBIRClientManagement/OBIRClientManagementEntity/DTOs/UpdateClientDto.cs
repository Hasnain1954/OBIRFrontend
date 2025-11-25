namespace OBIRClientManagementEntity.DTOs;

/// <summary>
/// DTO for updating an existing client
/// </summary>
public class UpdateClientDto
{
    public string? FirstName { get; set; }
    public string? MiddleName { get; set; }
    public string? LastName { get; set; }
    public string? PreferredName { get; set; }
    public string? Gender { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public List<CreateClientAddressDto>? Addresses { get; set; }
}
