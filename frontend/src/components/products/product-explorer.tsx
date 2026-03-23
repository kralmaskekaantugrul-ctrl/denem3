"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowDownWideNarrow, SlidersHorizontal } from "lucide-react";

import { siteContent, sortLabels } from "@/content/site-content";
import { ProductFilterSidebar } from "@/components/filters/product-filter-sidebar";
import { ProductCard } from "@/components/products/product-card";
import { useSitePreferences } from "@/components/site/site-preferences-provider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useProductFiltersStore } from "@/store/use-product-filters";
import type { Product } from "@/types/product";

export function ProductExplorer({ products }: { products: Product[] }) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const { language } = useSitePreferences();
  const copy = siteContent[language];

  const {
    activeTypes,
    activeMaterials,
    activeOrigins,
    size,
    priceRange,
    sortBy,
    setSortBy,
  } = useProductFiltersStore();

  let filteredProducts = products.filter((product) => {
    const matchesType =
      activeTypes.length === 0 || activeTypes.includes(product.type);
    const matchesMaterial =
      activeMaterials.length === 0 || activeMaterials.includes(product.material);
    const matchesOrigin =
      activeOrigins.length === 0 || activeOrigins.includes(product.origin);
    const matchesSize = size === "all" || product.size === size;
    const matchesPrice =
      product.price >= priceRange[0] && product.price <= priceRange[1];

    return (
      matchesType &&
      matchesMaterial &&
      matchesOrigin &&
      matchesSize &&
      matchesPrice
    );
  });

  if (sortBy === "price-asc") {
    filteredProducts = [...filteredProducts].sort((a, b) => a.price - b.price);
  }

  if (sortBy === "price-desc") {
    filteredProducts = [...filteredProducts].sort((a, b) => b.price - a.price);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
      <div className="hidden xl:block">
        <ProductFilterSidebar matchCount={filteredProducts.length} />
      </div>

      <div className="grid gap-5">
        <div className="sea-panel flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-sky-700 dark:text-sky-300">
              {copy.catalog.toolbarLabel}
            </p>
            <h3 className="mt-2 font-heading text-3xl text-slate-900 dark:text-slate-50">
              {copy.catalog.toolbarTitle}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <Dialog open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
              <DialogTrigger className="inline-flex h-11 items-center gap-2 rounded-full border border-white/60 bg-white/80 px-4 text-sm font-semibold text-slate-900 shadow-sm xl:hidden dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-100">
                <SlidersHorizontal className="size-4 text-sky-700 dark:text-sky-300" />
                {copy.catalog.filtersTitle}
              </DialogTrigger>
              {mobileFiltersOpen ? (
                <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
                  <DialogHeader>
                    <DialogTitle>{copy.catalog.filtersTitle}</DialogTitle>
                    <DialogDescription>{copy.catalog.description}</DialogDescription>
                  </DialogHeader>
                  <ProductFilterSidebar
                    matchCount={filteredProducts.length}
                    sticky={false}
                    className="pb-2"
                  />
                </DialogContent>
              ) : null}
            </Dialog>

            <DropdownMenu>
              <DropdownMenuTrigger className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 shadow-sm dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-100">
                <ArrowDownWideNarrow className="size-4 text-sky-700 dark:text-sky-300" />
                {copy.catalog.sortTrigger}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel>{copy.catalog.sortMenuLabel}</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={sortBy}
                  onValueChange={(value) =>
                    setSortBy(value as "featured" | "price-asc" | "price-desc")
                  }
                >
                  <DropdownMenuRadioItem value="featured">
                    {sortLabels[language].featured}
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="price-asc">
                    {sortLabels[language]["price-asc"]}
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="price-desc">
                    {sortLabels[language]["price-desc"]}
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {filteredProducts.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.18 }}
              transition={{ duration: 0.45, delay: index * 0.03, ease: "easeOut" }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="sea-panel rounded-[1.7rem] p-8 text-center">
            <p className="text-sm font-semibold tracking-[0.18em] text-sky-700 dark:text-sky-300">
              {copy.catalog.emptyEyebrow}
            </p>
            <h3 className="mt-3 font-heading text-3xl text-slate-900 dark:text-slate-50">
              {copy.catalog.emptyTitle}
            </h3>
            <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-200/80">
              {copy.catalog.emptyDescription}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
