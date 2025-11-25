namespace OBIRClientManagementEntity.DTOs;

/// <summary>
/// DTO for cross-organization client lookup response
/// </summary>
public class CrossOrgLookupDto
{
    public string NHI { get; set; } = string.Empty;
    public string? OrganizationName { get; set; }
    public bool Exists { get; set; }
}
