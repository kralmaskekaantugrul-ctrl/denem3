namespace Bornshop.Web.Models;

public sealed class SiteOptions
{
    public string BrandName { get; init; } = "Bornshop";

    public string Tagline { get; init; } = "Ege'nin isigini tasiyan butik magnet ve hediyelik koleksiyonlari";

    public string MediaSourcePath { get; init; } = Path.Combine("..", "..", "fotolar");
}
