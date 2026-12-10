using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using PrjA.Common;
using PrjA.Domain.Entities;
using PrjA.Infrastructure;

namespace PrjA.Features.MusicListings.DeleteMusicListing;

public class DeleteMusicListingHandler
{
    private readonly AppDbContext _dbContext;
    private readonly UserManager<AppUser> _userManager;

    public DeleteMusicListingHandler(AppDbContext dbContext, UserManager<AppUser> userManager)
    {
        _dbContext = dbContext;
        _userManager = userManager;
    }

    public async Task<Result<DeleteMusicListingResponse>> HandleAsync(
        Guid musicListingId,
        string userId)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user == null)
        {
            return Result<DeleteMusicListingResponse>.Failure(new Error
            {
                Code = "User.NotFound",
                Message = "User not found.",
                Type = ErrorType.NotFound,
            });
        }

        var musicListing = await _dbContext.MusicListings.FirstOrDefaultAsync(x => x.Id == musicListingId);

        if (musicListing == null)
        {
            return Result<DeleteMusicListingResponse>.Failure(new Error
            {
                Code = "MusicListing.NotFound",
                Message = "Music listing not found.",
                Type = ErrorType.NotFound,
            });
        }

        if (musicListing.UserId != user.Id)
        {
            return Result<DeleteMusicListingResponse>.Failure(new Error
            {
                Code = "MusicListing.Forbidden",
                Message = "Only the listing owner can delete this listing.",
                Type = ErrorType.Forbidden,
            });
        }

        var hasApplication = await _dbContext.MusicListingApplications
            .AnyAsync(mla => mla.MusicListingSlot != null && mla.MusicListingSlot.MusicListingId == musicListingId);

        if (hasApplication)
        {
            return Result<DeleteMusicListingResponse>.Failure(new Error
            {
                Code = "MusicListing.CannotDelete",
                Message = "Listing has applications, cancel instead.",
                Type = ErrorType.BadRequest,
            });
        }

        _dbContext.MusicListings.Remove(musicListing);

        await _dbContext.SaveChangesAsync();

        return Result<DeleteMusicListingResponse>.Success(new DeleteMusicListingResponse
        {
            MusicListingId = musicListingId,
        });
    }
}
