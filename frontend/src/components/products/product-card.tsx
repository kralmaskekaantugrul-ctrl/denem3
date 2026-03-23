"use client";

import Image from "next/image";
import { Heart, Sparkles } from "lucide-react";

import {
  materialLabels,
  originLabels,
  siteContent,
  sizeLabels,
  typeLabels,
} from "@/content/site-content";
import { useRouter } from "next/navigation";
import { ProductContactDialog } from "@/components/products/product-contact-dialog";
import { useSitePreferences } from "@/components/site/site-preferences-provider";
import { useBornshopAppStore } from "@/store/use-bornshop-app-store";
import type { Product } from "@/types/product";

function buildProductSku(product: Product) {
  const code = product.slug.replace(/[^a-z0-9]/gi, "").slice(0, 8).toUpperCase();
  return `BRS-${code || product.id.slice(0, 6).toUpperCase()}`;
}

export function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const { language, contentLanguage } = useSitePreferences();
  const currentUserId = useBornshopAppStore((state) => state.currentUserId);
  const favorites = useBornshopAppStore((state) => state.favorites);
  const toggleFavorite = useBornshopAppStore((state) => state.toggleFavorite);
  const copy = siteContent[language];
  const sku = buildProductSku(product);
  const isFavorite = favorites.includes(product.id);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.9rem] border border-white/70 bg-white/88 shadow-[0_22px_65px_rgba(15,84,106,0.1)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_26px_75px_rgba(15,84,106,0.16)] dark:border-white/10 dark:bg-slate-950/78 dark:shadow-[0_22px_65px_rgba(0,0,0,0.38)]">
      <div className="relative p-3 sm:p-4">
        <button
          type="button"
          aria-label="Favorite"
          onClick={() => {
            if (currentUserId) {
              toggleFavorite(product.id);
            } else {
              router.push("/login");
            }
          }}
          className="absolute right-5 top-5 z-10 inline-flex size-10 items-center justify-center rounded-full border border-white/75 bg-white/92 text-rose-500 shadow-sm transition hover:scale-105 dark:border-white/10 dark:bg-slate-950/72 sm:right-7 sm:top-7"
        >
          <Heart className={`size-4 ${isFavorite ? "fill-rose-500 text-rose-500" : ""}`} />
        </button>

        <div className="relative overflow-hidden rounded-[1.7rem] bg-[radial-gradient(circle_at_top,rgba(186,230,253,0.55),rgba(255,255,255,0.92)_48%,rgba(244,247,250,0.88))] p-4 dark:bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.18),rgba(15,23,42,0.86)_55%,rgba(9,14,28,0.9))] sm:p-6">
          <div className="relative mx-auto aspect-[4/4.5] max-w-[260px]">
            <Image
              src={product.imageSrc}
              alt={product.name[contentLanguage]}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1536px) 50vw, 33vw"
              className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 px-4 pb-4 pt-1 sm:px-5 sm:pb-5">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-sky-800 dark:bg-sky-950/50 dark:text-sky-200">
            {typeLabels[language][product.type]}
          </span>
          <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-300/70">
            {originLabels[language][product.origin]}
          </span>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-300/70">
            SKU: {sku}
          </p>
          <h3 className="font-heading text-[1.35rem] leading-tight text-slate-950 dark:text-slate-50 sm:text-[1.65rem]">
            {product.name[contentLanguage]}
          </h3>
          <p className="text-sm leading-7 text-slate-600 dark:text-slate-200/80">
            {product.teaser[contentLanguage]}
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-2 sm:grid-cols-3">
          <div className="flex h-full flex-col items-center justify-center rounded-[1.2rem] border border-white/55 bg-white/72 px-2 py-3 text-center dark:border-white/10 dark:bg-slate-900/55">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-300/70">
              {copy.catalog.fields.material}
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-50">
              {materialLabels[language][product.material]}
            </p>
          </div>
          <div className="flex h-full flex-col items-center justify-center rounded-[1.2rem] border border-white/55 bg-white/72 px-2 py-3 text-center dark:border-white/10 dark:bg-slate-900/55">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-300/70">
              {copy.catalog.fields.size}
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-50">
              {sizeLabels[language][product.size]}
            </p>
          </div>
          <div className="flex h-full flex-col items-center justify-center rounded-[1.2rem] border border-white/55 bg-white/72 px-2 py-3 text-center dark:border-white/10 dark:bg-slate-900/55">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-300/70">
              {copy.catalog.fields.price}
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-50">
              {product.price} EUR
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-[1.4rem] border border-sky-100 bg-sky-50/78 p-4 text-sm leading-7 text-slate-700 dark:border-sky-900/40 dark:bg-sky-950/24 dark:text-slate-100/80">
          <Sparkles className="mt-1 size-4 shrink-0 text-sky-700 dark:text-sky-300" />
          <p>{product.highlight[contentLanguage]}</p>
        </div>

        <div className="rounded-[1.4rem] border border-white/55 bg-white/70 p-4 dark:border-white/10 dark:bg-slate-900/55">
          <div className="mb-4 flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500 dark:text-slate-300/70">
                {copy.catalog.fields.price}
              </p>
              <p className="mt-2 font-heading text-3xl text-slate-950 dark:text-slate-50">
                {product.price} EUR
              </p>
            </div>
            <p className="text-xs leading-6 text-slate-500 dark:text-slate-300/70 sm:text-right">
              {originLabels[language][product.origin]}
              <br />
              {typeLabels[language][product.type]}
            </p>
          </div>

          <ProductContactDialog
            product={product}
            triggerClassName="wow-button h-12 w-full rounded-[1.1rem]"
          />
        </div>
      </div>
    </article>
  );
}
