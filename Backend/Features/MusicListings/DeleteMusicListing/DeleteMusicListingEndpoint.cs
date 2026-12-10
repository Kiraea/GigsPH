using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PrjA.Infrastructure;

namespace PrjA.Features.MusicListings.DeleteMusicListing;

[ApiController]
[Authorize]
[Route("/api/music-listings")]
public class DeleteMusicListingEndpoint : ControllerBase
{
    private readonly DeleteMusicListingHandler _handler;

    public DeleteMusicListingEndpoint(DeleteMusicListingHandler handler)
    {
        _handler = handler;
    }

    [HttpDelete("{musicListingId:guid}")]
    public async Task<ActionResult<DeleteMusicListingResponse>> DeleteMusicListing(
        [FromRoute] Guid musicListingId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        if (musicListingId == Guid.Empty)
        {
            ModelState.AddModelError(nameof(musicListingId), "Music listing ID must not be empty.");
            return ValidationProblem(ModelState);
        }

        var response = await _handler.HandleAsync(musicListingId, userId);
        return response.isSuccess ? Ok(response.Value) : response.ToProblemDetails(this);
    }
}
