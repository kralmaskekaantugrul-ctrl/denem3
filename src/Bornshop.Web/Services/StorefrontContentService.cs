using Bornshop.Web.Models;

namespace Bornshop.Web.Services;

public sealed class StorefrontContentService : IStorefrontContentService
{
    private readonly IMediaLibraryService _mediaLibraryService;

    public StorefrontContentService(IMediaLibraryService mediaLibraryService)
    {
        _mediaLibraryService = mediaLibraryService;
    }

    public HomePageViewModel GetHomePage()
    {
        var gallery = _mediaLibraryService.GetGallery(8);

        return new HomePageViewModel
        {
            Hero = new PageHero(
                "EGE ISIGI",
                "Avrupa'ya giden el yapimi magnet ve hediyelik koleksiyonlari",
                "Bornshop, Turkiye ve Yunanistan'daki uretim akisini tek bir ferah marka diliyle birlestirir. Sonuc, butik detay hissini kaybetmeden Avrupa raflarina uyum saglayan gunesli bir vitrin deneyimidir.",
                "Koleksiyonu Incele",
                "/urunler",
                "Iletisime Gec",
                "/iletisim"),
            Stats = new List<StatisticItem>
            {
                new("TR + GR", "Uretim Agi", "Iki kiyida kurulu esnek atolyeler"),
                new("Butik Seri", "Siparis Kurgusu", "Kucuk ve orta hacimli taleplere uyumlu"),
                new("AB Odakli", "Sevkiyat Hazirligi", "Avrupa satisi icin raf ve paketleme mantigi")
            },
            Highlights = new List<FeatureCard>
            {
                new("01", "Markaya ozel tasarim dili", "Turistik, kurumsal ve ozel gun koleksiyonlarini tek estetik sistemde bir araya getiriyoruz."),
                new("02", "Ferah ve premium sunum", "Deniz, kum, gun isigi ve el yapimi hissini dijital vitrine tasiyan sakin ama iddiali bir arayuz kurguluyoruz."),
                new("03", "Buyumeye hazir altyapi", "Bugun vitrin, yarin SQL baglantili urun yonetimi, stok, siparis ve admin akisi ile genisleyebilecek bir temel kuruyoruz.")
            },
            FeaturedProducts = BuildProductCards(gallery).Take(4).ToList(),
            ProcessSteps = BuildProcessSteps(),
            Gallery = gallery.Take(6).ToList(),
            SocialPlatforms = BuildSocialPlatforms(),
            HeroVideoPath = _mediaLibraryService.GetHeroVideoPath()
        };
    }

    public AboutPageViewModel GetAboutPage()
    {
        var gallery = _mediaLibraryService.GetGallery(6);

        return new AboutPageViewModel
        {
            Hero = new PageHero(
                "MARKA HIKAYESI",
                "Bornshop, Ege'nin iki yakasindan beslenen butik bir hediye markasidir",
                "Amacimiz sadece urun satmak degil; Avrupa'daki musteriye sicaklik, duzen ve akilda kalan bir sunum deneyimi tasimak. Bu nedenle tasarim, uretim ve lojistik dilimizi en bastan birlikte kuruyoruz.",
                "Uretim Yerimizi Gor",
                "/uretim-yerimiz",
                "Urunlere Gec",
                "/urunler"),
            Stories = new List<StoryBlock>
            {
                new("Temel", "Iki ulkede tek kalite cizgisi", "Turkiye ve Yunanistan merkezli uretim omurgamiz, farkli pazar beklentilerini ayni premium gorunum altinda toplar."),
                new("Yaklasim", "Hediyeligi raf urununden marka temasina ceviriyoruz", "Urun, ambalaj ve dijital sunum birlikte dusunuldugunde ziyaretci sadece bir obje degil, iyi kurgulanmis bir deneyim hisseder."),
                new("Vizyon", "Avrupa'ya acilan duzenli bir katalog", "Her koleksiyonun olceklenebilir, kategori bazli ve SQL ile yonetilebilir hale gelmesi icin yapisal bir altyapi kuruyoruz.")
            },
            Values = new List<FeatureCard>
            {
                new("FERAHLIK", "Parlak ama yorucu olmayan gorsel dil", "Deniz tonlari, kum sicakligi ve yumusak kontrastlar ile taze bir vitrin etkisi olusturuyoruz."),
                new("ZANAAT", "El yapimi hissi korunan seri uretim", "Siparis arttiginda bile urunun butik karakterini kaybetmemesi temel kalite hedefimiz."),
                new("DUZEN", "Kategori, stok ve siparis akisi icin hazir mimari", "Sitenin sadece gorsel olarak guclu degil, operasyonel olarak da uzun omurlu olmasini hedefliyoruz.")
            },
            Coverage = BuildCoverageCards(),
            Gallery = gallery.Take(4).ToList()
        };
    }

