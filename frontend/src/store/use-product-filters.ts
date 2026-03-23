"use client";

import { create } from "zustand";

import type {
  ProductMaterial,
  ProductOrigin,
  ProductSizeFilter,
  ProductSort,
  ProductType,
} from "@/types/product";

type PriceRange = [number, number];

type ProductFilterState = {
  activeTypes: ProductType[];
  activeMaterials: ProductMaterial[];
  activeOrigins: ProductOrigin[];
  size: ProductSizeFilter;
  priceRange: PriceRange;
  sortBy: ProductSort;
  toggleType: (value: ProductType) => void;
  toggleMaterial: (value: ProductMaterial) => void;
  toggleOrigin: (value: ProductOrigin) => void;
  setSize: (value: ProductSizeFilter) => void;
  setPriceRange: (value: PriceRange) => void;
  setSortBy: (value: ProductSort) => void;
  reset: () => void;
};

const initialState = {
  activeTypes: [],
  activeMaterials: [],
  activeOrigins: [],
  size: "all" as ProductSizeFilter,
  priceRange: [0, 60] as PriceRange,
  sortBy: "featured" as ProductSort,
};

function toggleValue<T>(currentValues: T[], nextValue: T) {
  if (currentValues.includes(nextValue)) {
    return currentValues.filter((value) => value !== nextValue);
  }

  return [...currentValues, nextValue];
}

export const useProductFiltersStore = create<ProductFilterState>((set) => ({
  ...initialState,
  toggleType: (value) =>
    set((state) => ({
      activeTypes: toggleValue(state.activeTypes, value),
    })),
  toggleMaterial: (value) =>
    set((state) => ({
      activeMaterials: toggleValue(state.activeMaterials, value),
    })),
  toggleOrigin: (value) =>
    set((state) => ({
      activeOrigins: toggleValue(state.activeOrigins, value),
    })),
  setSize: (value) => set({ size: value }),
  setPriceRange: (value) => set({ priceRange: value }),
  setSortBy: (value) => set({ sortBy: value }),
  reset: () => set(initialState),
}));
