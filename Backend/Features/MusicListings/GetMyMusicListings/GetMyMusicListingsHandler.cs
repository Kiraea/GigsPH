using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using PrjA.Common;
using PrjA.Domain.Entities;
using PrjA.Features.Genres;
using PrjA.Features.Instruments;
using PrjA.Infrastructure;

namespace PrjA.Features.MusicListings.GetMyMusicListings;

public class GetMyMusicListingsHandler
{
    private readonly AppDbContext _dbContext;
    private readonly UserManager<AppUser> _userManager;

    public GetMyMusicListingsHandler(AppDbContext dbContext, UserManager<AppUser> userManager)
    {
        _dbContext = dbContext;
        _userManager = userManager;
    }

    public async Task<Result<GetMyMusicListingsResponse>> HandleAsync(string userId)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user == null)
        {
            return Result<GetMyMusicListingsResponse>.Failure(new Error
            {
                Code = "User.NotFound",
                Message = "User not found",
                Type = ErrorType.NotFound,
            });
        }

        var listings = await _dbContext.MusicListings
            .AsNoTracking()
            .Where(ml => ml.UserId == user.Id)
            .OrderByDescending(ml => ml.CreatedAt)
            .ThenBy(ml => ml.Id)
            .Select(ml => new MyMusicListingDto
            {
                Id = ml.Id,
                Title = ml.Title,
                Description = ml.Description,
                Genre = ml.Genre == null
                    ? null
                    : new GenreDto
                    {
                        Id = ml.Genre.Id,
                        Name = ml.Genre.Name,
                    },
                City = ml.City,
                StartsAt = ml.StartsAt,
                EndsAt = ml.EndsAt,
                ExpiresAt = ml.ExpiresAt,
                CreatedAt = ml.CreatedAt,
                CancelledAt = ml.CancelledAt,
                HasApplications = ml.Slots.Any(mls => mls.Applications.Count != 0),
                PendingApplicationCount = ml.Slots
                    .SelectMany(s => s.Applications)
                    .Count(a => a.Status == MusicListingApplicationStatus.Pending),
                Slots = ml.Slots.Select(mls => new MusicListingSlotDto
                {
                    Id = mls.Id,
                    Instrument = new InstrumentDto
                    {
                        Id = mls.InstrumentId,
                        Name = mls.Instrument != null ? mls.Instrument.Name : "Unknown",
                    },
                    IsFilled = mls.Applications.Any(mla => mla.Status == MusicListingApplicationStatus.Accepted),
                    Note = mls.Note,
                }).ToList(),
            })
            .ToListAsync();

        return Result<GetMyMusicListingsResponse>.Success(
            new GetMyMusicListingsResponse
            {
                Listings = listings,
            });
    }
}