    public ProductsPageViewModel GetProductsPage()
    {
        var gallery = _mediaLibraryService.GetGallery(10);

        return new ProductsPageViewModel
        {
            Hero = new PageHero(
                "KOLEKSIYONLAR",
                "Dinamik katalog icin tasarlanmis urun vitrini",
                "Bu sayfa bir sonraki fazda SQL tabanli urun verileriyle beslenecek. Simdilik kategori dili, kart yapisi ve gorsel ritim gercek katalog mantigina gore hazirlandi.",
                "Toplu Teklif Isteyin",
                "/iletisim",
                "Marka Hikayesi",
                "/hakkimizda"),
            Collections = BuildProductCards(gallery),
            Materials = new List<MaterialCard>
            {
                new("Akrilik ve parlak yuzeyler", "Canli renk isteyen magnet ve souvenir varyasyonlari icin temiz bir sergileme hissi verir.", "Turistik urunler ve premium mini seriler"),
                new("Ahsap dokular", "Daha dogal, butik ve sicak bir urun karakteri isteyen koleksiyonlar icin uygundur.", "Niche magazalar ve concept store'lar"),
                new("Seramik detaylar", "El isciligini daha belirgin gosteren daha karakterli urun gruplari icin one cikar.", "Koleksiyon urunleri ve ozel gunler"),
                new("Karma paketleme", "Birden fazla urunu tek bir sunum kutusunda birlestirerek daha yuksek algi degeri uretir.", "Kurumsal ve hediyelik setler")
            },
            TrustMarkers = new List<TrustMarker>
            {
                new("Kategori Bazli", "Dinamik filtre mantigina uygun kart sistemi"),
                new("Gorsel Odakli", "Kapak gorseli, galeri ve detay akisi"),
                new("SQL Hazir", "Urun, kategori ve stok tablosuna uygun modelleme"),
                new("Avrupa Dili", "Toplu satis ve vitrin karmasina uygun sunum")
            },
            Gallery = gallery.Take(6).ToList()
        };
    }

