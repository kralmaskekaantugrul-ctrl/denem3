using System.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Bornshop.Web.Models;
using Bornshop.Web.Services;

namespace Bornshop.Web.Controllers;

public class HomeController : Controller
{
    private readonly ILogger<HomeController> _logger;
    private readonly IStorefrontContentService _storefrontContentService;

    public HomeController(
        ILogger<HomeController> logger,
        IStorefrontContentService storefrontContentService)
    {
        _logger = logger;
        _storefrontContentService = storefrontContentService;
    }

    [HttpGet("")]
    public IActionResult Index()
    {
        return View(_storefrontContentService.GetHomePage());
    }

    [HttpGet("hakkimizda")]
    public IActionResult About()
    {
        return View(_storefrontContentService.GetAboutPage());
    }

    [HttpGet("urunler")]
    public IActionResult Products()
    {
        return View(_storefrontContentService.GetProductsPage());
    }

    [HttpGet("uretim-yerimiz")]
    public IActionResult Production()
    {
        return View(_storefrontContentService.GetProductionPage());
    }

    [HttpGet("sosyal-medya")]
    public IActionResult Social()
    {
        return View(_storefrontContentService.GetSocialPage());
    }

    [HttpGet("iletisim")]
    public IActionResult Contact()
    {
        return View(_storefrontContentService.GetContactPage());
    }

    [HttpPost("iletisim")]
    [ValidateAntiForgeryToken]
    public IActionResult Contact([Bind(Prefix = "Form")] ContactFormInputModel form)
    {
        if (!ModelState.IsValid)
        {
            return View(_storefrontContentService.GetContactPage(form));
        }

        _logger.LogInformation(
            "Demo contact flow received from {FullName} <{Email}> with subject {Subject}.",
            form.FullName,
            form.Email,
            form.Subject);

        TempData["ContactSuccess"] = "Form akisi demo modunda dogrulandi. Kalici SQL kaydi ve mail bildirimi bir sonraki fazda baglanacak.";
        return RedirectToAction(nameof(Contact));
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
    }
}
