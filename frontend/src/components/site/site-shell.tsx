"use client";

import type { ReactNode } from "react";

import { CatalogBootstrap } from "@/components/site/catalog-bootstrap";
import { PanelBootstrap } from "@/components/site/panel-bootstrap";
import { ThemeAtmosphereBackdrop } from "@/components/site/theme-atmosphere-backdrop";
import { SiteHeader } from "@/components/site/site-header";
import { useRuntimeSiteCopy } from "@/components/site/use-runtime-site-copy";

export function SiteShell({ children }: { children: ReactNode }) {
  const copy = useRuntimeSiteCopy();

  return (
    <>
      <ThemeAtmosphereBackdrop />
      <CatalogBootstrap />
      <PanelBootstrap />
      <div className="relative z-10">
        <SiteHeader />
        {children}
        <footer className="pb-10">
          <div className="site-container">
            <div className="sea-panel flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-3xl">
                <p className="font-heading text-2xl text-slate-950 dark:text-slate-50">
                  Bornshop
                </p>
                <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-200/80">
                  {copy.footer.statement}
                </p>
              </div>
              <p className="text-sm leading-7 text-slate-500 dark:text-slate-300/75">
                {copy.footer.note}
              </p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