    public ProductionPageViewModel GetProductionPage()
    {
        var gallery = _mediaLibraryService.GetGallery(8);

        return new ProductionPageViewModel
        {
            Hero = new PageHero(
                "URETIM",
                "Iki kiyida koordine edilen duzenli bir uretim hattimiz var",
                "Bornshop'un uretim anlatisi, zanaat hissi ile operasyon disiplinini ayni sayfada gostermeli. Bu yuzden atolyeyi romantize etmek yerine, guven veren bir akis olarak sunuyoruz.",
                "Iletisim Kur",
                "/iletisim",
                "Sosyal Medya Akisi",
                "/sosyal-medya"),
            Locations = new List<LocationCard>
            {
                new("Turkiye Atolyesi", "Ege / Turkiye", "Hizli prototipleme, urun varyasyonu ve butik seri yonetimi icin ana esneklik merkezimiz.", "Yeni koleksiyon denemeleri", "Kisa terminli numune akisi"),
                new("Yunanistan Uretim Hatti", "Yunanistan", "Avrupa satis kurgusuna yakin konumlu uretim planlamasi ile teslimat ritmini destekleyen ikinci merkez.", "Sevkiyat ve standartlastirma", "AB odakli siparis planlama")
            },
            Steps = BuildProcessSteps(),
            QualityNotes = new List<FeatureCard>
            {
                new("KONTROL", "Her urun grubunda secili kalite noktasi", "Renk dengesi, yuzey temizligi ve paketleme tutarliligi ayni akis icinde kontrol edilir."),
                new("PAKETLEME", "Raf hissini guclendiren sunum", "Toplu siparislerde bile urunun sadece korunmasini degil, iyi gorunmesini hedefliyoruz."),
                new("OLCEKLENME", "Admin panel ve SQL altyapisina uygun veri mantigi", "Uretim detaylari daha sonra stok, siparis ve kategori tablolariyla baglanabilecek sekilde planlandi.")
            },
            Gallery = gallery.Take(6).ToList(),
            HeroVideoPath = _mediaLibraryService.GetHeroVideoPath()
        };
    }

    public SocialPageViewModel GetSocialPage()
    {
        var gallery = _mediaLibraryService.GetGallery(6);

        return new SocialPageViewModel
        {
            Hero = new PageHero(
                "SOSYAL MEDYA",
                "Uretim surecini ve urun hissini guclendiren sosyal akis kurgusu",
                "Instagram, TikTok ve diger platformlar icin sadece link vermek degil; site ile sosyal medya arasinda ayni marka atmosferini kurmak hedefleniyor.",
                "Bize Ulasin",
                "/iletisim",
                "Anasayfaya Don",
                "/"),
            Platforms = BuildSocialPlatforms(),
            ContentPillars = new List<FeatureCard>
            {
                new("KULIS", "Atolyeden mikro anlar", "Uretim masasi, doku detaylari ve bitmis urun kareleri ile guven ureten bir akis kurulur."),
                new("SUNUM", "Paketleme ve koleksiyon anlatimi", "Urunun sadece kendisini degil, raf etkisini ve hediye hissini de gosteren video ve kareler kullanilir."),
                new("DONUSUM", "Siteden sosyal medyaya tekrar trafik", "Her sayfada yumusak cagrilarla sosyal medya ve katalog birbirini destekleyen bir sistem haline gelir.")
            },
            Gallery = gallery.Take(4).ToList()
        };
    }

    public ContactPageViewModel GetContactPage(ContactFormInputModel? form = null)
    {
        return new ContactPageViewModel
        {
            Hero = new PageHero(
                "ILETISIM",
                "Toplu siparis, ozel tasarim ve Avrupa satis kurgusu icin bize ulasin",
                "Bu fazda form akisi demo modunda dogrulaniyor. Bir sonraki adimda SQL kaydi, admin ekrani ve e-posta bildirimleriyle tam operasyonel hale getirecegiz.",
                "Kataloga Don",
                "/urunler",
                "Markayi Incele",
                "/hakkimizda"),
            Channels = new List<ContactChannel>
            {
                new("Toplu Siparis", "Kurumsal ve butik magazalar icin", "MOQ, teslim sureleri ve paketleme kurgusunu birlikte planlayabiliriz."),
                new("Ozel Uretim", "Etkinlikler ve konsept koleksiyonlar", "Nikah, otel, kurumsal hediye ve sezonluk kampanyalar icin kisilestirilmis seri uretim akisi kuruyoruz."),
                new("Avrupa Dagitim", "AB odakli sevkiyat planlamasi", "Teslim penceresi, ambalaj beklentisi ve ulke bazli satis dili icin ayri bir akis planlayabiliyoruz.")
            },
            Coverage = BuildCoverageCards(),
            Form = form ?? new ContactFormInputModel()
        };
    }

