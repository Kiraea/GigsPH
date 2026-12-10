using PrjA.Domain.Entities;
using PrjA.Features.Genres;
using PrjA.Features.Instruments;

namespace PrjA.Features.MusicListings.GetMyMusicListingApplications;

public class GetMyMusicListingApplicationsResponse
{
    public IReadOnlyList<MyMusicListingApplicationDto> Applications { get; init; } = [];
}

public class MyMusicListingApplicationDto
{
    public Guid ApplicationId { get; init; }
    public Guid MusicListingId { get; init; }
    public Guid SlotId { get; init; }
    public required InstrumentDto Instrument { get; init; }
    public GenreDto? Genre { get; init; }
    public required string ListingTitle { get; init; }
    public required string City { get; init; }
    public DateTime StartsAt { get; init; }
    public DateTime EndsAt { get; init; }
    public MusicListingApplicationStatus Status { get; init; }
    public string? Note { get; init; }
    public DateTime? ListingCancelledAt { get; init; }
    public DateTime CreatedAt { get; init; }
}
