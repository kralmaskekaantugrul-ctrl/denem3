import type {
  ProductMaterial,
  ProductOrigin,
  ProductSize,
  ProductSort,
  ProductType,
} from "@/types/product";
import type { SiteLanguage } from "@/types/site";

type SiteSectionCard = {
  title: string;
  description: string;
};

type SiteStat = {
  value: string;
  label: string;
};

type SiteCopy = {
  header: {
    products: string;
    about: string;
    production: string;
    social: string;
    contact: string;
    language: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    description: string;
    primaryCta: string;
    highlights: SiteSectionCard[];
    sideTitle: string;
    sideDescription: string;
    featureTitle: string;
    featurePoints: string[];
  };
  gallery: {
    eyebrow: string;
    title: string;
    description: string;
    badge: string;
  };
  catalog: {
    eyebrow: string;
    title: string;
    description: string;
    toolbarLabel: string;
    toolbarTitle: string;
    sortTrigger: string;
    sortMenuLabel: string;
    filtersTitle: string;
    matchCountSuffix: string;
    resetFilters: string;
    priceRange: string;
    size: string;
    allSizes: string;
    material: string;
    origin: string;
    emptyEyebrow: string;
    emptyTitle: string;
    emptyDescription: string;
    favorites: string;
    fields: {
      material: string;
      size: string;
      price: string;
    };
  };
  about: {
    eyebrow: string;
    title: string;
    description: string;
    stats: SiteStat[];
    cards: SiteSectionCard[];
  };
  production: {
    eyebrow: string;
    title: string;
    description: string;
    cards: SiteSectionCard[];
  };
  social: {
    eyebrow: string;
    title: string;
    description: string;
    cards: SiteSectionCard[];
  };
  contact: {
    eyebrow: string;
    title: string;
    description: string;
    cards: SiteSectionCard[];
  };
  form: {
    trigger: string;
    title: string;
    description: string;
    fullName: string;
    email: string;
    company: string;
    volume: string;
    message: string;
    placeholders: {
      fullName: string;
      email: string;
      company: string;
      volume: string;
      message: string;
    };
    errors: {
      fullName: string;
      email: string;
      company: string;
      volume: string;
      message: string;
    };
    success: string;
    clear: string;
    submit: string;
  };
  footer: {
    statement: string;
    note: string;
  };
};

export const languageLabels: Record<SiteLanguage, string> = {
  tr: "Turkce",
  en: "English",
  el: "Ellinika",
  es: "Espanol",
};

export const languageShortLabels: Record<SiteLanguage, string> = {
  tr: "TR",
  en: "EN",
  el: "EL",
  es: "ES",
};

export const typeLabels: Record<SiteLanguage, Record<ProductType, string>> = {
  tr: {
    wedding: "Ozel Gun",
    corporate: "Kurumsal",
    souvenir: "Hediyelik",
    seasonal: "Set",
  },
  en: {
    wedding: "Event",
    corporate: "Corporate",
    souvenir: "Gift",
    seasonal: "Set",
  },
  el: {
    wedding: "Ekdilosi",
    corporate: "Etairiko",
    souvenir: "Doro",
    seasonal: "Set",
  },
  es: {
    wedding: "Evento",
    corporate: "Corporativo",
    souvenir: "Regalo",
    seasonal: "Set",
  },
};

export const materialLabels: Record<SiteLanguage, Record<ProductMaterial, string>> = {
  tr: {
    acrylic: "Akrilik",
    wood: "Ahsap",
    ceramic: "Seramik",
    mixed: "Karma",
  },
  en: {
    acrylic: "Acrylic",
    wood: "Wood",
    ceramic: "Ceramic",
    mixed: "Mixed",
  },
  el: {
    acrylic: "Acrylic",
    wood: "Wood",
    ceramic: "Ceramic",
    mixed: "Mixed",
  },
  es: {
    acrylic: "Acrilico",
    wood: "Madera",
    ceramic: "Ceramica",
    mixed: "Mixto",
  },
};

