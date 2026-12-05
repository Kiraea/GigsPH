using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PrjA.Infrastructure;

namespace PrjA.Features.MusicListings.GetMyMusicListings;

[ApiController]
[Authorize]
[Route("/api/music-listings")]
public class GetMyMusicListingsEndpoint : ControllerBase
{
    private readonly GetMyMusicListingsHandler _handler;

    public GetMyMusicListingsEndpoint(GetMyMusicListingsHandler handler)
    {
        _handler = handler;
    }

    [HttpGet("me")]
    public async Task<ActionResult<GetMyMusicListingsResponse>> GetMyMusicListings()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var response = await _handler.HandleAsync(userId);
        return response.isSuccess ? Ok(response.Value) : response.ToProblemDetails(this);
    }
}
