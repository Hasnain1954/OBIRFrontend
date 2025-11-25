using OBIRClientManagementEntity.Common;

namespace OBIRClientManagementEntity.Models;

/// <summary>
/// Client domain entity - represents a client in the OBIR system
/// </summary>
public class Client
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
    public Guid OrganizationId { get; set; }
    public Guid StatusId { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public Guid? CreatedBy { get; set; }
    public DateTimeOffset? UpdatedAt { get; set; }
    public Guid? UpdatedBy { get; set; }
    public bool IsActive { get; set; } = true;
    public bool IsDeleted { get; set; } = false;
    
    // Navigation properties
    public virtual ClientStatusLookup? Status { get; set; }
    public virtual ICollection<ClientAddress> Addresses { get; set; } = new List<ClientAddress>();
    public virtual ICollection<ClientTransfer> Transfers { get; set; } = new List<ClientTransfer>();
    public virtual ICollection<ClientNote> Notes { get; set; } = new List<ClientNote>();
}
