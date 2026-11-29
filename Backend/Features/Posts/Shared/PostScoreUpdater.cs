using Microsoft.EntityFrameworkCore;
using PrjA.Domain.Entities;
using PrjA.Infrastructure;

namespace PrjA.Features.Posts.Shared;

public static class PostScoreUpdater
{
    public static async Task ApplyAsync(
        AppDbContext dbContext,
        string userId,
        Post post,
        int delta)
    {
        if (delta == 0 || post.UserId == userId)
        {
            return;
        }

        var publisherId = post.UserId ?? post.BandId?.ToString();
        if (publisherId is null)
        {
            throw new InvalidOperationException("Post does not have a publisher.");
        }

        var genreIds = post.Genres.Select(g => g.Id).Distinct().ToList();
        if (genreIds.Count > 0)
        {
            var existingGenreScores = await dbContext.UserGenreScores
                .Where(s => s.UserId == userId && genreIds.Contains(s.GenreId))
                .ToDictionaryAsync(s => s.GenreId);

            foreach (var genreId in genreIds)
            {
                if (existingGenreScores.TryGetValue(genreId, out var scoreRow))
                {
                    scoreRow.Score = Math.Max(0, scoreRow.Score + delta);
                }
                else if (delta > 0)
                {
                    dbContext.UserGenreScores.Add(new UserGenreScore
                    {
                        UserId = userId,
                        GenreId = genreId,
                        Score = delta,
                    });
                }
            }
        }

        var instrumentIds = post.Instruments.Select(i => i.Id).Distinct().ToList();
        if (instrumentIds.Count > 0)
        {
            var existingInstrumentScores = await dbContext.UserInstrumentScores
                .Where(s => s.UserId == userId && instrumentIds.Contains(s.InstrumentId))
                .ToDictionaryAsync(s => s.InstrumentId);

            foreach (var instrumentId in instrumentIds)
            {
                if (existingInstrumentScores.TryGetValue(instrumentId, out var scoreRow))
                {
                    scoreRow.Score = Math.Max(0, scoreRow.Score + delta);
                }
                else if (delta > 0)
                {
                    dbContext.UserInstrumentScores.Add(new UserInstrumentScore
                    {
                        UserId = userId,
                        InstrumentId = instrumentId,
                        Score = delta,
                    });
                }
            }
        }

        var existingPublisherScore = await dbContext.UserPublisherScores
            .FirstOrDefaultAsync(s => s.UserId == userId && s.PublisherId == publisherId);

        if (existingPublisherScore != null)
        {
            existingPublisherScore.Score = Math.Max(0, existingPublisherScore.Score + delta);
        }
        else if (delta > 0)
        {
            dbContext.UserPublisherScores.Add(new UserPublisherScore
            {
                UserId = userId,
                PublisherId = publisherId,
                Score = delta,
            });
        }
    }
}
