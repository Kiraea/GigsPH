using PrjA.Features.Posts.GetPublicPosts;

namespace PrjA.Features.Posts.GetPublisherPosts;

public class GetPublisherPostsResponse
{
    public List<PostDto> Posts { get; set; } = [];
    public int Page { get; set; }
    public int PageSize { get; set; }
    public bool HasMore { get; set; }
}