export const sizeLabels: Record<SiteLanguage, Record<ProductSize, string>> = {
  tr: {
    small: "Kucuk",
    medium: "Orta",
    large: "Buyuk",
  },
  en: {
    small: "Small",
    medium: "Medium",
    large: "Large",
  },
  el: {
    small: "Small",
    medium: "Medium",
    large: "Large",
  },
  es: {
    small: "Pequeno",
    medium: "Mediano",
    large: "Grande",
  },
};

export const originLabels: Record<SiteLanguage, Record<ProductOrigin, string>> = {
  tr: {
    turkiye: "Turkiye",
    greece: "Yunanistan",
  },
  en: {
    turkiye: "Turkey",
    greece: "Greece",
  },
  el: {
    turkiye: "Tourkia",
    greece: "Ellada",
  },
  es: {
    turkiye: "Turquia",
    greece: "Grecia",
  },
};

export const sortLabels: Record<SiteLanguage, Record<ProductSort, string>> = {
  tr: {
    featured: "One Cikanlar",
    "price-asc": "Fiyat Artan",
    "price-desc": "Fiyat Azalan",
  },
  en: {
    featured: "Featured",
    "price-asc": "Price ascending",
    "price-desc": "Price descending",
  },
  el: {
    featured: "Protaseis",
    "price-asc": "Price ascending",
    "price-desc": "Price descending",
  },
  es: {
    featured: "Destacados",
    "price-asc": "Precio ascendente",
    "price-desc": "Precio descendente",
  },
};

