namespace OBIRClientManagementEntity.DTOs;

/// <summary>
/// DTO for NHI Registry validation result
/// </summary>
public class NhiValidationResult
{
    public bool IsValid { get; set; }
    public string Message { get; set; } = string.Empty;
    public string? NHI { get; set; }
}
