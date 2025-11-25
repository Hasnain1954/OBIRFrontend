namespace OBIRClientManagementEntity.DTOs;

/// <summary>
/// DTO for creating a new client
/// </summary>
public class CreateClientDto
{
    public string NHI { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string? MiddleName { get; set; }
    public string LastName { get; set; } = string.Empty;
    public string? PreferredName { get; set; }
    public DateTime DateOfBirth { get; set; }
    public string? Gender { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public Guid OrganizationId { get; set; }
    public List<CreateClientAddressDto> Addresses { get; set; } = new();
}
