using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PrjA.Infrastructure;

namespace PrjA.Features.MusicListings.GetMusicListings;

[ApiController]
[AllowAnonymous]
[Route("/api/music-listings")]
public class GetMusicListingsEndpoint : ControllerBase
{
    private readonly GetMusicListingsHandler _handler;

    public GetMusicListingsEndpoint(GetMusicListingsHandler handler)
    {
        _handler = handler;
    }

    [HttpGet]
    public async Task<ActionResult<GetMusicListingsResponse>> GetMusicListings(
        [FromQuery] Guid? genreId,
        [FromQuery] Guid? instrumentId,
        [FromQuery] string? city,
        [FromQuery] DateTime? startsAfter,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var response = await _handler.HandleAsync(genreId, instrumentId, city, startsAfter, page, pageSize);
        return response.isSuccess ? Ok(response.Value) : response.ToProblemDetails(this);
    }
}
