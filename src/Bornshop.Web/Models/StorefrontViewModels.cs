namespace Bornshop.Web.Models;

public sealed record PageHero(
    string Eyebrow,
    string Title,
    string Description,
    string PrimaryActionLabel,
    string PrimaryActionUrl,
    string SecondaryActionLabel,
    string SecondaryActionUrl);

public sealed record StatisticItem(string Value, string Label, string Caption);

public sealed record FeatureCard(string Eyebrow, string Title, string Description);

public sealed record ProductCard(string Category, string Name, string Description, string Accent, string? ImagePath);

public sealed record ProcessStep(string Step, string Title, string Description);

public sealed record StoryBlock(string Eyebrow, string Title, string Description);

public sealed record LocationCard(string Title, string Region, string Description, string Focus, string LeadTime);

public sealed record MaterialCard(string Title, string Description, string UseCase);

public sealed record SocialPlatformCard(string Platform, string Status, string Summary, string? Url);

public sealed record CoverageCard(string Region, string ShippingWindow, string Note);

public sealed record MediaAsset(string RequestPath, string AltText, string Caption);

public sealed record ContactChannel(string Title, string Detail, string Description);

public sealed record TrustMarker(string Value, string Label);

public sealed class HomePageViewModel
{
    public PageHero Hero { get; init; } = new("", "", "", "", "", "", "");

    public IReadOnlyList<StatisticItem> Stats { get; init; } = Array.Empty<StatisticItem>();

    public IReadOnlyList<FeatureCard> Highlights { get; init; } = Array.Empty<FeatureCard>();

    public IReadOnlyList<ProductCard> FeaturedProducts { get; init; } = Array.Empty<ProductCard>();

    public IReadOnlyList<ProcessStep> ProcessSteps { get; init; } = Array.Empty<ProcessStep>();

    public IReadOnlyList<MediaAsset> Gallery { get; init; } = Array.Empty<MediaAsset>();

    public IReadOnlyList<SocialPlatformCard> SocialPlatforms { get; init; } = Array.Empty<SocialPlatformCard>();

    public string? HeroVideoPath { get; init; }
}

public sealed class AboutPageViewModel
{
    public PageHero Hero { get; init; } = new("", "", "", "", "", "", "");

    public IReadOnlyList<StoryBlock> Stories { get; init; } = Array.Empty<StoryBlock>();

    public IReadOnlyList<FeatureCard> Values { get; init; } = Array.Empty<FeatureCard>();

    public IReadOnlyList<CoverageCard> Coverage { get; init; } = Array.Empty<CoverageCard>();

    public IReadOnlyList<MediaAsset> Gallery { get; init; } = Array.Empty<MediaAsset>();
}

public sealed class ProductsPageViewModel
{
    public PageHero Hero { get; init; } = new("", "", "", "", "", "", "");

    public IReadOnlyList<ProductCard> Collections { get; init; } = Array.Empty<ProductCard>();

    public IReadOnlyList<MaterialCard> Materials { get; init; } = Array.Empty<MaterialCard>();

    public IReadOnlyList<TrustMarker> TrustMarkers { get; init; } = Array.Empty<TrustMarker>();

    public IReadOnlyList<MediaAsset> Gallery { get; init; } = Array.Empty<MediaAsset>();
}

public sealed class ProductionPageViewModel
{
    public PageHero Hero { get; init; } = new("", "", "", "", "", "", "");

    public IReadOnlyList<LocationCard> Locations { get; init; } = Array.Empty<LocationCard>();

    public IReadOnlyList<ProcessStep> Steps { get; init; } = Array.Empty<ProcessStep>();

    public IReadOnlyList<FeatureCard> QualityNotes { get; init; } = Array.Empty<FeatureCard>();

    public IReadOnlyList<MediaAsset> Gallery { get; init; } = Array.Empty<MediaAsset>();

    public string? HeroVideoPath { get; init; }
}

public sealed class SocialPageViewModel
{
    public PageHero Hero { get; init; } = new("", "", "", "", "", "", "");

    public IReadOnlyList<SocialPlatformCard> Platforms { get; init; } = Array.Empty<SocialPlatformCard>();

    public IReadOnlyList<FeatureCard> ContentPillars { get; init; } = Array.Empty<FeatureCard>();

    public IReadOnlyList<MediaAsset> Gallery { get; init; } = Array.Empty<MediaAsset>();
}

public sealed class ContactPageViewModel
{
    public PageHero Hero { get; init; } = new("", "", "", "", "", "", "");

    public IReadOnlyList<ContactChannel> Channels { get; init; } = Array.Empty<ContactChannel>();

    public IReadOnlyList<CoverageCard> Coverage { get; init; } = Array.Empty<CoverageCard>();

    public ContactFormInputModel Form { get; init; } = new();
}
