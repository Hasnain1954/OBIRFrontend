using Microsoft.EntityFrameworkCore;
using OBIRClientManagementEntity.Models;

namespace OBIRClientManagementInfrastructure.Persistence;

/// <summary>
/// Entity Framework Core DbContext for Client Management module
/// </summary>
public class ClientDbContext : DbContext
{
    public ClientDbContext(DbContextOptions<ClientDbContext> options) : base(options)
    {
    }

    public DbSet<Client> Clients { get; set; } = null!;
    public DbSet<ClientStatusLookup> ClientStatuses { get; set; } = null!;
    public DbSet<ClientAddress> ClientAddresses { get; set; } = null!;
    public DbSet<Country> Countries { get; set; } = null!;
    public DbSet<ClientTransfer> ClientTransfers { get; set; } = null!;
    public DbSet<ClientTransferApprovalStatus> ClientTransferApprovalStatuses { get; set; } = null!;
    public DbSet<ClientNote> ClientNotes { get; set; } = null!;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Set default schema
        modelBuilder.HasDefaultSchema("Client");

        // Configure Client entity
        modelBuilder.Entity<Client>(entity =>
        {
            entity.ToTable("tblClient", t => 
                t.HasCheckConstraint("CK_tblClient_NHI", "NHI LIKE '[A-Z][A-Z][A-Z][0-9][0-9][0-9][0-9]'"));
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasDefaultValueSql("NEWID()");
            
            entity.Property(e => e.NHI).IsRequired().HasMaxLength(7);
            entity.HasIndex(e => e.NHI).IsUnique();
            
            entity.Property(e => e.FirstName).IsRequired().HasMaxLength(100);
            entity.Property(e => e.MiddleName).HasMaxLength(100);
            entity.Property(e => e.LastName).IsRequired().HasMaxLength(100);
            entity.Property(e => e.PreferredName).HasMaxLength(100);
            entity.Property(e => e.Gender).HasMaxLength(50);
            entity.Property(e => e.Email).HasMaxLength(255);
            entity.Property(e => e.Phone).HasMaxLength(20);
            
            entity.Property(e => e.OrganizationId).IsRequired();
            entity.Property(e => e.StatusId).IsRequired();
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("SYSUTCDATETIME()");
            entity.Property(e => e.IsActive).HasDefaultValue(true);
            entity.Property(e => e.IsDeleted).HasDefaultValue(false);
            
            entity.HasIndex(e => e.OrganizationId);
            entity.HasIndex(e => e.StatusId);
            entity.HasIndex(e => e.CreatedAt);
            
            // Relationships
            entity.HasOne(e => e.Status)
                .WithMany(s => s.Clients)
                .HasForeignKey(e => e.StatusId)
                .OnDelete(DeleteBehavior.Restrict);
                
            entity.HasMany(e => e.Addresses)
                .WithOne(a => a.Client)
                .HasForeignKey(a => a.ClientId)
                .OnDelete(DeleteBehavior.Cascade);
                
            entity.HasMany(e => e.Transfers)
                .WithOne(t => t.Client)
                .HasForeignKey(t => t.ClientId)
                .OnDelete(DeleteBehavior.Cascade);
                
            entity.HasMany(e => e.Notes)
                .WithOne(n => n.Client)
                .HasForeignKey(n => n.ClientId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Configure ClientStatusLookup entity
        modelBuilder.Entity<ClientStatusLookup>(entity =>
        {
            entity.ToTable("tblClientStatus");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasDefaultValueSql("NEWID()");
            
            entity.Property(e => e.StatusName).IsRequired().HasMaxLength(50);
            entity.HasIndex(e => e.StatusName).IsUnique();
            entity.Property(e => e.Description).HasMaxLength(255);
            entity.Property(e => e.IsActive).HasDefaultValue(true);
            
            // Seed data
            entity.HasData(
                new ClientStatusLookup { Id = Guid.Parse("00000000-0000-0000-0000-000000000001"), StatusName = "Active", Description = "Client is actively enrolled" },
                new ClientStatusLookup { Id = Guid.Parse("00000000-0000-0000-0000-000000000002"), StatusName = "Transferred", Description = "Client has been transferred to another organization" },
                new ClientStatusLookup { Id = Guid.Parse("00000000-0000-0000-0000-000000000003"), StatusName = "Archived", Description = "Client record is archived" }
            );
        });

        // Configure ClientAddress entity
        modelBuilder.Entity<ClientAddress>(entity =>
        {
            entity.ToTable("tblClientAddress");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasDefaultValueSql("NEWID()");
            
            entity.Property(e => e.AddressLine1).IsRequired().HasMaxLength(255);
            entity.Property(e => e.AddressLine2).HasMaxLength(255);
            entity.Property(e => e.City).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Region).HasMaxLength(100);
            entity.Property(e => e.PostalCode).HasMaxLength(10);
            entity.Property(e => e.IsPrimary).HasDefaultValue(true);
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("SYSUTCDATETIME()");
            entity.Property(e => e.IsActive).HasDefaultValue(true);
            entity.Property(e => e.IsDeleted).HasDefaultValue(false);
            
            entity.HasIndex(e => e.ClientId);
            entity.HasIndex(e => new { e.ClientId, e.IsPrimary });
            entity.HasIndex(e => e.CountryId);
            
            // Relationships
            entity.HasOne(e => e.Country)
                .WithMany(c => c.Addresses)
                .HasForeignKey(e => e.CountryId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // Configure Country entity
        modelBuilder.Entity<Country>(entity =>
        {
            entity.ToTable("tblCountry");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasDefaultValueSql("NEWID()");
            
            entity.Property(e => e.CountryName).IsRequired().HasMaxLength(100);
            entity.HasIndex(e => e.CountryName).IsUnique();
            entity.Property(e => e.CountryCode).IsRequired().HasMaxLength(2);
            entity.HasIndex(e => e.CountryCode).IsUnique();
            entity.Property(e => e.IsActive).HasDefaultValue(true);
            
            // Seed data
            entity.HasData(
                new Country { Id = Guid.Parse("00000000-0000-0000-0000-000000000011"), CountryName = "New Zealand", CountryCode = "NZ" },
                new Country { Id = Guid.Parse("00000000-0000-0000-0000-000000000012"), CountryName = "Australia", CountryCode = "AU" },
                new Country { Id = Guid.Parse("00000000-0000-0000-0000-000000000013"), CountryName = "Samoa", CountryCode = "WS" },
                new Country { Id = Guid.Parse("00000000-0000-0000-0000-000000000014"), CountryName = "Tonga", CountryCode = "TO" },
                new Country { Id = Guid.Parse("00000000-0000-0000-0000-000000000015"), CountryName = "Fiji", CountryCode = "FJ" }
            );
        });

        // Configure ClientTransfer entity
        modelBuilder.Entity<ClientTransfer>(entity =>
        {
            entity.ToTable("tblClientTransfer");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasDefaultValueSql("NEWID()");
            
            entity.Property(e => e.Reason).HasMaxLength(1000);
            entity.Property(e => e.AssessmentHistoryIncluded).HasDefaultValue(true);
            entity.Property(e => e.TransferDate).HasDefaultValueSql("SYSUTCDATETIME()");
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("SYSUTCDATETIME()");
            entity.Property(e => e.IsActive).HasDefaultValue(true);
            entity.Property(e => e.IsDeleted).HasDefaultValue(false);
            
            entity.HasIndex(e => e.ClientId);
            entity.HasIndex(e => e.FromOrganizationId);
            entity.HasIndex(e => e.ToOrganizationId);
            entity.HasIndex(e => e.ApprovalStatusId);
            
            // Relationships
            entity.HasOne(e => e.ApprovalStatus)
                .WithMany(s => s.Transfers)
                .HasForeignKey(e => e.ApprovalStatusId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // Configure ClientTransferApprovalStatus entity
        modelBuilder.Entity<ClientTransferApprovalStatus>(entity =>
        {
            entity.ToTable("tblClientTransferApprovalStatus");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasDefaultValueSql("NEWID()");
            
            entity.Property(e => e.StatusName).IsRequired().HasMaxLength(50);
            entity.HasIndex(e => e.StatusName).IsUnique();
            entity.Property(e => e.Description).HasMaxLength(255);
            entity.Property(e => e.IsActive).HasDefaultValue(true);
            
            // Seed data
            entity.HasData(
                new ClientTransferApprovalStatus { Id = Guid.Parse("00000000-0000-0000-0000-000000000021"), StatusName = "Pending", Description = "Transfer is awaiting approval" },
                new ClientTransferApprovalStatus { Id = Guid.Parse("00000000-0000-0000-0000-000000000022"), StatusName = "Approved", Description = "Transfer has been approved" },
                new ClientTransferApprovalStatus { Id = Guid.Parse("00000000-0000-0000-0000-000000000023"), StatusName = "Rejected", Description = "Transfer has been rejected" }
            );
        });

        // Configure ClientNote entity
        modelBuilder.Entity<ClientNote>(entity =>
        {
            entity.ToTable("tblClientNote");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasDefaultValueSql("NEWID()");
            
            entity.Property(e => e.NoteText).IsRequired();
            entity.Property(e => e.NoteType).HasMaxLength(50);
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("SYSUTCDATETIME()");
            entity.Property(e => e.IsActive).HasDefaultValue(true);
            entity.Property(e => e.IsDeleted).HasDefaultValue(false);
            
            entity.HasIndex(e => e.ClientId);
        });
    }
}
