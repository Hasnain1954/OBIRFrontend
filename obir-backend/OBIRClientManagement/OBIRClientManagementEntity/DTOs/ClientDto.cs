namespace OBIRClientManagementEntity.DTOs;

/// <summary>
/// DTO for client response
/// </summary>
public class ClientDto
{
    public Guid Id { get; set; }
    public string NHI { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string? MiddleName { get; set; }
    public string LastName { get; set; } = string.Empty;
    public string? PreferredName { get; set; }
    public DateTime DateOfBirth { get; set; }
    public string? Gender { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public List<ClientAddressDto> Addresses { get; set; } = new();
    public string Status { get; set; } = string.Empty;
    public Guid OrganizationId { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset? UpdatedAt { get; set; }
}
