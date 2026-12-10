using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PrjA.Common;
using PrjA.Infrastructure;

namespace PrjA.Features.MusicListings.CancelMusicListing;



[ApiController]
[Authorize]
[Route("/api/music-listings")]

public class CancelMusicListingEndpoint : ControllerBase
{

    private readonly CancelMusicListingHandler _handler;
    public CancelMusicListingEndpoint(CancelMusicListingHandler handler)
    {
        _handler = handler;
    }



    [HttpPost("{musicListingId:guid}/cancel")]
    public async Task<ActionResult<CancelMusicListingResponse>> CancelMusicListing([FromRoute] Guid musicListingId)
    {
        var userId = HttpContext.User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (userId == null)
        {
            return Unauthorized();
            
        }

        if (musicListingId == Guid.Empty)
        {
            ModelState.AddModelError(nameof(musicListingId), "Music Listing Id does not exist");
        }

        if (!ModelState.IsValid)
        {
            return ValidationProblem(ModelState);
        }

        var response = await _handler.HandleAsync(userId, musicListingId);


        return response.isSuccess ? Ok(response.Value) : response.ToProblemDetails(this);
        




    }
    
}