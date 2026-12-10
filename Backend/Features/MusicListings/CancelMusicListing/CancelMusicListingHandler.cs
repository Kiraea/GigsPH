using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using PrjA.Common;
using PrjA.Domain.Entities;
using PrjA.Infrastructure;

namespace PrjA.Features.MusicListings.CancelMusicListing;

public class CancelMusicListingHandler
{

    private readonly AppDbContext _dbContext;
    private readonly UserManager<AppUser> _userManager;
    public CancelMusicListingHandler(AppDbContext dbContext, UserManager<AppUser> usermanager)
    {
        _userManager = usermanager;
        _dbContext = dbContext;
    }



    public async Task<Result<CancelMusicListingResponse>> HandleAsync(string userId, Guid musicListingId)
    {
        
        var user = await _userManager.FindByIdAsync(userId);

        if (user == null)
        {
            return Result<CancelMusicListingResponse>.Failure(
                new Error
                {
                    Code = "User.Does not Exist",
                    Message = "User does not exist",
                    Type = ErrorType.NotFound
                });
        }
        
        var musicListing = await _dbContext.MusicListings.FirstOrDefaultAsync(ml => ml.Id == musicListingId );
        

        if (musicListing == null)
        {
            return Result<CancelMusicListingResponse>.Failure(
                new Error
                {
                    Code = "MusicListing.Does not Exist",
                    Message = "Music Listing does not exist",
                    Type = ErrorType.NotFound
                });
    
        }
        

        if (musicListing.UserId != user.Id)
        {
            return Result<CancelMusicListingResponse>.Failure(
                new Error
                {
                    Code = "User.Unauthorized",
                    Message = "Unauthorized Accessing music listing",
                    Type = ErrorType.Forbidden
                });
    
        }

        
        
        var now = DateTime.UtcNow;
        // if music listing has started cant cancel
        if (musicListing.StartsAt <= now)
        {
            
            return Result<CancelMusicListingResponse>.Failure(
                new Error
                {
                    Code = "MusicListing.Has Already Started",
                    Message = "Music Listing cannot be cancelled as it has started",
                    Type = ErrorType.BadRequest
                });
        }

        if (musicListing.CancelledAt != null)
        {
            
            return Result<CancelMusicListingResponse>.Failure(
                new Error
                {
                    Code = "MusicListing.Was already cancelled",
                    Message = "Music Listing was already cancelled",
                    Type = ErrorType.BadRequest
                });
        }


        musicListing.CancelledAt = now;
        await _dbContext.SaveChangesAsync();



        return Result<CancelMusicListingResponse>.Success(new CancelMusicListingResponse
        {
            CancelledAt = now,
            MusicListingId = musicListing.Id,
        });



    }
}