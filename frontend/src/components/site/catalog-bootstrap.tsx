"use client";

import { useEffect, useRef } from "react";

import { getBackendCatalog } from "@/api/backend-catalog";
import { useBornshopAppStore } from "@/store/use-bornshop-app-store";

export function CatalogBootstrap() {
  const replaceCatalogData = useBornshopAppStore(
    (state) => state.replaceCatalogData,
  );
  const bootedRef = useRef(false);

  useEffect(() => {
    if (bootedRef.current) {
      return;
    }

    bootedRef.current = true;
    let cancelled = false;

    void getBackendCatalog().then((payload) => {
      if (!payload || cancelled) {
        return;
      }

      replaceCatalogData(payload);
    });

    return () => {
      cancelled = true;
    };
  }, [replaceCatalogData]);

  return null;
}
