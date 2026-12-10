namespace PrjA.Features.MusicListings.CancelMusicListing;

public class CancelMusicListingResponse
{
    public Guid MusicListingId { get; init; }
    public DateTime CancelledAt { get; init; }
}