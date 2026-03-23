"use client";

import type { ReactNode } from "react";
import { ChevronDown, SlidersHorizontal, Sparkles } from "lucide-react";

import {
  materialLabels,
  originLabels,
  siteContent,
  sizeLabels,
  typeLabels,
} from "@/content/site-content";
import { useSitePreferences } from "@/components/site/site-preferences-provider";
import { cn } from "@/lib/utils";
import { Slider } from "@/components/ui/slider";
import { useProductFiltersStore } from "@/store/use-product-filters";
import type {
  ProductMaterial,
  ProductOrigin,
  ProductSizeFilter,
  ProductType,
} from "@/types/product";

const typeOptions: ProductType[] = [
  "wedding",
  "corporate",
  "souvenir",
  "seasonal",
];
const materialOptions: ProductMaterial[] = [
  "acrylic",
  "wood",
  "ceramic",
  "mixed",
];
const originOptions: ProductOrigin[] = ["turkiye", "greece"];

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full px-3 py-2 text-sm font-semibold transition",
        active
          ? "bg-sky-600 text-white shadow-sm dark:bg-sky-400 dark:text-slate-950"
          : "border border-white/55 bg-white/80 text-slate-700 hover:border-sky-200 hover:text-slate-950 dark:border-white/10 dark:bg-slate-900/55 dark:text-slate-100",
      )}
    >
      {children}
    </button>
  );
}

function FilterSection({
  title,
  children,
  defaultOpen = true,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details
      open={defaultOpen}
      className="group overflow-hidden rounded-[1.5rem] border border-white/60 bg-white/80 dark:border-white/10 dark:bg-slate-950/58"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 text-sm font-semibold text-slate-900 [&::-webkit-details-marker]:hidden dark:text-slate-50">
        <span>{title}</span>
        <ChevronDown className="size-4 text-slate-400 transition group-open:rotate-180 dark:text-slate-500" />
      </summary>
      <div className="border-t border-slate-100 px-4 py-4 dark:border-white/10">{children}</div>
    </details>
  );
}

export function ProductFilterSidebar({
  matchCount,
  sticky = true,
  className,
}: {
  matchCount: number;
  sticky?: boolean;
  className?: string;
}) {
  const { language } = useSitePreferences();
  const copy = siteContent[language];

  const {
    activeTypes,
    activeMaterials,
    activeOrigins,
    size,
    priceRange,
    toggleType,
    toggleMaterial,
    toggleOrigin,
    setSize,
    setPriceRange,
    reset,
  } = useProductFiltersStore();

  return (
    <aside
      className={cn(
        "grid gap-4",
        sticky ? "sticky top-28 self-start" : "",
        className,
      )}
    >
      <div className="sea-panel overflow-hidden p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-sky-700 dark:text-sky-300">
              {copy.catalog.toolbarLabel}
            </p>
            <h3 className="mt-2 font-heading text-3xl text-slate-950 dark:text-slate-50">
              {copy.catalog.filtersTitle}
            </h3>
          </div>
          <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-800 dark:bg-sky-950/55 dark:text-sky-200">
            {matchCount} {copy.catalog.matchCountSuffix}
          </span>
        </div>

        <div className="mt-5 rounded-[1.5rem] border border-white/60 bg-white/65 p-4 dark:border-white/10 dark:bg-slate-900/50">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-50">
            <SlidersHorizontal className="size-4 text-sky-700 dark:text-sky-300" />
            {copy.catalog.toolbarTitle}
          </div>
          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-200/80">
            {copy.catalog.description}
          </p>
        </div>
      </div>

      <div className="grid gap-3">
        <FilterSection title={copy.catalog.origin}>
          <div className="flex flex-wrap gap-2">
            {originOptions.map((option) => (
              <FilterChip
                key={option}
                active={activeOrigins.includes(option)}
                onClick={() => toggleOrigin(option)}
              >
                {originLabels[language][option]}
              </FilterChip>
            ))}
          </div>
        </FilterSection>

        <FilterSection title={copy.catalog.eyebrow}>
          <div className="flex flex-wrap gap-2">
            {typeOptions.map((option) => (
              <FilterChip
                key={option}
                active={activeTypes.includes(option)}
                onClick={() => toggleType(option)}
              >
                {typeLabels[language][option]}
              </FilterChip>
            ))}
          </div>
        </FilterSection>

        <FilterSection title={copy.catalog.size}>
          <div className="flex flex-wrap gap-2">
            <FilterChip active={size === "all"} onClick={() => setSize("all" as ProductSizeFilter)}>
              {copy.catalog.allSizes}
            </FilterChip>
            <FilterChip active={size === "small"} onClick={() => setSize("small" as ProductSizeFilter)}>
              {sizeLabels[language].small}
            </FilterChip>
            <FilterChip active={size === "medium"} onClick={() => setSize("medium" as ProductSizeFilter)}>
              {sizeLabels[language].medium}
            </FilterChip>
            <FilterChip active={size === "large"} onClick={() => setSize("large" as ProductSizeFilter)}>
              {sizeLabels[language].large}
            </FilterChip>
          </div>
        </FilterSection>

        <FilterSection title={copy.catalog.material}>
          <div className="flex flex-wrap gap-2">
            {materialOptions.map((option) => (
              <FilterChip
                key={option}
                active={activeMaterials.includes(option)}
                onClick={() => toggleMaterial(option)}
              >
                {materialLabels[language][option]}
              </FilterChip>
            ))}
          </div>
        </FilterSection>

        <FilterSection title={copy.catalog.priceRange}>
          <div className="grid gap-4">
            <div className="flex items-center justify-between gap-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
              <span>{copy.catalog.priceRange}</span>
              <span className="text-slate-500 dark:text-slate-300/75">
                {priceRange[0]} - {priceRange[1]} EUR
              </span>
            </div>
            <Slider
              min={0}
              max={60}
              step={2}
              value={priceRange}
              onValueChange={(values) => {
                const range = Array.isArray(values) ? values : [0, 60];
                setPriceRange([range[0] ?? 0, range[1] ?? 60]);
              }}
            />
          </div>
        </FilterSection>

        <button
          type="button"
          onClick={reset}
          className="inline-flex h-12 items-center justify-center rounded-[1.2rem] bg-slate-950 px-5 text-sm font-semibold text-white transition hover:bg-sky-700 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300"
        >
          {copy.catalog.resetFilters}
        </button>

        <div className="rounded-[1.5rem] border border-sky-100 bg-sky-50/70 p-4 dark:border-sky-900/40 dark:bg-sky-950/20">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-0.5 size-4 shrink-0 text-sky-700 dark:text-sky-300" />
            <p className="text-sm leading-7 text-slate-700 dark:text-slate-100/80">
              {copy.contact.description}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
