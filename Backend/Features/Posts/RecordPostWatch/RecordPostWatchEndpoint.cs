using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PrjA.Infrastructure;

namespace PrjA.Features.Posts.RecordPostWatch;

[ApiController]
[Authorize]
[Route("/api/posts")]
public class RecordPostWatchEndpoint : ControllerBase
{
    private readonly RecordPostWatchHandler _handler;

    public RecordPostWatchEndpoint(RecordPostWatchHandler handler)
    {
        _handler = handler;
    }

    [HttpPost("{postId:guid}/watch")]
    public async Task<ActionResult<RecordPostWatchResponse>> RecordPostWatch([FromRoute] Guid postId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var response = await _handler.HandleAsync(postId, userId);
        return response.isSuccess ? Ok(response.Value) : response.ToProblemDetails(this);
    }
}
