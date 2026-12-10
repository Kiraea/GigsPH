using Microsoft.EntityFrameworkCore;
using PrjA.Common;
using PrjA.Domain.Entities;
using PrjA.Features.Genres;
using PrjA.Features.Instruments;
using PrjA.Infrastructure;

namespace PrjA.Features.MusicListings.GetMusicListings;

public class GetMusicListingsHandler
{
    private readonly AppDbContext _dbContext;

    public GetMusicListingsHandler(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<Result<GetMusicListingsResponse>> HandleAsync(
        Guid? genreId,
        Guid? instrumentId,
        string? city,
        DateTime? startsAfter,
        int page = 1,
        int pageSize = 20)
    {
        var safePage = page < 1 ? 1 : page;
        var safePageSize = Math.Clamp(pageSize, 1, 100);
        var skip = (safePage - 1) * safePageSize;

        var query = _dbContext.MusicListings.AsNoTracking().Where(ml => ml.CancelledAt == null);

        if (genreId.HasValue)
        {
            query = query.Where(ml => ml.GenreId == genreId.Value);
        }

        if (instrumentId.HasValue)
        {
            query = query.Where(ml => ml.Slots.Any(s => s.InstrumentId == instrumentId.Value && !s.Applications.Any(a => a.Status == MusicListingApplicationStatus.Accepted)));
        }

        if (city != null)
        {
            query = query.Where(ml => ml.City == city);
        }

        if (startsAfter != null)
        {
            query = query.Where(ml => ml.StartsAt >= startsAfter.Value);
        }

        var listOfMusiclistings = await query.OrderByDescending(ml => ml.CreatedAt)
            .ThenBy(ml => ml.Id)
            .Select(ml => new MusicListingDto()
            {
                Id = ml.Id,
                Title = ml.Title,
                Description = ml.Description,
                EndsAt = ml.EndsAt,
                StartsAt = ml.StartsAt,
                ExpiresAt = ml.ExpiresAt,
                Genre = ml.Genre == null ? null : new GenreDto()
                {
                    Id = ml.Genre.Id,
                    Name = ml.Genre.Name
                },
                City = ml.City,
                Slots = ml.Slots.Select(mls => new MusicListingSlotDto()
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
            }).Skip(skip).Take(safePageSize).ToListAsync();

        return Result<GetMusicListingsResponse>.Success(new GetMusicListingsResponse()
        {
            Listings = listOfMusiclistings,
        });
    }
}
