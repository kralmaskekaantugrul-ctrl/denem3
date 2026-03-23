using Bornshop.Web.Models;
using Microsoft.Extensions.Options;

namespace Bornshop.Web.Services;

public sealed class MediaLibraryService : IMediaLibraryService
{
    private static readonly HashSet<string> ImageExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".jpg",
        ".jpeg",
        ".png",
        ".webp"
    };

    private static readonly HashSet<string> VideoExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".mp4",
        ".mov",
        ".webm"
    };

    private readonly IWebHostEnvironment _environment;
    private readonly SiteOptions _siteOptions;

    public MediaLibraryService(IWebHostEnvironment environment, IOptions<SiteOptions> siteOptions)
    {
        _environment = environment;
        _siteOptions = siteOptions.Value;
    }

    public IReadOnlyList<MediaAsset> GetGallery(int count)
    {
        if (count <= 0)
        {
            return Array.Empty<MediaAsset>();
        }

        var mediaRoot = ResolveMediaRoot();
        if (!Directory.Exists(mediaRoot))
        {
            return Array.Empty<MediaAsset>();
        }

        return Directory
            .EnumerateFiles(mediaRoot)
            .Where(path => ImageExtensions.Contains(Path.GetExtension(path)))
            .OrderBy(path => path, StringComparer.OrdinalIgnoreCase)
            .Take(count)
            .Select((path, index) => new MediaAsset(
                RequestPathForFile(path),
                $"Bornshop el yapimi urun gorseli {index + 1}",
                index % 2 == 0 ? "Atolyeden kare" : "Koleksiyondan detay"))
            .ToList();
    }

    public string? GetHeroVideoPath()
    {
        var mediaRoot = ResolveMediaRoot();
        if (!Directory.Exists(mediaRoot))
        {
            return null;
        }

        var videoPath = Directory
            .EnumerateFiles(mediaRoot)
            .Where(path => VideoExtensions.Contains(Path.GetExtension(path)))
            .OrderBy(path => path, StringComparer.OrdinalIgnoreCase)
            .FirstOrDefault();

        return videoPath is null ? null : RequestPathForFile(videoPath);
    }

    private string ResolveMediaRoot()
    {
        if (string.IsNullOrWhiteSpace(_siteOptions.MediaSourcePath))
        {
            return Path.GetFullPath(Path.Combine(_environment.ContentRootPath, "..", "..", "fotolar"));
        }

        return Path.IsPathRooted(_siteOptions.MediaSourcePath)
            ? _siteOptions.MediaSourcePath
            : Path.GetFullPath(Path.Combine(_environment.ContentRootPath, _siteOptions.MediaSourcePath));
    }

    private static string RequestPathForFile(string filePath)
    {
        return $"/assets/media/{Uri.EscapeDataString(Path.GetFileName(filePath))}";
    }
}
