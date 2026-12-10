using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using PrjA.Common;
using PrjA.Domain.Entities;
using PrjA.Features.Genres;
using PrjA.Features.Instruments;
using PrjA.Infrastructure;

namespace PrjA.Features.MusicListings.GetMyMusicListingApplications;

public class GetMyMusicListingApplicationsHandler
{
    private readonly AppDbContext _dbContext;
    private readonly UserManager<AppUser> _userManager;

    public GetMyMusicListingApplicationsHandler(AppDbContext dbContext, UserManager<AppUser> userManager)
    {
        _dbContext = dbContext;
        _userManager = userManager;
    }

    public async Task<Result<GetMyMusicListingApplicationsResponse>> HandleAsync(
        string userId,
        MusicListingApplicationStatus? status)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user == null)
        {
            return Result<GetMyMusicListingApplicationsResponse>.Failure(new Error
            {
                Code = "User.NotFound",
                Message = "User not found",
                Type = ErrorType.NotFound,
            });
        }

        var query = _dbContext.MusicListingApplications
            .AsNoTracking()
            .Where(mla => mla.ApplicantUserId == user.Id
                          && mla.MusicListingSlot != null
                          && mla.MusicListingSlot.MusicListing != null);

        if (status.HasValue)
        {
            query = query.Where(mla => mla.Status == status.Value);
        }

        var applications = await query
            .OrderByDescending(mla => mla.CreatedAt)
            .Select(mla => new MyMusicListingApplicationDto
            {
                ApplicationId = mla.Id,
                MusicListingId = mla.MusicListingSlot!.MusicListingId,
                SlotId = mla.MusicListingSlotId,
                Instrument = new InstrumentDto
                {
                    Id = mla.MusicListingSlot.InstrumentId,
                    Name = mla.MusicListingSlot.Instrument != null
                        ? mla.MusicListingSlot.Instrument.Name
                        : "Unknown",
                },
                Genre = mla.MusicListingSlot.MusicListing!.Genre == null
                    ? null
                    : new GenreDto
                    {
                        Id = mla.MusicListingSlot.MusicListing.Genre.Id,
                        Name = mla.MusicListingSlot.MusicListing.Genre.Name,
                    },
                ListingTitle = mla.MusicListingSlot.MusicListing.Title,
                City = mla.MusicListingSlot.MusicListing.City,
                StartsAt = mla.MusicListingSlot.MusicListing.StartsAt,
                EndsAt = mla.MusicListingSlot.MusicListing.EndsAt,
                Status = mla.Status,
                Note = mla.Note,
                CreatedAt = mla.CreatedAt,
                ListingCancelledAt= mla.MusicListingSlot.MusicListing.CancelledAt,
            })
            .ToListAsync();

        return Result<GetMyMusicListingApplicationsResponse>.Success(
            new GetMyMusicListingApplicationsResponse
            {
                Applications = applications,
            });
    }
}
