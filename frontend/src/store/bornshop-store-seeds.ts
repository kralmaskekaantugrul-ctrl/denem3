"use client";

import { seedProductCatalog } from "@/api/catalog";
import { siteContent } from "@/content/site-content";
import type {
  AdminCategory,
  AuthUser,
  EditableContentMap,
  SiteSettings,
  SupportTicket,
  UserOrder,
  UserProfile,
} from "@/types/panel";

export const emptyProfile: UserProfile = {
  company: "",
  country: "",
  city: "",
  address: "",
  notes: "",
};

export const defaultSiteSettings: SiteSettings = {
  heroImageFile: "56.jpeg",
  heroImageSrc: "/assets/media/56.jpeg",
  introImageFile: "56.jpeg",
  introImageSrc: "/assets/media/56.jpeg",
  supportEmail: "hello@bornshop.eu",
  supportPhone: "+90 555 555 55 55",
  instagramUrl: "https://instagram.com/bornshop",
  showroomLocation: "Izmir / Athens",
};

export const adminUser: AuthUser = {
  id: "admin-seed",
  fullName: "Bornshop Admin",
  username: "admin",
  email: "admin@bornshop.local",
  phone: "+90 555 000 0000",
  googleEmail: "admin@gmail.com",
  password: "BornshopAdmin!",
  role: "admin",
  primaryAuthMethod: "email",
  createdAt: "2026-03-20T09:00:00.000Z",
  profile: {
    company: "Bornshop HQ",
    country: "Turkiye",
    city: "Izmir",
    address: "Bornshop atelier",
    notes: "Seed admin account",
  },
};

export const demoUser: AuthUser = {
  id: "demo-user",
  fullName: "Aylin Demir",
  username: "aylin",
  email: "aylin@bornshop.eu",
  phone: "+90 532 111 2233",
  googleEmail: "aylin.demo@gmail.com",
  password: "BornshopUser!",
  role: "user",
  primaryAuthMethod: "email",
  createdAt: "2026-03-20T09:15:00.000Z",
  profile: {
    company: "Aylin Boutique",
    country: "Turkiye",
    city: "Izmir",
    address: "Alsancak",
    notes: "Demo customer profile",
  },
};

export const seededCategories: AdminCategory[] = [
  {
    id: "cat-events",
    slug: "event",
    name: { tr: "Ozel Gun", en: "Event", el: "Event" },
    description: {
      tr: "Kisisellestirilebilir ozel gun urunleri",
      en: "Customisable products for events",
      el: "Customisable products for events",
    },
  },
  {
    id: "cat-corporate",
    slug: "corporate",
    name: { tr: "Kurumsal", en: "Corporate", el: "Corporate" },
    description: {
      tr: "Kurumsal hediye ve magaza setleri",
      en: "Corporate gifts and store sets",
      el: "Corporate gifts and store sets",
    },
  },
  {
    id: "cat-gift",
    slug: "gift",
    name: { tr: "Hediyelik", en: "Gift", el: "Gift" },
    description: {
      tr: "Butik satis noktalarina uygun urunler",
      en: "Gift items for boutique stores",
      el: "Gift items for boutique stores",
    },
  },
];

export const seededOrders: UserOrder[] = [
  {
    id: "ord-1001",
    userId: "demo-user",
    status: "packed",
    total: 184,
    placedAt: "2026-03-15T11:00:00.000Z",
    items: [
      { productId: "mgt-001", quantity: 4 },
      { productId: "mgt-003", quantity: 2 },
    ],
  },
  {
    id: "ord-1002",
    userId: "demo-user",
    status: "shipped",
    total: 96,
    placedAt: "2026-03-10T13:30:00.000Z",
    items: [{ productId: "mgt-008", quantity: 3 }],
  },
];

export const seededProducts = seedProductCatalog;

export function createSeedEditableContent(): EditableContentMap {
  return {
    heroTitle: {
      tr: siteContent.tr.hero.title,
      en: siteContent.en.hero.title,
      el: siteContent.el.hero.title,
    },
    heroDescription: {
      tr: siteContent.tr.hero.description,
      en: siteContent.en.hero.description,
      el: siteContent.el.hero.description,
    },
    aboutTitle: {
      tr: siteContent.tr.about.title,
      en: siteContent.en.about.title,
      el: siteContent.el.about.title,
    },
    aboutDescription: {
      tr: siteContent.tr.about.description,
      en: siteContent.en.about.description,
      el: siteContent.el.about.description,
    },
    productionTitle: {
      tr: siteContent.tr.production.title,
      en: siteContent.en.production.title,
      el: siteContent.el.production.title,
    },
    productionDescription: {
      tr: siteContent.tr.production.description,
      en: siteContent.en.production.description,
      el: siteContent.el.production.description,
    },
    socialTitle: {
      tr: siteContent.tr.social.title,
      en: siteContent.en.social.title,
      el: siteContent.el.social.title,
    },
    socialDescription: {
      tr: siteContent.tr.social.description,
      en: siteContent.en.social.description,
      el: siteContent.el.social.description,
    },
    contactTitle: {
      tr: siteContent.tr.contact.title,
      en: siteContent.en.contact.title,
      el: siteContent.el.contact.title,
    },
    contactDescription: {
      tr: siteContent.tr.contact.description,
      en: siteContent.en.contact.description,
      el: siteContent.el.contact.description,
    },
  };
}

export const seededTickets: SupportTicket[] = [
  {
    id: "tkt-5001",
    userId: "demo-user",
    subject: "Teslim suresi bilgisi",
    status: "waiting",
    createdAt: "2026-03-18T10:00:00.000Z",
    updatedAt: "2026-03-18T14:00:00.000Z",
    lastMessage: "Almanya teslimati icin yaklasik sureyi ogrenmek istiyorum.",
    messages: [
      {
        id: "msg-5001-a",
        authorId: "demo-user",
        authorName: "Aylin Demir",
        authorRole: "user",
        message: "Almanya teslimati icin yaklasik sureyi ogrenmek istiyorum.",
        createdAt: "2026-03-18T10:00:00.000Z",
        attachments: [],
      },
      {
        id: "msg-5001-b",
        authorId: "admin-seed",
        authorName: "Bornshop Admin",
        authorRole: "admin",
        message: "Numune onayi sonrasi ortalama 6-8 is gunu icinde teslimat planliyoruz.",
        createdAt: "2026-03-18T14:00:00.000Z",
        attachments: [],
      },
    ],
  },
];
