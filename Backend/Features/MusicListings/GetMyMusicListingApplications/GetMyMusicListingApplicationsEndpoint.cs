using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PrjA.Domain.Entities;
using PrjA.Infrastructure;

namespace PrjA.Features.MusicListings.GetMyMusicListingApplications;

[ApiController]
[Authorize]
[Route("/api/music-listings")]
public class GetMyMusicListingApplicationsEndpoint : ControllerBase
{
    private readonly GetMyMusicListingApplicationsHandler _handler;

    public GetMyMusicListingApplicationsEndpoint(GetMyMusicListingApplicationsHandler handler)
    {
        _handler = handler;
    }

    [HttpGet("my-applications")]
    public async Task<ActionResult<GetMyMusicListingApplicationsResponse>> GetMyMusicListingApplications(
        [FromQuery] MusicListingApplicationStatus? status)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        if (status.HasValue && !Enum.IsDefined(status.Value))
        {
            ModelState.AddModelError(nameof(status), "Invalid application status.");
            return ValidationProblem(ModelState);
        }

        var response = await _handler.HandleAsync(userId, status);
        return response.isSuccess ? Ok(response.Value) : response.ToProblemDetails(this);
    }
}
