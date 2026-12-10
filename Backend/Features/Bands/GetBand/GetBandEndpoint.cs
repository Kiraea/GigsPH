using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PrjA.Infrastructure;

namespace PrjA.Features.Bands.GetBand;

[ApiController]
[AllowAnonymous]
[Route("/api/bands")]
public class GetBandEndpoint : ControllerBase
{
    private readonly GetBandHandler _handler;

    public GetBandEndpoint(GetBandHandler handler)
    {
        _handler = handler;
    }

    [HttpGet("{bandId:guid}")]
    public async Task<ActionResult<GetBandResponse>> GetBand([FromRoute] Guid bandId)
    {
        var response = await _handler.HandleAsync(bandId);
        return response.isSuccess ? Ok(response.Value) : response.ToProblemDetails(this);
    }
}
