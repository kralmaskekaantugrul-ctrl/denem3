import type { SiteLanguage } from "@/types/site";

type PanelCopy = {
  auth: {
    login: string;
    register: string;
    dashboard: string;
    admin: string;
    logout: string;
    loginTitle: string;
    loginDescription: string;
    registerTitle: string;
    registerDescription: string;
    chooseMethod: string;
    google: string;
    email: string;
    phone: string;
    identifier: string;
    googleAddress: string;
    emailAddress: string;
    phoneNumber: string;
    password: string;
    fullName: string;
    username: string;
    createPassword: string;
    submitLogin: string;
    submitRegister: string;
    switchToRegister: string;
    switchToLogin: string;
    googleHint: string;
    emailHint: string;
    phoneHint: string;
    userPanelTitle: string;
    userPanelDescription: string;
    adminTitle: string;
    adminDescription: string;
    guestPrompt: string;
    adminPrompt: string;
    userPrompt: string;
  };
  dashboard: {
    orders: string;
    tickets: string;
    chats: string;
    overview: string;
    createTicket: string;
    quickNote: string;
    quickSend: string;
    recentOrders: string;
    supportFlow: string;
    conversations: string;
    profileSection: string;
    accessSection: string;
    saveProfile: string;
    company: string;
    country: string;
    city: string;
    address: string;
    notes: string;
    googleEmail: string;
    primaryMethod: string;
    profileSaved: string;
    activeMethods: string;
  };
  admin: {
    overview: string;
    products: string;
    categories: string;
    pages: string;
    media: string;
    support: string;
    users: string;
    addProduct: string;
    saveProduct: string;
    addCategory: string;
    saveContent: string;
    saveSettings: string;
    heroTitle: string;
    heroDescription: string;
    aboutTitle: string;
    aboutDescription: string;
    contactTitle: string;
    contactDescription: string;
    productionTitle: string;
    productionDescription: string;
    socialTitle: string;
    socialDescription: string;
    heroImageFile: string;
    introImageFile: string;
    supportEmail: string;
    supportPhone: string;
    instagramUrl: string;
    showroomLocation: string;
    activeMethods: string;
    removeUser: string;
  };
};

