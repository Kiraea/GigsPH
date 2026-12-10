using PrjA.Features.Genres;

namespace PrjA.Features.MusicListings.GetMyMusicListings;

public class GetMyMusicListingsResponse
{
    public IReadOnlyList<MyMusicListingDto> Listings { get; init; } = [];
}

public class MyMusicListingDto
{
    public Guid Id { get; init; }
    public required string Title { get; init; }
    public string? Description { get; init; }
    public GenreDto? Genre { get; init; }
    public required string City { get; init; }
    public DateTime StartsAt { get; init; }
    public DateTime EndsAt { get; init; }
    public DateTime ExpiresAt { get; init; }
    public DateTime CreatedAt { get; init; }
    
    public DateTime? CancelledAt { get; init; }
    public bool HasApplications { get; init; }
    public int PendingApplicationCount { get; init; }
    public IReadOnlyList<MusicListingSlotDto> Slots { get; init; } = [];
}
