using Bornshop.Web.Models;

namespace Bornshop.Web.Services;

public interface IStorefrontContentService
{
    HomePageViewModel GetHomePage();

    AboutPageViewModel GetAboutPage();

    ProductsPageViewModel GetProductsPage();

    ProductionPageViewModel GetProductionPage();

    SocialPageViewModel GetSocialPage();

    ContactPageViewModel GetContactPage(ContactFormInputModel? form = null);
}
