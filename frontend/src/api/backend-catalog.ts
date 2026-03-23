import type { AdminCategory } from "@/types/panel";
import type { Product } from "@/types/product";

type BackendCatalogResponse = {
  categories: AdminCategory[];
  products: Product[];
};

function getApiBaseUrl() {
  if (typeof window !== "undefined") {
    const runtimeValue = (
      window as typeof window & {
        __NEXT_PUBLIC_API_URL__?: string;
      }
    ).__NEXT_PUBLIC_API_URL__;

    if (runtimeValue) {
      return runtimeValue;
    }
  }

  return process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8080";
}

export async function getBackendCatalog(): Promise<BackendCatalogResponse | null> {
  try {
    const response = await fetch(`${getApiBaseUrl()}/api/v1/catalog`, {
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as BackendCatalogResponse;
  } catch {
    return null;
  }
}
