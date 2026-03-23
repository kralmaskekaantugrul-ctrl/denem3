"use client";

import { motion } from "framer-motion";
import { Building2, Gift, Heart, Package2, Sparkles } from "lucide-react";

import { siteContent, typeLabels } from "@/content/site-content";
import { ProductCard } from "@/components/products/product-card";
import { ProductExplorer } from "@/components/products/product-explorer";
import { useSitePreferences } from "@/components/site/site-preferences-provider";
import { useBornshopAppStore } from "@/store/use-bornshop-app-store";
import { useProductFiltersStore } from "@/store/use-product-filters";
import type { ProductType } from "@/types/product";
import type { SiteLanguage } from "@/types/site";

const pageCopy: Record<
  SiteLanguage,
  {
    breadcrumb: string;
    title: string;
    description: string;
    collections: string;
    summary: string;
  }
> = {
  tr: {
    breadcrumb: "Bornshop / Urun Katalogu",
    title: "Magnet ve hediyelik koleksiyonlarini tek vitrinde kesfet",
    description:
      "Toptan satis, butik secki ve ozel uretim taleplerine uygun urunleri filtreleyerek hizlica inceleyebilirsin.",
    collections: "Koleksiyon Gruplari",
    summary: "Turkiye ve Yunanistan uretiminden secilen raf gucu yuksek urunler.",
  },
  en: {
    breadcrumb: "Bornshop / Product Catalog",
    title: "Explore magnets and keepsake collections in one storefront",
    description:
      "Browse products built for wholesale, boutique selections and custom production through a cleaner catalog flow.",
    collections: "Collection Groups",
    summary: "Shelf-strong products curated from production in Turkey and Greece.",
  },
  el: {
    breadcrumb: "Bornshop / Product Catalog",
    title: "Explore magnets and keepsake collections in one storefront",
    description:
      "Browse products built for wholesale, boutique selections and custom production through a cleaner catalog flow.",
    collections: "Collection Groups",
    summary: "Shelf-strong products curated from production in Turkey and Greece.",
  },
  es: {
    breadcrumb: "Bornshop / Catalogo de productos",
    title: "Explora colecciones de imanes y recuerdos en una sola vitrina",
    description:
      "Revisa productos para venta mayorista, seleccion boutique y produccion personalizada con un flujo mas claro.",
    collections: "Grupos de coleccion",
    summary: "Productos seleccionados de produccion en Turquia y Grecia.",
  },
};

const typeCards: Array<{
  type: ProductType;
  icon: typeof Sparkles;
  accentClass: string;
}> = [
  { type: "wedding", icon: Sparkles, accentClass: "from-amber-200/80 via-white to-sky-100/80" },
  { type: "corporate", icon: Building2, accentClass: "from-slate-200/75 via-white to-sky-100/80" },
  { type: "souvenir", icon: Gift, accentClass: "from-cyan-100/80 via-white to-sky-100/80" },
  { type: "seasonal", icon: Package2, accentClass: "from-orange-100/80 via-white to-amber-100/80" },
];

