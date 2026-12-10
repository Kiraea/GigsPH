using Microsoft.EntityFrameworkCore;
using PrjA.Common;
using PrjA.Features.Bands.GetMyBands;
using PrjA.Infrastructure;

namespace PrjA.Features.Bands.GetBand;

public class GetBandHandler
{
    private readonly AppDbContext _dbContext;

    public GetBandHandler(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<Result<GetBandResponse>> HandleAsync(Guid bandId)
    {
        var band = await _dbContext.Bands
            .AsNoTracking()
            .Where(b => b.Id == bandId)
            .Select(b => new GetBandResponse
            {
                Id = b.Id,
                Name = b.Name,
                Description = b.Description,
                MemberCount = b.UserBands.Count,
                CreatedAt = b.CreatedAt,
                Members = b.UserBands
                    .OrderBy(m => m.Role)
                    .ThenBy(m => m.CreatedAt)
                    .Select(m => new BandMemberDto
                    {
                        UserId = m.UserId,
                        DisplayName = m.User!.DisplayName ?? m.User.UserName ?? "Musician",
                        Role = m.Role,
                        Instruments = m.User.UserInstruments
                            .Where(ui => ui.Instrument != null)
                            .OrderByDescending(ui => ui.isMain)
                            .ThenBy(ui => ui.Instrument!.Name)
                            .Select(ui => new BandMemberInstrumentDto
                            {
                                Id = ui.InstrumentId,
                                Name = ui.Instrument!.Name,
                                IsMain = ui.isMain,
                            })
                            .ToList(),
                    })
                    .ToList(),
            })
            .FirstOrDefaultAsync();

        if (band == null)
        {
            return Result<GetBandResponse>.Failure(new Error
            {
                Code = "Band.NotFound",
                Message = "Band not found.",
                Type = ErrorType.NotFound,
            });
        }

        return Result<GetBandResponse>.Success(band);
    }
}
