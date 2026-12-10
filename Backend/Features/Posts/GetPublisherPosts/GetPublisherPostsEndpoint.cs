using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PrjA.Infrastructure;

namespace PrjA.Features.Posts.GetPublisherPosts;

[ApiController]
[AllowAnonymous]
[Route("/api")]
public class GetPublisherPostsEndpoint : ControllerBase
{
    private readonly GetPublisherPostsHandler _handler;

    public GetPublisherPostsEndpoint(GetPublisherPostsHandler handler)
    {
        _handler = handler;
    }

    [HttpGet("users/{userId}/posts")]
    public async Task<ActionResult<GetPublisherPostsResponse>> GetUserPosts(
        [FromRoute] string userId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var viewerUserId = GetOptionalViewerId();
        var response = await _handler.HandleUserPostsAsync(userId, viewerUserId, page, pageSize);
        return response.isSuccess ? Ok(response.Value) : response.ToProblemDetails(this);
    }

    [HttpGet("bands/{bandId:guid}/posts")]
    public async Task<ActionResult<GetPublisherPostsResponse>> GetBandPosts(
        [FromRoute] Guid bandId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var viewerUserId = GetOptionalViewerId();
        var response = await _handler.HandleBandPostsAsync(bandId, viewerUserId, page, pageSize);
        return response.isSuccess ? Ok(response.Value) : response.ToProblemDetails(this);
    }

    private string? GetOptionalViewerId()
    {
        if (HttpContext.User.Identity?.IsAuthenticated == true)
        {
            return User.FindFirstValue(ClaimTypes.NameIdentifier);
        }

        return null;
    }
}
