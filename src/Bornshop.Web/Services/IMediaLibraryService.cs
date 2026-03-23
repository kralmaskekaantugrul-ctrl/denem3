using Bornshop.Web.Models;

namespace Bornshop.Web.Services;

public interface IMediaLibraryService
{
    IReadOnlyList<MediaAsset> GetGallery(int count);

    string? GetHeroVideoPath();
}