    private static List<ProductCard> BuildProductCards(IReadOnlyList<MediaAsset> gallery)
    {
        return new List<ProductCard>
        {
            new("Nikah ve Etkinlik", "Dugun magnet koleksiyonlari", "Kisilesebilir isim, tarih ve renk kurgusuyla zarif ama seri uretime uygun urunler.", "Kisilesebilir", PickImage(gallery, 0)),
            new("Kurumsal Hediye", "Markali souvenir setleri", "Otel, concept store ve marka lansmanlari icin paketli teslim mantigina uygun secenekler.", "Kurumsal hazir", PickImage(gallery, 1)),
            new("Turistik Seri", "Ege temali hediyelik urunler", "Sahil, gunes ve ferah renk dilini tasiyan Avrupa vitrini icin guclu bir seri.", "Raf etkisi yuksek", PickImage(gallery, 2)),
            new("Bebek ve Kutlama", "Ozel gun hatira urunleri", "Dogum, baby shower ve aile odakli etkinlikler icin yumusak sunumlu secenekler.", "Butik seri", PickImage(gallery, 3)),
            new("Yaz Koleksiyonu", "Sezonluk magnet ve mini aksesuarlar", "Yaz turizmi ve sahil temali satis noktalarina uygun canli bir urun dili.", "Sezonluk", PickImage(gallery, 4)),
            new("Premium Set", "Kutulu hediyelik kombinler", "Tekli urunden daha yuksek algi degeri isteyen satis noktalarina uygun kombo cozumler.", "Sunum odakli", PickImage(gallery, 5))
        };
    }

    private static List<ProcessStep> BuildProcessSteps()
    {
        return new List<ProcessStep>
        {
            new("01", "Konsept ve kategori kurgusu", "Urun ailesini, hedef pazari ve gorsel dili once netlestiriyoruz."),
            new("02", "Numune ve malzeme secimi", "Dogru yuzey, renk ve paketleme kombinasyonunu test ediyoruz."),
            new("03", "Seri uretim planlamasi", "Atolye akislarini siparis hacmine gore duzenleyip kalite noktalari yerlestiriyoruz."),
            new("04", "Paketleme ve sevkiyat hazirligi", "Toplu satisa uygun ama premium hissi koruyan final sunumu cikartiyoruz.")
        };
    }

    private static List<SocialPlatformCard> BuildSocialPlatforms()
    {
        return new List<SocialPlatformCard>
        {
            new("Instagram", "Baglanti hazirlaniyor", "Koleksiyon detaylari, reels formatlari ve kulis icerigi icin ana vitrin olacak.", null),
            new("TikTok", "Akis planlaniyor", "Uretim sureci ve hizli donusum videolari icin daha dinamik bir format kurulacak.", null),
            new("Pinterest", "Moodboard mantigi", "Koleksiyonlarin tema bazli kaydedilip bulunabilir olmasi icin ideal bir katman.", null),
            new("WhatsApp Business", "Siparis koprusu", "Katalogtan dogrudan toplu siparis konusmasina gecis icin hizli iletisim kanali.", null)
        };
    }

    private static List<CoverageCard> BuildCoverageCards()
    {
        return new List<CoverageCard>
        {
            new("Turkiye", "Esnek termin", "Numune, butik seri ve yerel satis noktalarina hizli uyum"),
            new("Yunanistan", "Cift merkez avantaji", "Avrupa sevkiyat planina daha yakin ikinci operasyon aksi"),
            new("Bati Avrupa", "Planli cikis", "Paketleme ve etiketleme standardina uygun toplu gonderi mantigi"),
            new("Tum Avrupa", "Olceklenebilir model", "Admin ve SQL entegrasyonu ile daha kontrollu siparis yonetimi")
        };
    }

    private static string? PickImage(IReadOnlyList<MediaAsset> gallery, int index)
    {
        if (gallery.Count == 0)
        {
            return null;
        }

        return gallery[index % gallery.Count].RequestPath;
    }
}
