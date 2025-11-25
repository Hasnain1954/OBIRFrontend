using MediatR;
using Microsoft.Extensions.Logging;
using OBIRClientManagementEntity.Common;
using OBIRClientManagementEntity.DTOs;
using OBIRClientManagementEntity.Interfaces;

namespace OBIRClientManagementBL.Services.Features.Client;

/// <summary>
/// Query for cross-organization client lookup (privacy-protected)
/// Returns only NHI + organization name
/// </summary>
public record CrossOrgLookupQuery(string NHI) : IRequest<Result<CrossOrgLookupDto>>;

/// <summary>
/// Handler for CrossOrgLookupQuery
/// </summary>
public class CrossOrgLookupQueryHandler : IRequestHandler<CrossOrgLookupQuery, Result<CrossOrgLookupDto>>
{
    private readonly IClientQueries _clientQueries;
    private readonly ILogger<CrossOrgLookupQueryHandler> _logger;

    public CrossOrgLookupQueryHandler(
        IClientQueries clientQueries,
        ILogger<CrossOrgLookupQueryHandler> logger)
    {
        _clientQueries = clientQueries;
        _logger = logger;
    }

    public async Task<Result<CrossOrgLookupDto>> Handle(CrossOrgLookupQuery request, CancellationToken cancellationToken)
    {
        try
        {
            var nhi = request.NHI.ToUpper();

            var result = await _clientQueries.CrossOrgLookupAsync(nhi, cancellationToken);

            if (result == null || !result.Exists)
            {
                _logger.LogInformation("Cross-org lookup: NHI {NHI} not found", nhi);
                return Result<CrossOrgLookupDto>.Success(new CrossOrgLookupDto
                {
                    NHI = nhi,
                    Exists = false
                });
            }

            _logger.LogInformation("Cross-org lookup: NHI {NHI} found in organization {OrgName}",
                nhi, result.OrganizationName);

            return Result<CrossOrgLookupDto>.Success(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error performing cross-org lookup for NHI {NHI}", request.NHI);
            return Result<CrossOrgLookupDto>.Failure("An error occurred during cross-organization lookup");
        }
    }
}
