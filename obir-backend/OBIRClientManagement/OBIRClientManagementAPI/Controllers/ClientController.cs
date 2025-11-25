using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OBIRClientManagementBL.Services.Features.Client;
using OBIRClientManagementEntity.Common;
using OBIRClientManagementEntity.DTOs;

namespace OBIRClientManagementAPI.Controllers;

/// <summary>
/// Client Management API Controller
/// </summary>
[ApiController]
[Route("api/v1/clients")]
[Authorize]
public class ClientController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly ILogger<ClientController> _logger;

    public ClientController(IMediator mediator, ILogger<ClientController> logger)
    {
        _mediator = mediator;
        _logger = logger;
    }

    /// <summary>
    /// Validate NHI number via NHI Registry
    /// </summary>
    [HttpPost("validate-nhi")]
    [ProducesResponseType(typeof(ValidateNhiResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> ValidateNhi([FromBody] ValidateNhiRequestDto request, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new ValidateNhiCommand(request), cancellationToken);

        if (!result.IsSuccess)
            return BadRequest(new { errors = result.Errors });

        return Ok(result.Value);
    }

    /// <summary>
    /// Create a new client
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(ClientDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> CreateClient([FromBody] CreateClientDto dto, CancellationToken cancellationToken)
    {
        var tier = User.FindFirst("tier")?.Value;
        var userId = GetUserId();
        var orgId = GetOrganizationId();

        // Authorization: Tier 2A, 3, 4, 6 can create
        if (!Constants.Tiers.CreatePermissions.Contains(tier))
            return Forbid();

        var result = await _mediator.Send(new CreateClientCommand(dto, userId, orgId), cancellationToken);

        if (!result.IsSuccess)
        {
            if (result.Error.Contains("already exists"))
                return Conflict(new { message = result.Error, errors = result.Errors });
            
            return BadRequest(new { message = result.Error, errors = result.Errors });
        }

        return CreatedAtAction(nameof(GetClientById), new { id = result.Value!.Id }, result.Value);
    }

    /// <summary>
    /// Get client by ID
    /// </summary>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(ClientDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetClientById(Guid id, CancellationToken cancellationToken)
    {
        var tier = User.FindFirst("tier")?.Value;
        var orgId = GetOrganizationId();
        var isAdminOrAuditor = Constants.Tiers.CrossOrgViewPermissions.Contains(tier);

        var result = await _mediator.Send(
            new GetClientByIdQuery(id, isAdminOrAuditor ? null : orgId, isAdminOrAuditor),
            cancellationToken);

        if (!result.IsSuccess)
        {
            if (result.Error == "Client not found")
                return NotFound(new { message = result.Error });
            
            if (result.Error.Contains("Access denied"))
                return Forbid();
            
            return BadRequest(new { message = result.Error });
        }

        return Ok(result.Value);
    }

    /// <summary>
    /// Search/list clients with pagination and filters
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(PaginatedResultDto<ClientDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> SearchClients(
        [FromQuery] Guid? organizationId,
        [FromQuery] string? status,
        [FromQuery] string? searchTerm,
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken cancellationToken = default)
    {
        var tier = User.FindFirst("tier")?.Value;
        var orgId = GetOrganizationId();
        var isAdminOrAuditor = Constants.Tiers.CrossOrgViewPermissions.Contains(tier);

        var result = await _mediator.Send(
            new SearchClientsQuery(
                organizationId,
                status,
                searchTerm,
                pageNumber,
                pageSize,
                orgId,
                isAdminOrAuditor),
            cancellationToken);

        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    /// <summary>
    /// Update an existing client
    /// </summary>
    [HttpPut("{id}")]
    [ProducesResponseType(typeof(ClientDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateClient(Guid id, [FromBody] UpdateClientDto dto, CancellationToken cancellationToken)
    {
        var tier = User.FindFirst("tier")?.Value;
        var userId = GetUserId();
        var orgId = GetOrganizationId();

        // Authorization: Tier 3, 4, 6 can update
        if (!Constants.Tiers.UpdatePermissions.Contains(tier))
            return Forbid();

        var isAdminOrManager = Constants.Tiers.CrossOrgViewPermissions.Contains(tier);

        var result = await _mediator.Send(
            new UpdateClientCommand(id, dto, userId, orgId, isAdminOrManager),
            cancellationToken);

        if (!result.IsSuccess)
        {
            if (result.Error == "Client not found")
                return NotFound(new { message = result.Error });
            
            if (result.Error.Contains("Access denied"))
                return Forbid();
            
            return BadRequest(new { message = result.Error, errors = result.Errors });
        }

        return Ok(result.Value);
    }

    /// <summary>
    /// Delete (archive) a client
    /// </summary>
    [HttpDelete("{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteClient(Guid id, CancellationToken cancellationToken)
    {
        var tier = User.FindFirst("tier")?.Value;
        var userId = GetUserId();
        var orgId = GetOrganizationId();

        // Authorization: Tier 4, 5, 6 can delete
        if (!Constants.Tiers.DeletePermissions.Contains(tier))
            return Forbid();

        var isAdmin = Constants.Tiers.CrossOrgViewPermissions.Contains(tier);

        var result = await _mediator.Send(
            new DeleteClientCommand(id, userId, orgId, isAdmin),
            cancellationToken);

        if (!result.IsSuccess)
        {
            if (result.Error == "Client not found")
                return NotFound(new { message = result.Error });
            
            if (result.Error.Contains("Access denied"))
                return Forbid();
            
            return BadRequest(new { message = result.Error });
        }

        return NoContent();
    }

    /// <summary>
    /// Cross-organization client lookup (privacy-protected: returns NHI + org name only)
    /// </summary>
    [HttpGet("lookup-cross-org")]
    [ProducesResponseType(typeof(CrossOrgLookupDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> CrossOrgLookup([FromQuery] string nhi, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(nhi))
            return BadRequest(new { message = "NHI is required" });

        var result = await _mediator.Send(new CrossOrgLookupQuery(nhi), cancellationToken);

        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    #region Helper Methods

    private Guid GetUserId()
    {
        var userIdClaim = User.FindFirst("sub")?.Value ?? User.FindFirst("user_id")?.Value;
        return Guid.TryParse(userIdClaim, out var userId) ? userId : Guid.Empty;
    }

    private Guid GetOrganizationId()
    {
        var orgIdClaim = User.FindFirst("org_id")?.Value ?? User.FindFirst("organization_id")?.Value;
        return Guid.TryParse(orgIdClaim, out var orgId) ? orgId : Guid.Empty;
    }

    #endregion
}
