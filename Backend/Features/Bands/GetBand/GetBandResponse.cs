using PrjA.Features.Bands.GetMyBands;

namespace PrjA.Features.Bands.GetBand;

public class GetBandResponse
{
    public Guid Id { get; set; }
    public required string Name { get; set; }
    public string? Description { get; set; }
    public int MemberCount { get; set; }
    public List<BandMemberDto> Members { get; set; } = [];
    public DateTime CreatedAt { get; set; }
}
