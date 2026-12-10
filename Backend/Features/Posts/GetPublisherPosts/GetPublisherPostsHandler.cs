using Microsoft.EntityFrameworkCore;
using PrjA.Common;
using PrjA.Domain.Entities;
using PrjA.Features.Genres;
using PrjA.Features.Instruments;
using PrjA.Features.Posts.GetPublicPosts;
using PrjA.Infrastructure;

namespace PrjA.Features.Posts.GetPublisherPosts;

public class GetPublisherPostsHandler
{
    private readonly AppDbContext _dbContext;
    private readonly string _mediaBaseUrl;

    public GetPublisherPostsHandler(AppDbContext dbContext, IConfiguration configuration)
    {
        _dbContext = dbContext;

        var mediaBaseUrl = configuration["Media:BaseUrl"];
        if (!Uri.TryCreate(mediaBaseUrl, UriKind.Absolute, out var uri) ||
            (uri.Scheme != Uri.UriSchemeHttp &&
             uri.Scheme != Uri.UriSchemeHttps))
        {
            throw new InvalidOperationException(
                "Media:BaseUrl must be an absolute HTTP or HTTPS URL.");
        }

        _mediaBaseUrl = mediaBaseUrl!.TrimEnd('/');
    }

    public async Task<Result<GetPublisherPostsResponse>> HandleUserPostsAsync(
        string targetUserId,
        string? viewerUserId,
        int page,
        int pageSize)
    {
        var userExists = await _dbContext.Users
            .AsNoTracking()
            .AnyAsync(u => u.Id == targetUserId && u.IsOnboarded);

        if (!userExists)
        {
            return Result<GetPublisherPostsResponse>.Failure(new Error
            {
                Code = "User.NotFound",
                Message = "User not found.",
                Type = ErrorType.NotFound,
            });
        }

        // Only personal posts (BandId == null). Never query CreatedByUserId so band posts stay attributed to the band.
        var query = _dbContext.Posts
            .AsNoTracking()
            .Where(p => p.UserId == targetUserId && p.BandId == null);

        var response = await QueryPostsAsync(query, viewerUserId, page, pageSize);
        return Result<GetPublisherPostsResponse>.Success(response);
    }

    public async Task<Result<GetPublisherPostsResponse>> HandleBandPostsAsync(
        Guid bandId,
        string? viewerUserId,
        int page,
        int pageSize)
    {
        var bandExists = await _dbContext.Bands
            .AsNoTracking()
            .AnyAsync(b => b.Id == bandId);

        if (!bandExists)
        {
            return Result<GetPublisherPostsResponse>.Failure(new Error
            {
                Code = "Band.NotFound",
                Message = "Band not found.",
                Type = ErrorType.NotFound,
            });
        }

        var query = _dbContext.Posts
            .AsNoTracking()
            .Where(p => p.BandId == bandId);

        var response = await QueryPostsAsync(query, viewerUserId, page, pageSize);
        return Result<GetPublisherPostsResponse>.Success(response);
    }

    private async Task<GetPublisherPostsResponse> QueryPostsAsync(
        IQueryable<Post> query,
        string? viewerUserId,
        int page,
        int pageSize)
    {
        var safePage = page < 1 ? 1 : page;
        var safePageSize = pageSize < 1 ? 10 : Math.Min(pageSize, 50);
        var mediaBaseUrl = _mediaBaseUrl;

        var items = await query
            .OrderByDescending(p => p.CreatedAt)
            .ThenByDescending(p => p.Id)
            .Skip((safePage - 1) * safePageSize)
            .Take(safePageSize + 1)
            .Select(p => new PostDto
            {
                Id = p.Id,
                Title = p.Title,
                Description = p.Description,
                BandId = p.BandId,
                UserId = p.UserId,
                PublisherName = p.BandId != null
                    ? p.Band!.Name
                    : (p.User!.DisplayName ?? p.User.UserName ?? "Musician"),
                LikedCount = p.Likes.Count,
                IsLiked = viewerUserId != null && p.Likes.Any(l => l.UserId == viewerUserId),
                Genres = p.Genres
                    .OrderBy(g => g.Name)
                    .Select(g => new GenreDto
                    {
                        Id = g.Id,
                        Name = g.Name,
                    })
                    .ToList(),
                Instruments = p.Instruments
                    .OrderBy(i => i.Name)
                    .Select(i => new InstrumentDto
                    {
                        Id = i.Id,
                        Name = i.Name,
                    })
                    .ToList(),
                Media = p.MediaUploads
                    .OrderBy(mu => mu.CreatedAt)
                    .Select(mu => new PostMediaDto
                    {
                        Id = mu.Id,
                        ContentType = mu.ContentType,
                        Url = mediaBaseUrl + "/" + mu.ObjectKey,
                    })
                    .ToList(),
                CreatedAt = p.CreatedAt,
            })
            .ToListAsync();

        var hasMore = items.Count > safePageSize;
        if (hasMore)
        {
            items.RemoveAt(items.Count - 1);
        }

        return new GetPublisherPostsResponse
        {
            Posts = items,
            Page = safePage,
            PageSize = safePageSize,
            HasMore = hasMore,
        };
    }
}
