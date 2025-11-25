namespace OBIRClientManagementEntity.DTOs;

/// <summary>
/// DTO for NHI validation response
/// </summary>
public class ValidateNhiResponseDto
{
    public string NHI { get; set; } = string.Empty;
    public bool IsValid { get; set; }
    public bool ExistsInObir { get; set; }
    public string Message { get; set; } = string.Empty;
}
