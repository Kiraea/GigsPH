using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using PrjA.Common;
using PrjA.Domain.Entities;
using PrjA.Features.Posts.Shared;
using PrjA.Infrastructure;

namespace PrjA.Features.Posts.SetLikeStatusPost;

public class SetLikeStatusPostHandler
{
    private const int LikePoints = 3;

    private readonly AppDbContext _dbContext;
    private readonly UserManager<AppUser> _userManager;

    public SetLikeStatusPostHandler(AppDbContext dbContext, UserManager<AppUser> userManager)
    {
        _dbContext = dbContext;
        _userManager = userManager;
    }

    public async Task<Result<SetLikeStatusPostResponse>> HandleAsync(
        Guid postId, SetLikeStatusPostRequest request, string userId)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user == null)
        {
            return Result<SetLikeStatusPostResponse>.Failure(new Error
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
            return Result<SetLikeStatusPostResponse>.Failure(new Error
            {
                Code = "Post.NotFound",
                Message = "Post not found",
                Type = ErrorType.NotFound,
            });
        }

        var postLike = await _dbContext.PostLikes.FirstOrDefaultAsync(pl => pl.PostId == postId && pl.UserId == userId);

        var scoreDelta = 0;

        if (request.IsLiked == true && postLike == null)
        {
            _dbContext.PostLikes.Add(new PostLike
            {
                PostId = postId,
                UserId = userId,
            });
            scoreDelta = LikePoints;
        }

        if (request.IsLiked == false && postLike != null)
        {
            _dbContext.PostLikes.Remove(postLike);
            scoreDelta = -LikePoints;
        }

        if (scoreDelta != 0)
        {
            await PostScoreUpdater.ApplyAsync(_dbContext, user.Id, post, scoreDelta);
        }

        await _dbContext.SaveChangesAsync();

        return Result<SetLikeStatusPostResponse>.Success(new SetLikeStatusPostResponse()
        {
            isLiked = request.IsLiked,
            postId = postId,
        });
    }
}
