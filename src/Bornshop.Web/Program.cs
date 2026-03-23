using Bornshop.Web.Models;
using Bornshop.Web.Services;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);

builder.Logging.ClearProviders();
builder.Logging.AddConsole();
builder.Logging.AddDebug();

builder.Services.Configure<SiteOptions>(builder.Configuration.GetSection("Site"));
builder.Services.AddSingleton<IMediaLibraryService, MediaLibraryService>();
builder.Services.AddSingleton<IStorefrontContentService, StorefrontContentService>();
builder.Services.AddControllersWithViews();

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
    app.UseHttpsRedirection();
}

var siteOptions = app.Services.GetRequiredService<IOptions<SiteOptions>>().Value;
var mediaSourcePath = string.IsNullOrWhiteSpace(siteOptions.MediaSourcePath)
    ? Path.GetFullPath(Path.Combine(app.Environment.ContentRootPath, "..", "..", "fotolar"))
    : Path.IsPathRooted(siteOptions.MediaSourcePath)
        ? siteOptions.MediaSourcePath
        : Path.GetFullPath(Path.Combine(app.Environment.ContentRootPath, siteOptions.MediaSourcePath));

if (Directory.Exists(mediaSourcePath))
{
    app.UseStaticFiles(new StaticFileOptions
    {
        FileProvider = new PhysicalFileProvider(mediaSourcePath),
        RequestPath = "/assets/media"
    });
}

app.UseStaticFiles();
app.UseRouting();
app.UseAuthorization();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");

app.Run();
