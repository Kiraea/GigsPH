using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using PrjA.Common;
using PrjA.Domain.Entities;
using PrjA.Features.Posts.Shared;
using PrjA.Infrastructure;
using StackExchange.Redis;

namespace PrjA.Features.Posts.RecordPostWatch;

public class RecordPostWatchHandler
{
    private const int WatchPoints = 1;

    private readonly AppDbContext _dbContext;
    private readonly UserManager<AppUser> _userManager;
    private readonly IConnectionMultiplexer _redis;

    public RecordPostWatchHandler(
        AppDbContext dbContext,
        UserManager<AppUser> userManager,
        IConnectionMultiplexer redis)
    {
        _dbContext = dbContext;
        _userManager = userManager;
        _redis = redis;
    }

    public async Task<Result<RecordPostWatchResponse>> HandleAsync(Guid postId, string userId)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user == null)
        {
            return Result<RecordPostWatchResponse>.Failure(new Error
            {
                Code = "User.NotFound",
                Message = "User not found",
                Type = ErrorType.NotFound,
            });
        }

        var post = await _dbContext.Posts
            .AsNoTracking()
            .Include(p => p.Genres)
            .Include(p => p.Instruments)
            .FirstOrDefaultAsync(p => p.Id == postId);

        if (post == null)
        {
            return Result<RecordPostWatchResponse>.Failure(new Error
            {
                Code = "Post.NotFound",
                Message = "Post not found",
                Type = ErrorType.NotFound,
            });
        }

        // Skip scoring a user's own personal post.
        if (post.UserId == user.Id)
        {
            return Result<RecordPostWatchResponse>.Success(new RecordPostWatchResponse
            {
                Recorded = false,
            });
        }

        var db = _redis.GetDatabase();
        var postkey = $"post-watch:{postId}-{userId}";

        var value = await db.StringSetAsync(new RedisKey(postkey), 1, new TimeSpan(24, 0, 0), When.NotExists);
        if (!value)
        {
            return Result<RecordPostWatchResponse>.Success(new RecordPostWatchResponse
            {
                Recorded = false,
            });
        }

        await PostScoreUpdater.ApplyAsync(_dbContext, user.Id, post, WatchPoints);
        await _dbContext.SaveChangesAsync();

        return Result<RecordPostWatchResponse>.Success(new RecordPostWatchResponse
        {
            Recorded = true,
        });
    }
}