export function ProductCatalogPage() {
  const { language, theme } = useSitePreferences();
  const copy = pageCopy[language];
  const siteCopy = siteContent[language];
  const currentUserId = useBornshopAppStore((state) => state.currentUserId);
  const favorites = useBornshopAppStore((state) => state.favorites);
  const products = useBornshopAppStore((state) => state.products);
  const favoriteProducts = currentUserId && favorites.length > 0
    ? products.filter((product) => favorites.includes(product.id))
    : [];
  const activeTypes = useProductFiltersStore((state) => state.activeTypes);
  const toggleType = useProductFiltersStore((state) => state.toggleType);
  const catalogSurfaceClass =
    theme === "winter"
      ? "border-white/12 bg-[linear-gradient(135deg,rgba(8,18,34,0.88),rgba(10,28,47,0.86),rgba(15,35,58,0.84))] shadow-[0_34px_95px_rgba(0,0,0,0.45)]"
      : "border-white/55 bg-[linear-gradient(135deg,rgba(255,255,255,0.74),rgba(234,249,255,0.66),rgba(255,244,228,0.58))] shadow-[0_30px_90px_rgba(13,76,99,0.12)]";
  const ambientGlowClass =
    theme === "winter"
      ? "bg-[radial-gradient(circle_at_18%_22%,rgba(56,189,248,0.34),transparent_50%),radial-gradient(circle_at_82%_18%,rgba(147,197,253,0.28),transparent_45%)]"
      : "bg-[radial-gradient(circle_at_12%_15%,rgba(125,211,252,0.4),transparent_48%),radial-gradient(circle_at_82%_14%,rgba(253,224,71,0.3),transparent_42%)]";

  return (
    <motion.section
      className="section-space relative"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
    >
      <div
        className={`pointer-events-none absolute inset-x-0 top-8 -z-10 h-[26rem] rounded-[2.4rem] blur-3xl ${ambientGlowClass}`}
      />

      <div className={`wow-card relative overflow-hidden rounded-[2.2rem] border p-6 ${catalogSurfaceClass} sm:p-8 lg:p-10`}>
        <div className="absolute -left-10 top-6 h-36 w-36 rounded-full bg-sky-200/45 blur-3xl dark:bg-sky-800/30" />
        <div className="absolute right-0 top-0 h-44 w-44 rounded-full bg-amber-200/35 blur-3xl dark:bg-cyan-700/20" />

        <div className="relative z-10 grid gap-8 xl:grid-cols-[1.2fr_0.8fr] xl:items-end">
          <div className="max-w-4xl">
            <p className="text-sm font-medium tracking-[0.08em] text-slate-500 underline decoration-slate-300/80 underline-offset-6 dark:text-slate-300/70 dark:decoration-white/20">
              {copy.breadcrumb}
            </p>
            <h1 className="mt-5 max-w-3xl font-heading text-4xl tracking-tight text-slate-950 dark:text-slate-50 sm:text-5xl">
              {copy.title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 dark:text-slate-200/80">
              {copy.description}
            </p>
          </div>

          <div className="sea-panel p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700 dark:text-sky-300">
              {siteCopy.catalog.toolbarLabel}
            </p>
            <h2 className="mt-3 font-heading text-3xl text-slate-950 dark:text-slate-50">
              {copy.collections}
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-200/80">
              {copy.summary}
            </p>
            <div className="mt-5 flex items-center gap-3 text-sm text-slate-500 dark:text-slate-300/70">
              <span className="inline-flex rounded-full bg-sky-100 px-3 py-1 font-semibold text-sky-800 dark:bg-sky-950/55 dark:text-sky-200">
                {products.length}
              </span>
              <span>{siteCopy.catalog.matchCountSuffix}</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {typeCards.map((item) => {
            const active = activeTypes.includes(item.type);
            const Icon = item.icon;
            const count = products.filter((product) => product.type === item.type).length;

            return (
              <button
                key={item.type}
                type="button"
                onClick={() => toggleType(item.type)}
                className={`group relative overflow-hidden rounded-[1.8rem] border px-5 py-5 text-left transition duration-300 ${
                  active
                    ? "border-sky-500 bg-sky-950/90 text-white shadow-[0_20px_40px_rgba(8,58,90,0.25)] dark:border-sky-300 dark:bg-sky-200/18"
                    : "border-white/60 bg-white/78 text-slate-900 shadow-[0_20px_50px_rgba(13,76,99,0.08)] hover:-translate-y-1 hover:border-sky-300 hover:shadow-[0_24px_55px_rgba(13,76,99,0.12)] dark:border-white/10 dark:bg-slate-950/58 dark:text-slate-100"
                }`}
              >
                <div className={`absolute inset-0 bg-gradient-to-br opacity-80 ${item.accentClass} dark:opacity-15`} />
                <div className="relative z-10 flex items-start justify-between gap-4">
                  <div>
                    <Icon className={`size-5 ${active ? "text-white" : "text-sky-700 dark:text-sky-300"}`} />
                    <p className="mt-4 text-base font-semibold">
                      {typeLabels[language][item.type]}
                    </p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${active ? "bg-white/15 text-white" : "bg-white/80 text-slate-600 dark:bg-slate-900/80 dark:text-slate-200"}`}>
                    {count}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {favoriteProducts.length > 0 ? (
        <div className="mt-10 space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-950/50">
              <Heart className="size-5 fill-rose-500 text-rose-500" />
            </div>
            <h2 className="font-heading text-2xl text-slate-900 dark:text-slate-50">
              {siteCopy.catalog.favorites}
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {favoriteProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-10">
        <ProductExplorer products={products} />
      </div>
    </motion.section>
  );
}
