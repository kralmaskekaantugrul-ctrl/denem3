import type { LocalizedText } from "@/types/site";

export type ProductType = "wedding" | "corporate" | "souvenir" | "seasonal";
export type ProductMaterial = "acrylic" | "wood" | "ceramic" | "mixed";
export type ProductSize = "small" | "medium" | "large";
export type ProductOrigin = "turkiye" | "greece";
export type ProductSizeFilter = ProductSize | "all";
export type ProductSort = "featured" | "price-asc" | "price-desc";

export type Product = {
  id: string;
  slug: string;
  name: LocalizedText;
  type: ProductType;
  material: ProductMaterial;
  size: ProductSize;
  origin: ProductOrigin;
  price: number;
  highlight: LocalizedText;
  teaser: LocalizedText;
  imageFile: string;
  imageSrc: string;
};
