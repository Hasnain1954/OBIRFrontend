namespace OBIRClientManagementEntity.Common;

/// <summary>
/// Constants for Client Management module
/// </summary>
public static class Constants
{
    public const string NhiRegexPattern = @"^[A-Z]{3}[0-9]{4}$";
    public const int NhiCacheExpirationHours = 24;
    public const int MaxPageSize = 100;
    public const int DefaultPageSize = 20;
    
    public static class Events
    {
        public const string ClientCreated = "client.created";
        public const string ClientUpdated = "client.updated";
        public const string ClientTransferred = "client.transferred";
        public const string ClientArchived = "client.archived";
        public const string AuditLog = "audit.log";
    }
    
    public static class EventSources
    {
        public const string ClientManagement = "/client-management";
    }
    
    public static class Tiers
    {
        public const string Tier1A = "1A";
        public const string Tier1B = "1B";
        public const string Tier2A = "2A";
        public const string Tier2B = "2B";
        public const string Tier3 = "3";
        public const string Tier4 = "4";
        public const string Tier5 = "5";
        public const string Tier6 = "6";
        
        public static readonly string[] CreatePermissions = { Tier2A, Tier3, Tier4, Tier6 };
        public static readonly string[] UpdatePermissions = { Tier3, Tier4, Tier6 };
        public static readonly string[] DeletePermissions = { Tier4, Tier5, Tier6 };
        public static readonly string[] TransferPermissions = { Tier6 };
        public static readonly string[] CrossOrgViewPermissions = { Tier5, Tier6 };
    }
}