export const siteContent: Record<SiteLanguage, SiteCopy> = {
  tr: {
    header: {
      products: "Urunler",
      about: "Hakkimizda",
      production: "Uretim",
      social: "Sosyal Medya",
      contact: "Iletisim",
      language: "Dil",
    },
    hero: {
      eyebrow: "Bornshop Koleksiyonu",
      title: "Magnet ve hediyelik koleksiyonlarini tek vitrinde sunuyoruz",
      description:
        "Magaza, organizasyon ve toplu siparis talepleri icin urunleri sade, guclu ve modern bir yapida sunuyoruz.",
      primaryCta: "Urunlere git",
      highlights: [
        {
          title: "Kisisellestirilebilir seriler",
          description: "Isim, tarih, marka ve etkinlik detaylarina gore uyarlanabilir.",
        },
        {
          title: "Magaza odakli setler",
          description: "Butik ve kurumsal satis noktalarina uygun hazir kombinler sunulur.",
        },
        {
          title: "Toplu siparis akisi",
          description: "Adet, teklif ve teslim sureci tek hatta yonetilir.",
        },
      ],
      sideTitle: "Bornshop ne sunuyor?",
      sideDescription: "Guclu urun gorselleri ve filtrelenebilir katalog ile secim sureci hizlanir.",
      featureTitle: "One cikan basliklar",
      featurePoints: [
        "Magnet ve raf urunleri",
        "Kurumsal ve ozel gun koleksiyonlari",
        "Coklu ulke teslimat planina uygun yapi",
      ],
    },
    gallery: {
      eyebrow: "Urun Galerisi",
      title: "Gercek urun fotograflariyla vitrin akisini inceleyin",
      description: "Doku, yuzey ve urun dili dogrudan fotograflar uzerinden gorulur.",
      badge: "Galeri",
    },
    catalog: {
      eyebrow: "Urun Bilgileri",
      title: "Malzeme, boyut, fiyat ve uretim yerine gore filtrelenen urun akisi",
      description: "Ziyaretci ihtiyacina gore urunu daraltir ve dogru secimi daha hizli bulur.",
      toolbarLabel: "Koleksiyon Filtresi",
      toolbarTitle: "Filtrelenebilir urun listesi",
      sortTrigger: "Sirala",
      sortMenuLabel: "Listeleme bicimi",
      filtersTitle: "Urunleri daralt",
      matchCountSuffix: "sonuc",
      resetFilters: "Filtreleri sifirla",
      priceRange: "Fiyat araligi",
      size: "Boyut",
      allSizes: "Tum boyutlar",
      material: "Malzeme",
      origin: "Satis bolgesi",
      emptyEyebrow: "Sonuc yok",
      emptyTitle: "Bu filtrelerde urun bulunamadi",
      emptyDescription: "Filtreleri genisletip tekrar deneyebilirsiniz.",
      favorites: "Favoriler",
      fields: {
        material: "Malzeme",
        size: "Boyut",
        price: "Fiyat",
      },
    },
    about: {
      eyebrow: "Hakkimizda",
      title: "Planli uretim, temiz sunum ve guclu urun seckisi",
      description: "Bornshop urunlerini guven veren, sade ve satis odakli bir dille bir araya getirir.",
      stats: [
        { value: "2", label: "uretim noktasi" },
        { value: "EU", label: "satis odagi" },
        { value: "4", label: "ana urun grubu" },
      ],
      cards: [
        {
          title: "Secili urun dili",
          description: "Ayni koleksiyon hem butik hem kurumsal ihtiyaca uyum saglar.",
        },
        {
          title: "Esnek kisisellestirme",
          description: "Isim, tarih, sehir ve marka detaylari hizli sekilde uyarlanir.",
        },
        {
          title: "Raf degeri yuksek sunum",
          description: "Urun kadar urunun gorunurlugu de planlanir.",
        },
      ],
    },
    production: {
      eyebrow: "Uretim",
      title: "Siparise gore sekillenen planli uretim akisi",
      description: "Urun tipi, adet, malzeme ve teslim yonune gore hat organize edilir.",
      cards: [
        {
          title: "Hizli uyarlama",
          description: "Tekrar eden siparislerde surec stabil ve kontrollu ilerler.",
        },
        {
          title: "Malzeme uyumu",
          description: "Akrilik, ahsap, seramik ve karma yapilar urune gore secilir.",
        },
        {
          title: "Paketleme disiplini",
          description: "Toplu sipariste kutulama ve sevkiyat duzeni onceden planlanir.",
        },
      ],
    },
    social: {
      eyebrow: "Sosyal Medya",
      title: "Koleksiyonlari dijitalde duzenli ve etkili sekilde sunuyoruz",
      description: "Yakin planlar ve secili vitrin goruntuleriyle urun karakteri daha net gorunur.",
      cards: [
        {
          title: "Instagram akisi",
          description: "Duyurular ve urun serileri tek cizgide daha guclu anlatilir.",
        },
        {
          title: "Uretim detaylari",
          description: "Doku, yuzey ve paketleme goruntuleri guveni artirir.",
        },
        {
          title: "B2B gorunurluk",
          description: "Magaza ve dagiticilar kaliteyi iceriklerden de okuyabilir.",
        },
      ],
    },
    contact: {
      eyebrow: "Iletisim",
      title: "Yeni siparis, magaza talebi veya toplu teklif icin bize ulasin",
      description: "Numune, toplu siparis ve satis plani icin birlikte dogru akisi kurabiliriz.",
      cards: [
        {
          title: "Toplu siparis",
          description: "Adet, teslim yonu ve urun tipine gore hizli teklif hazirlanir.",
        },
        {
          title: "Numune ve secki",
          description: "Magazaniz icin dogru urun gruplarini birlikte daraltiriz.",
        },
        {
          title: "Is birligi akisi",
          description: "Lansman ve tanitim planlari icin ozel iletisim hatti kurulur.",
        },
      ],
    },
    form: {
      trigger: "Teklif al",
      title: "Toplu siparis ve proje formu",
      description: "Ihtiyac duydugunuz urun tipini ve teslim planini paylasin.",
      fullName: "Ad soyad",
      email: "E-posta",
      company: "Magaza / sirket",
      volume: "Tahmini hacim",
      message: "Not",
      placeholders: {
        fullName: "Aylin Demir",
        email: "hello@bornshop.eu",
        company: "Bornshop Partner",
        volume: "500 - 1000 adet",
        message: "Urun tipi, teslim yonu ve beklentinizi kisaca yazin.",
      },
      errors: {
        fullName: "Ad soyad gerekli.",
        email: "Gecerli bir e-posta girin.",
        company: "Sirket veya magaza adi gerekli.",
        volume: "Tahmini hacim gerekli.",
        message: "En az 20 karakterlik not birakin.",
      },
      success: "Talebiniz alindi.",
      clear: "Temizle",
      submit: "Gonder",
    },
    footer: {
      statement: "Bornshop, magnet ve hediyelik koleksiyonlari icin modern vitrin yapisinda tasarlandi.",
      note: "Turkiye ve Yunanistan uretimi, Avrupa satis odagi.",
    },
  },
  en: {
    header: {
      products: "Products",
      about: "About",
      production: "Production",
      social: "Social Media",
      contact: "Contact",
      language: "Language",
    },
    hero: {
      eyebrow: "Bornshop Collection",
      title: "A single storefront for magnets and keepsake collections",
      description: "Products for stores, events and bulk orders are presented in a clean and modern flow.",
      primaryCta: "View products",
      highlights: [
        { title: "Customisable series", description: "Names, dates and brand notes can be adapted quickly." },
        { title: "Store-focused sets", description: "Prepared combinations for boutiques and corporate points." },
        { title: "Bulk order flow", description: "Quotation, quantity and delivery direction stay in one line." },
      ],
      sideTitle: "What does Bornshop offer?",
      sideDescription: "Strong product imagery and filterable catalog flow make selection easier.",
      featureTitle: "Key points",
      featurePoints: [
        "Magnets and shelf-ready gift items",
        "Corporate and event collections",
        "Structure ready for multi-country delivery",
      ],
    },
    gallery: {
      eyebrow: "Product Gallery",
      title: "Explore the storefront through real product photos",
      description: "Texture, surface quality and presentation language are visible at a glance.",
      badge: "Gallery",
    },
    catalog: {
      eyebrow: "Product Details",
      title: "Filterable product flow by material, size, price and production origin",
      description: "Visitors can narrow items by need and find the right collection faster.",
      toolbarLabel: "Collection Filter",
      toolbarTitle: "Filterable product listing",
      sortTrigger: "Sort",
      sortMenuLabel: "Sorting",
      filtersTitle: "Refine products",
      matchCountSuffix: "results",
      resetFilters: "Reset filters",
      priceRange: "Price range",
      size: "Size",
      allSizes: "All sizes",
      material: "Material",
      origin: "Sales region",
      emptyEyebrow: "No results",
      emptyTitle: "No products match these filters",
      emptyDescription: "Widen the filters and try again.",
      favorites: "Favorites",
      fields: {
        material: "Material",
        size: "Size",
        price: "Price",
      },
    },
    about: {
      eyebrow: "About",
      title: "Planned production, clean presentation and a strong product mix",
      description: "Bornshop brings magnets and keepsakes together with a simple and reliable presentation style.",
      stats: [
        { value: "2", label: "production points" },
        { value: "EU", label: "sales focus" },
        { value: "4", label: "main groups" },
      ],
      cards: [
        { title: "Selected product language", description: "Collections fit boutique and corporate demands together." },
        { title: "Flexible customisation", description: "Names, dates, city notes and brand details are integrated fast." },
        { title: "High shelf value", description: "Not only production but shelf impact is planned." },
      ],
    },
    production: {
      eyebrow: "Production",
      title: "A planned production flow shaped around each order",
      description: "The line is organised according to product type, quantity, material and destination.",
      cards: [
        { title: "Fast adaptation", description: "Repeat orders are handled in a stable, controlled process." },
        { title: "Material fit", description: "Acrylic, wood, ceramic and mixed structures are selected by need." },
        { title: "Packaging discipline", description: "Boxing and shipment order are planned in advance." },
      ],
    },
    social: {
      eyebrow: "Social Media",
      title: "Collections are presented digitally in a clear and effective way",
      description: "Close-ups and selected shelf visuals make product character easier to read.",
      cards: [
        { title: "Instagram flow", description: "Announcements and product series are shown in one consistent line." },
        { title: "Production details", description: "Texture, surface and packaging visuals increase trust." },
        { title: "B2B visibility", description: "Stores and distributors can also read quality from content." },
      ],
    },
    contact: {
      eyebrow: "Contact",
      title: "Reach us for new orders, store requests or bulk quotations",
      description: "We can build the right flow for samples, bulk orders and sales planning.",
      cards: [
        { title: "Bulk order", description: "Fast quotation based on volume, delivery and product type." },
        { title: "Samples and selection", description: "We help narrow the right product groups for your store." },
        { title: "Collaboration flow", description: "Dedicated communication line for launch and promotion needs." },
      ],
    },
    form: {
      trigger: "Get a quote",
      title: "Bulk order and project form",
      description: "Share product type and delivery plan.",
      fullName: "Full name",
      email: "Email",
      company: "Store / company",
      volume: "Estimated volume",
      message: "Note",
      placeholders: {
        fullName: "Aylin Demir",
        email: "hello@bornshop.eu",
        company: "Bornshop Partner",
        volume: "500 - 1000 pcs",
        message: "Briefly describe your needs.",
      },
      errors: {
        fullName: "Full name is required.",
        email: "Enter a valid email address.",
        company: "Store or company name is required.",
        volume: "Estimated volume is required.",
        message: "Please leave at least 20 characters.",
      },
      success: "Your request has been received.",
      clear: "Clear",
      submit: "Send",
    },
    footer: {
      statement: "Bornshop is designed to present magnet and keepsake collections in a modern storefront.",
      note: "Production in Turkey and Greece, focused on Europe.",
    },
  },
  el: {
    header: {
      products: "Proionta",
      about: "Sxetika",
      production: "Paragogi",
      social: "Koinonika Diktia",
      contact: "Epikoinonia",
      language: "Glossa",
    },
    hero: {
      eyebrow: "Syllogi Bornshop",
      title: "Eniaio showroom gia magnets kai dorakia",
      description: "Proionta gia katastimata, events kai bulk orders me katharo kai monterno flow.",
      primaryCta: "De ta proionta",
      highlights: [
        { title: "Prosarmoges", description: "Onomata, dates kai brand notes prosarmozontai grigora." },
        { title: "Set gia katastimata", description: "Etoima combos gia boutiques kai etairika points." },
        { title: "Bulk order flow", description: "Prosfora, posotites kai delivery se mia roii." },
      ],
      sideTitle: "Ti prosferei i Bornshop?",
      sideDescription: "Dynates eikones kai filter catalog kanoun tin epilogi pio eukoli.",
      featureTitle: "Vasika simia",
      featurePoints: [
        "Magnets kai shelf products",
        "Corporate kai event collections",
        "Ready structure gia multi-country delivery",
      ],
    },
    gallery: {
      eyebrow: "Gallery",
      title: "De to showroom me pragmatikes fotografies",
      description: "Texture, quality kai style fainontai amesa.",
      badge: "Gallery",
    },
    catalog: {
      eyebrow: "Product Details",
      title: "Filterable flow ana yliko, megethos, timi kai origin",
      description: "O episkeptis vriskai pio grigora ti sosti syllogi.",
      toolbarLabel: "Collection Filter",
      toolbarTitle: "Filterable product listing",
      sortTrigger: "Sort",
      sortMenuLabel: "Sorting",
      filtersTitle: "Refine products",
      matchCountSuffix: "results",
      resetFilters: "Reset filters",
      priceRange: "Price range",
      size: "Size",
      allSizes: "All sizes",
      material: "Material",
      origin: "Sales region",
      emptyEyebrow: "No results",
      emptyTitle: "No products match these filters",
      emptyDescription: "Open the filters and try again.",
      favorites: "Favorites",
      fields: {
        material: "Material",
        size: "Size",
        price: "Price",
      },
    },
    about: {
      eyebrow: "About",
      title: "Organomeni paragogi kai kathari parousiasi",
      description: "I Bornshop enonei magnets kai gifts me apli kai axipisti logic.",
      stats: [
        { value: "2", label: "production points" },
        { value: "EU", label: "sales focus" },
        { value: "4", label: "main groups" },
      ],
      cards: [
        { title: "Focused product language", description: "I sylloges tairiazoun se boutique kai corporate demands." },
        { title: "Flexible customisation", description: "Onomata, dates kai city notes entassontai grigora." },
        { title: "High shelf value", description: "Den schediazoume mono to product alla kai to shelf effect." },
      ],
    },
    production: {
      eyebrow: "Production",
      title: "Planned production flow gia kathe order",
      description: "Organosi grammis me vasi product type, quantity, material kai destination.",
      cards: [
        { title: "Fast adaptation", description: "Repeat orders me statheri kai elegxomeni diadikasia." },
        { title: "Material fit", description: "Acrylic, wood, ceramic kai mixed analoga me to product." },
        { title: "Packaging discipline", description: "Boxing kai shipment order schediazetai ap' tin arxi." },
      ],
    },
    social: {
      eyebrow: "Social Media",
      title: "Sylloges me kathari kai dynati digital parousiasi",
      description: "Close-ups kai selected visuals kanoun to product character pio safes.",
      cards: [
        { title: "Instagram flow", description: "Announcements kai product lines se mia eniaia visual grammii." },
        { title: "Production details", description: "Texture, surface kai packaging visuals auxanoun tin empistosyni." },
        { title: "B2B visibility", description: "Stores kai distributors diavazoun quality kai apo to content." },
      ],
    },
    contact: {
      eyebrow: "Contact",
      title: "Epikoinonise gia nea orders, store requests i bulk quotations",
      description: "Mporoume na ftiaksoume to sosto flow gia samples, bulk kai sales planning.",
      cards: [
        { title: "Bulk order", description: "Fast quotation me vasi quantity, delivery kai product type." },
        { title: "Samples and selection", description: "Mathi mazi ti sosta product groups gia to store sou." },
        { title: "Collaboration flow", description: "Dedicated communication line gia launch kai promotion." },
      ],
    },
    form: {
      trigger: "Get quote",
      title: "Bulk order and project form",
      description: "Share product type and delivery plan.",
      fullName: "Full name",
      email: "Email",
      company: "Store / company",
      volume: "Estimated volume",
      message: "Note",
      placeholders: {
        fullName: "Aylin Demir",
        email: "hello@bornshop.eu",
        company: "Bornshop Partner",
        volume: "500 - 1000 pcs",
        message: "Write your request briefly.",
      },
      errors: {
        fullName: "Full name is required.",
        email: "Enter a valid email address.",
        company: "Store or company name is required.",
        volume: "Estimated volume is required.",
        message: "Please leave at least 20 characters.",
      },
      success: "Your request has been received.",
      clear: "Clear",
      submit: "Send",
    },
    footer: {
      statement: "Bornshop presents magnet and keepsake collections in a modern storefront.",
      note: "Production in Turkey and Greece, focused on Europe.",
    },
  },
  es: {
    header: {
      products: "Productos",
      about: "Nosotros",
      production: "Produccion",
      social: "Redes",
      contact: "Contacto",
      language: "Idioma",
    },
    hero: {
      eyebrow: "Coleccion Bornshop",
      title: "Un solo escaparate para colecciones de imanes y recuerdos",
      description: "Mostramos productos para tiendas, eventos y pedidos al por mayor con una estructura clara y moderna.",
      primaryCta: "Ver productos",
      highlights: [
        { title: "Series personalizables", description: "Nombres, fechas y notas de marca se adaptan rapidamente." },
        { title: "Sets para tiendas", description: "Combinaciones listas para boutiques y puntos corporativos." },
        { title: "Flujo mayorista", description: "Cotizacion, cantidades y entrega se gestionan en una sola linea." },
      ],
      sideTitle: "Que ofrece Bornshop?",
      sideDescription: "Imagenes fuertes y catalogo filtrable para elegir mas rapido.",
      featureTitle: "Puntos clave",
      featurePoints: [
        "Imanes y productos listos para estanteria",
        "Colecciones corporativas y de evento",
        "Estructura lista para entregas en varios paises",
      ],
    },
    gallery: {
      eyebrow: "Galeria",
      title: "Explora el escaparate con fotos reales de producto",
      description: "Textura, calidad de superficie y estilo de presentacion se ven al instante.",
      badge: "Galeria",
    },
    catalog: {
      eyebrow: "Detalles de producto",
      title: "Flujo filtrable por material, tamano, precio y origen de produccion",
      description: "El visitante encuentra la coleccion correcta mas rapido segun su necesidad.",
      toolbarLabel: "Filtro de coleccion",
      toolbarTitle: "Listado filtrable de productos",
      sortTrigger: "Ordenar",
      sortMenuLabel: "Orden",
      filtersTitle: "Refinar productos",
      matchCountSuffix: "resultados",
      resetFilters: "Restablecer filtros",
      priceRange: "Rango de precio",
      size: "Tamano",
      allSizes: "Todos los tamanos",
      material: "Material",
      origin: "Region de venta",
      emptyEyebrow: "Sin resultados",
      emptyTitle: "No hay productos para estos filtros",
      emptyDescription: "Abre un poco los filtros y vuelve a intentarlo.",
      favorites: "Favoritos",
      fields: {
        material: "Material",
        size: "Tamano",
        price: "Precio",
      },
    },
    about: {
      eyebrow: "Nosotros",
      title: "Produccion planificada, presentacion limpia y mezcla fuerte de productos",
      description: "Bornshop une imanes y recuerdos con una presentacion simple, confiable y orientada a ventas.",
      stats: [
        { value: "2", label: "puntos de produccion" },
        { value: "EU", label: "foco de ventas" },
        { value: "4", label: "grupos principales" },
      ],
      cards: [
        { title: "Lenguaje de producto claro", description: "Las colecciones encajan en tiendas boutique y demandas corporativas." },
        { title: "Personalizacion flexible", description: "Nombres, fechas y notas de ciudad o marca se integran rapido." },
        { title: "Alto valor en estanteria", description: "No solo producimos: tambien planificamos el impacto visual final." },
      ],
    },
    production: {
      eyebrow: "Produccion",
      title: "Flujo de produccion planificado para cada pedido",
      description: "La linea se organiza segun tipo de producto, cantidad, material y destino.",
      cards: [
        { title: "Adaptacion rapida", description: "Pedidos repetidos se gestionan con un proceso estable y controlado." },
        { title: "Ajuste de material", description: "Acrilico, madera, ceramica y mixto segun necesidad real del producto." },
        { title: "Disciplina de embalaje", description: "El orden de cajas y envios se planifica desde el inicio." },
      ],
    },
    social: {
      eyebrow: "Redes Sociales",
      title: "Presentamos colecciones en digital de forma clara y eficaz",
      description: "Primeros planos y visuales seleccionados facilitan entender el caracter del producto.",
      cards: [
        { title: "Flujo Instagram", description: "Anuncios y lineas de producto en una narrativa visual consistente." },
        { title: "Detalles de produccion", description: "Textura, superficie y embalaje aumentan la confianza." },
        { title: "Visibilidad B2B", description: "Tiendas y distribuidores leen la calidad tambien desde el contenido." },
      ],
    },
    contact: {
      eyebrow: "Contacto",
      title: "Contactanos para nuevos pedidos, solicitudes de tienda o cotizaciones mayoristas",
      description: "Construimos juntos el flujo correcto para muestras, mayorista y plan de ventas.",
      cards: [
        { title: "Pedido mayorista", description: "Cotizacion rapida segun cantidad, entrega y tipo de producto." },
        { title: "Muestras y seleccion", description: "Te ayudamos a acotar los grupos de producto para tu tienda." },
        { title: "Flujo de colaboracion", description: "Linea dedicada para necesidades de lanzamiento y promocion." },
      ],
    },
    form: {
      trigger: "Solicitar oferta",
      title: "Formulario de proyecto y pedido mayorista",
      description: "Comparte tipo de producto y plan de entrega.",
      fullName: "Nombre completo",
      email: "Correo",
      company: "Tienda / empresa",
      volume: "Volumen estimado",
      message: "Nota",
      placeholders: {
        fullName: "Aylin Demir",
        email: "hello@bornshop.eu",
        company: "Bornshop Partner",
        volume: "500 - 1000 uds",
        message: "Describe brevemente tu necesidad.",
      },
      errors: {
        fullName: "El nombre completo es obligatorio.",
        email: "Ingresa un correo valido.",
        company: "El nombre de tienda o empresa es obligatorio.",
        volume: "El volumen estimado es obligatorio.",
        message: "Escribe al menos 20 caracteres.",
      },
      success: "Tu solicitud fue recibida.",
      clear: "Limpiar",
      submit: "Enviar",
    },
    footer: {
      statement: "Bornshop presenta colecciones de imanes y recuerdos en una vitrina moderna.",
      note: "Produccion en Turquia y Grecia, enfoque de venta en Europa.",
    },
  },
};