export const panelContent: Record<SiteLanguage, PanelCopy> = {
  tr: {
    auth: {
      login: "Giris",
      register: "Kayit",
      dashboard: "Panelim",
      admin: "Admin",
      logout: "Cikis",
      loginTitle: "Hesabina giris yap",
      loginDescription:
        "Google, e-posta veya telefon ile giris yap. Hangi yontemi baglarsan panelden onu yonetebilirsin.",
      registerTitle: "Yeni hesap olustur",
      registerDescription:
        "Ilk kayitta bir giris yontemi sec. Daha sonra panelden e-posta, telefon ve Google bilgisini ekleyip cikarabilirsin.",
      chooseMethod: "Giris yontemi",
      google: "Google",
      email: "E-posta",
      phone: "Telefon",
      identifier: "Kimlik bilgisi",
      googleAddress: "Google Gmail",
      emailAddress: "E-posta adresi",
      phoneNumber: "Telefon numarasi",
      password: "Sifre",
      fullName: "Ad soyad",
      username: "Kullanici adi",
      createPassword: "Sifre olustur",
      submitLogin: "Giris yap",
      submitRegister: "Kayit ol",
      switchToRegister: "Hesabin yoksa kayit ol",
      switchToLogin: "Zaten hesabin varsa giris yap",
      googleHint: "Google ile giris icin bagli Gmail adresini kullan.",
      emailHint: "E-posta girisinde sifre zorunludur.",
      phoneHint: "Telefon girisinde sifre zorunludur.",
      userPanelTitle: "Musteri paneli",
      userPanelDescription:
        "Siparislerini, ticket akisini, sohbetlerini ve giris bilgilerini tek yerden yonet.",
      adminTitle: "Admin kontrol merkezi",
      adminDescription:
        "Site metinlerini, urunleri, kategorileri, medya ayarlarini ve kullanici erisimlerini bu panelden yonet.",
      guestPrompt: "Bu alan icin once giris yapmalisin.",
      adminPrompt: "Bu alan sadece admin kullanicilar icindir.",
      userPrompt: "Bu alan giris yapan musteriler icindir.",
    },
    dashboard: {
      orders: "Siparisler",
      tickets: "Ticketlar",
      chats: "Sohbetler",
      overview: "Genel bakis",
      createTicket: "Yeni ticket olustur",
      quickNote: "Kisa not",
      quickSend: "Gonder",
      recentOrders: "Son siparisler",
      supportFlow: "Destek akisi",
      conversations: "Gorusmeler",
      profileSection: "Profil bilgileri",
      accessSection: "Giris yontemleri",
      saveProfile: "Profili kaydet",
      company: "Sirket / magaza",
      country: "Ulke",
      city: "Sehir",
      address: "Adres",
      notes: "Notlar",
      googleEmail: "Google Gmail",
      primaryMethod: "Birincil giris",
      profileSaved: "Profil bilgileri guncellendi.",
      activeMethods: "Aktif giris yontemleri",
    },
    admin: {
      overview: "Ozet",
      products: "Urunler",
      categories: "Kategoriler",
      pages: "Sayfa metinleri",
      media: "Medya ve ayarlar",
      support: "Destek merkezi",
      users: "Kullanicilar",
      addProduct: "Yeni urun",
      saveProduct: "Urunu kaydet",
      addCategory: "Kategori ekle",
      saveContent: "Metinleri kaydet",
      saveSettings: "Ayarlari kaydet",
      heroTitle: "Hero baslik",
      heroDescription: "Hero aciklama",
      aboutTitle: "Hakkimizda baslik",
      aboutDescription: "Hakkimizda aciklama",
      contactTitle: "Iletisim baslik",
      contactDescription: "Iletisim aciklama",
      productionTitle: "Uretim baslik",
      productionDescription: "Uretim aciklama",
      socialTitle: "Sosyal medya baslik",
      socialDescription: "Sosyal medya aciklama",
      heroImageFile: "Hero gorsel dosyasi",
      introImageFile: "Intro gorsel dosyasi",
      supportEmail: "Destek e-postasi",
      supportPhone: "Destek telefonu",
      instagramUrl: "Instagram baglantisi",
      showroomLocation: "Showroom lokasyonu",
      activeMethods: "Bagli girisler",
      removeUser: "Kullaniciyi kaldir",
    },
  },
  en: {
    auth: {
      login: "Login",
      register: "Register",
      dashboard: "Dashboard",
      admin: "Admin",
      logout: "Logout",
      loginTitle: "Sign in to your account",
      loginDescription:
        "Use Google, email or phone to log in. Any method you link can be managed later from the customer panel.",
      registerTitle: "Create a new account",
      registerDescription:
        "Choose one login method at registration. You can later add or remove email, phone and Google details from your panel.",
      chooseMethod: "Login method",
      google: "Google",
      email: "Email",
      phone: "Phone",
      identifier: "Identifier",
      googleAddress: "Google Gmail",
      emailAddress: "Email address",
      phoneNumber: "Phone number",
      password: "Password",
      fullName: "Full name",
      username: "Username",
      createPassword: "Create password",
      submitLogin: "Log in",
      submitRegister: "Register",
      switchToRegister: "No account yet? Register",
      switchToLogin: "Already have an account? Login",
      googleHint: "Use the Gmail address linked to your account.",
      emailHint: "Email login requires a password.",
      phoneHint: "Phone login requires a password.",
      userPanelTitle: "Customer panel",
      userPanelDescription:
        "Manage your orders, tickets, conversations and login details from one place.",
      adminTitle: "Admin control center",
      adminDescription:
        "Manage site copy, products, categories, media settings and user access from this panel.",
      guestPrompt: "You need to sign in before opening this area.",
      adminPrompt: "This area is available only for admin users.",
      userPrompt: "This area is available for signed-in customers.",
    },
    dashboard: {
      orders: "Orders",
      tickets: "Tickets",
      chats: "Chats",
      overview: "Overview",
      createTicket: "Create ticket",
      quickNote: "Quick note",
      quickSend: "Send",
      recentOrders: "Recent orders",
      supportFlow: "Support flow",
      conversations: "Conversations",
      profileSection: "Profile details",
      accessSection: "Login methods",
      saveProfile: "Save profile",
      company: "Company / store",
      country: "Country",
      city: "City",
      address: "Address",
      notes: "Notes",
      googleEmail: "Google Gmail",
      primaryMethod: "Primary login",
      profileSaved: "Profile details updated.",
      activeMethods: "Active login methods",
    },
    admin: {
      overview: "Overview",
      products: "Products",
      categories: "Categories",
      pages: "Page copy",
      media: "Media and settings",
      support: "Support",
      users: "Users",
      addProduct: "New product",
      saveProduct: "Save product",
      addCategory: "Add category",
      saveContent: "Save copy",
      saveSettings: "Save settings",
      heroTitle: "Hero title",
      heroDescription: "Hero description",
      aboutTitle: "About title",
      aboutDescription: "About description",
      contactTitle: "Contact title",
      contactDescription: "Contact description",
      productionTitle: "Production title",
      productionDescription: "Production description",
      socialTitle: "Social title",
      socialDescription: "Social description",
      heroImageFile: "Hero image file",
      introImageFile: "Intro image file",
      supportEmail: "Support email",
      supportPhone: "Support phone",
      instagramUrl: "Instagram URL",
      showroomLocation: "Showroom location",
      activeMethods: "Linked methods",
      removeUser: "Remove user",
    },
  },
  el: {
    auth: {
      login: "Σύνδεση",
      register: "Εγγραφή",
      dashboard: "Πίνακας",
      admin: "Διαχείριση",
      logout: "Έξοδος",
      loginTitle: "Sign in to your account",
      loginDescription:
        "Use Google, email or phone to log in. Any method you link can be managed later from the customer panel.",
      registerTitle: "Create a new account",
      registerDescription:
        "Choose one login method at registration. You can later add or remove email, phone and Google details from your panel.",
      chooseMethod: "Login method",
      google: "Google",
      email: "Email",
      phone: "Phone",
      identifier: "Identifier",
      googleAddress: "Google Gmail",
      emailAddress: "Email address",
      phoneNumber: "Phone number",
      password: "Password",
      fullName: "Full name",
      username: "Username",
      createPassword: "Create password",
      submitLogin: "Log in",
      submitRegister: "Register",
      switchToRegister: "No account yet? Register",
      switchToLogin: "Already have an account? Login",
      googleHint: "Use the Gmail address linked to your account.",
      emailHint: "Email login requires a password.",
      phoneHint: "Phone login requires a password.",
      userPanelTitle: "Customer panel",
      userPanelDescription:
        "Manage your orders, tickets, conversations and login details from one place.",
      adminTitle: "Admin control center",
      adminDescription:
        "Manage site copy, products, categories, media settings and user access from this panel.",
      guestPrompt: "You need to sign in before opening this area.",
      adminPrompt: "This area is available only for admin users.",
      userPrompt: "This area is available for signed-in customers.",
    },
    dashboard: {
      orders: "Orders",
      tickets: "Tickets",
      chats: "Chats",
      overview: "Overview",
      createTicket: "Create ticket",
      quickNote: "Quick note",
      quickSend: "Send",
      recentOrders: "Recent orders",
      supportFlow: "Support flow",
      conversations: "Conversations",
      profileSection: "Profile details",
      accessSection: "Login methods",
      saveProfile: "Save profile",
      company: "Company / store",
      country: "Country",
      city: "City",
      address: "Address",
      notes: "Notes",
      googleEmail: "Google Gmail",
      primaryMethod: "Primary login",
      profileSaved: "Profile details updated.",
      activeMethods: "Active login methods",
    },
    admin: {
      overview: "Overview",
      products: "Products",
      categories: "Categories",
      pages: "Page copy",
      media: "Media and settings",
      support: "Support",
      users: "Users",
      addProduct: "New product",
      saveProduct: "Save product",
      addCategory: "Add category",
      saveContent: "Save copy",
      saveSettings: "Save settings",
      heroTitle: "Hero title",
      heroDescription: "Hero description",
      aboutTitle: "About title",
      aboutDescription: "About description",
      contactTitle: "Contact title",
      contactDescription: "Contact description",
      productionTitle: "Production title",
      productionDescription: "Production description",
      socialTitle: "Social title",
      socialDescription: "Social description",
      heroImageFile: "Hero image file",
      introImageFile: "Intro image file",
      supportEmail: "Support email",
      supportPhone: "Support phone",
      instagramUrl: "Instagram URL",
      showroomLocation: "Showroom location",
      activeMethods: "Linked methods",
      removeUser: "Remove user",
    },
  },
  es: {
    auth: {
      login: "Iniciar sesion",
      register: "Registro",
      dashboard: "Panel",
      admin: "Admin",
      logout: "Salir",
      loginTitle: "Inicia sesion en tu cuenta",
      loginDescription:
        "Usa Google, correo o telefono para iniciar sesion. Luego podras gestionar cualquier metodo desde tu panel.",
      registerTitle: "Crea una cuenta nueva",
      registerDescription:
        "Elige un metodo de acceso en el registro. Despues podras agregar o quitar correo, telefono y Google.",
      chooseMethod: "Metodo de acceso",
      google: "Google",
      email: "Correo",
      phone: "Telefono",
      identifier: "Identificador",
      googleAddress: "Google Gmail",
      emailAddress: "Correo electronico",
      phoneNumber: "Numero de telefono",
      password: "Contrasena",
      fullName: "Nombre completo",
      username: "Nombre de usuario",
      createPassword: "Crear contrasena",
      submitLogin: "Entrar",
      submitRegister: "Registrarse",
      switchToRegister: "No tienes cuenta? Registrate",
      switchToLogin: "Ya tienes cuenta? Inicia sesion",
      googleHint: "Usa el Gmail vinculado a tu cuenta.",
      emailHint: "El acceso por correo requiere contrasena.",
      phoneHint: "El acceso por telefono requiere contrasena.",
      userPanelTitle: "Panel de cliente",
      userPanelDescription:
        "Gestiona tus pedidos, tickets, conversaciones y datos de acceso desde un solo lugar.",
      adminTitle: "Centro de control admin",
      adminDescription:
        "Gestiona textos del sitio, productos, categorias, media y accesos de usuarios desde este panel.",
      guestPrompt: "Debes iniciar sesion para abrir esta area.",
      adminPrompt: "Esta area solo esta disponible para administradores.",
      userPrompt: "Esta area esta disponible para clientes con sesion iniciada.",
    },
    dashboard: {
      orders: "Pedidos",
      tickets: "Tickets",
      chats: "Chats",
      overview: "Resumen",
      createTicket: "Crear ticket",
      quickNote: "Nota rapida",
      quickSend: "Enviar",
      recentOrders: "Pedidos recientes",
      supportFlow: "Flujo de soporte",
      conversations: "Conversaciones",
      profileSection: "Datos de perfil",
      accessSection: "Metodos de acceso",
      saveProfile: "Guardar perfil",
      company: "Empresa / tienda",
      country: "Pais",
      city: "Ciudad",
      address: "Direccion",
      notes: "Notas",
      googleEmail: "Google Gmail",
      primaryMethod: "Acceso principal",
      profileSaved: "Los datos del perfil se actualizaron.",
      activeMethods: "Metodos de acceso activos",
    },
    admin: {
      overview: "Resumen",
      products: "Productos",
      categories: "Categorias",
      pages: "Textos de pagina",
      media: "Media y ajustes",
      support: "Soporte",
      users: "Usuarios",
      addProduct: "Nuevo producto",
      saveProduct: "Guardar producto",
      addCategory: "Agregar categoria",
      saveContent: "Guardar textos",
      saveSettings: "Guardar ajustes",
      heroTitle: "Titulo hero",
      heroDescription: "Descripcion hero",
      aboutTitle: "Titulo sobre nosotros",
      aboutDescription: "Descripcion sobre nosotros",
      contactTitle: "Titulo contacto",
      contactDescription: "Descripcion contacto",
      productionTitle: "Titulo produccion",
      productionDescription: "Descripcion produccion",
      socialTitle: "Titulo redes sociales",
      socialDescription: "Descripcion redes sociales",
      heroImageFile: "Archivo de imagen hero",
      introImageFile: "Archivo de imagen intro",
      supportEmail: "Correo de soporte",
      supportPhone: "Telefono de soporte",
      instagramUrl: "URL de Instagram",
      showroomLocation: "Ubicacion de showroom",
      activeMethods: "Metodos vinculados",
      removeUser: "Eliminar usuario",
    },
  },
};
