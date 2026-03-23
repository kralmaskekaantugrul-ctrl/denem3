"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Globe2, Menu, MoonStar, SunMedium } from "lucide-react";

import { logoutBackendSession } from "@/api/backend-panel";
import { panelContent } from "@/content/panel-content";
import { languageLabels, siteContent } from "@/content/site-content";
import { BornshopLogo } from "@/components/site/bornshop-logo";
import { useSitePreferences } from "@/components/site/site-preferences-provider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useBornshopAppStore } from "@/store/use-bornshop-app-store";
import type { SiteLanguage } from "@/types/site";

const languageOptions: SiteLanguage[] = ["tr", "en", "el", "es"];
const compactLanguageLabels: Record<SiteLanguage, string> = {
  tr: "TR",
  en: "EN",
  el: "EL",
  es: "ES",
};

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { language, setLanguage, theme, setTheme, hydrated } = useSitePreferences();
  const copy = siteContent[language];
  const panelCopy = panelContent[language];
  const users = useBornshopAppStore((state) => state.users);
  const currentUserId = useBornshopAppStore((state) => state.currentUserId);
  const logout = useBornshopAppStore((state) => state.logout);

  const currentUser = users.find((user) => user.id === currentUserId);

  const navItems = [
    { href: "/products", label: copy.header.products },
    { href: "/about", label: copy.header.about },
    { href: "/production", label: copy.header.production },
    { href: "/social", label: copy.header.social },
    { href: "/contact", label: copy.header.contact },
  ];

  return (
    <header className="sticky top-0 z-50 pt-2 lg:pt-4">
      <div className="site-container">
        <div className="header-shell px-3 py-2 sm:px-4 sm:py-3 lg:px-5 lg:py-4">
          <div className="flex items-center justify-between gap-3 lg:grid lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-center lg:gap-3">
            <Link href="/" className="flex h-11 min-w-0 shrink-0 items-center gap-2 sm:h-12 lg:h-14 lg:gap-3">
              <BornshopLogo className="size-9 sm:size-10 lg:size-11" />
              <p className="font-heading text-[1.28rem] leading-none tracking-[0.04em] whitespace-nowrap text-slate-950 dark:text-slate-50 sm:text-[1.45rem] lg:text-[1.9rem] lg:tracking-[0.08em]">
                Bornshop
              </p>
            </Link>

            <div className="hidden min-w-0 flex-1 justify-center lg:flex">
              <nav className="flex min-w-0 max-w-full items-center justify-center gap-1 rounded-full border border-white/45 bg-white/42 px-2 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] dark:border-white/10 dark:bg-white/[0.04]">
                {navItems.map((item) => {
                  const active = pathname === item.href;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold transition xl:px-4 ${
                        active
                          ? "bg-sky-600 text-white dark:bg-sky-400 dark:text-slate-950"
                          : "text-slate-700 hover:bg-white/65 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/8 dark:hover:text-white"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="hidden min-h-14 shrink-0 items-center gap-2 lg:flex lg:flex-nowrap lg:justify-end">
              <div className="flex shrink-0 items-center gap-2 rounded-full border border-white/55 bg-white/72 p-1 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
                <button
                  type="button"
                  onClick={() => setTheme("summer")}
                  className={`theme-chip ${theme === "summer" ? "theme-chip-active" : ""}`}
                  aria-label="Light theme"
                >
                  <SunMedium className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("winter")}
                  className={`theme-chip ${theme === "winter" ? "theme-chip-active" : ""}`}
                  aria-label="Dark theme"
                >
                  <MoonStar className="size-4" />
                </button>
              </div>

              <label className="relative shrink-0">
                <span className="sr-only">{copy.header.language}</span>
                <Globe2 className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-sky-700 dark:text-sky-300" />
                <select
                  value={language}
                  onChange={(event) => setLanguage(event.target.value as SiteLanguage)}
                  title={languageLabels[language]}
                  className="h-10 w-[5.5rem] rounded-full border border-white/55 bg-white/75 pl-9 pr-8 text-sm font-semibold text-slate-900 shadow-sm outline-none transition hover:-translate-y-0.5 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:border-white/10 dark:bg-slate-900/72 dark:text-slate-100"
                >
                  {languageOptions.map((option) => (
                    <option key={option} value={option}>
                      {compactLanguageLabels[option]}
                    </option>
                  ))}
                </select>
              </label>

              {!hydrated ? (
                <div className="h-10 w-32 rounded-full border border-white/55 bg-white/65 dark:border-white/10 dark:bg-slate-900/72" />
              ) : !currentUser ? (
                <div className="flex items-center gap-2">
                  <Link
                    href="/login"
                    className="inline-flex min-w-[5.75rem] justify-center whitespace-nowrap rounded-full border border-white/55 bg-white/75 px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm dark:border-white/10 dark:bg-slate-900/72 dark:text-slate-100"
                  >
                    {panelCopy.auth.login}
                  </Link>
                  <Link
                    href="/register"
                    className="inline-flex min-w-[5.75rem] justify-center whitespace-nowrap rounded-full bg-sky-700 px-4 py-2 text-sm font-semibold text-white shadow-sm dark:bg-sky-400 dark:text-slate-950"
                  >
                    {panelCopy.auth.register}
                  </Link>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    href={currentUser.role === "admin" ? "/admin" : "/dashboard"}
                    className="inline-flex min-w-[7rem] justify-center whitespace-nowrap rounded-full border border-white/55 bg-white/75 px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm dark:border-white/10 dark:bg-slate-900/72 dark:text-slate-100"
                  >
                    {currentUser.role === "admin" ? panelCopy.auth.admin : panelCopy.auth.dashboard}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      void logoutBackendSession();
                      router.push("/");
                    }}
                    className="inline-flex min-w-[6.75rem] justify-center whitespace-nowrap rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white dark:bg-white dark:text-slate-950"
                  >
                    {panelCopy.auth.logout}
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 lg:hidden">
              <Dialog open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <DialogTrigger className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/55 bg-white/75 text-slate-900 shadow-sm dark:border-white/10 dark:bg-slate-900/72 dark:text-slate-100">
                  <Menu className="size-5" />
                </DialogTrigger>
                {mobileMenuOpen ? (
                  <DialogContent className="max-h-[85vh] overflow-y-auto rounded-[1.5rem] p-0 sm:max-w-md">
                    <DialogHeader className="border-b border-white/10 p-5">
                      <DialogTitle>Bornshop</DialogTitle>
                      <DialogDescription>{copy.header.products}</DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-3 p-5">
                      <div className="mb-1 flex items-center justify-between gap-3 rounded-[0.9rem] border border-white/45 bg-white/65 p-2 dark:border-white/10 dark:bg-slate-900/70">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setTheme("summer")}
                            className={`theme-chip ${theme === "summer" ? "theme-chip-active" : ""}`}
                            aria-label="Light theme"
                          >
                            <SunMedium className="size-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setTheme("winter")}
                            className={`theme-chip ${theme === "winter" ? "theme-chip-active" : ""}`}
                            aria-label="Dark theme"
                          >
                            <MoonStar className="size-4" />
                          </button>
                        </div>

                        <label className="relative shrink-0">
                          <span className="sr-only">{copy.header.language}</span>
                          <Globe2 className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-sky-700 dark:text-sky-300" />
                          <select
                            value={language}
                            onChange={(event) => setLanguage(event.target.value as SiteLanguage)}
                            title={languageLabels[language]}
                            className="h-10 w-[4.8rem] rounded-full border border-white/55 bg-white/75 pl-9 pr-6 text-sm font-semibold text-slate-900 shadow-sm outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:border-white/10 dark:bg-slate-900/72 dark:text-slate-100"
                          >
                            {languageOptions.map((option) => (
                              <option key={option} value={option}>
                                {compactLanguageLabels[option]}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>

                      {navItems.map((item) => {
                        const active = pathname === item.href;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className={`inline-flex h-11 items-center justify-center rounded-[0.9rem] px-4 text-sm font-semibold ${
                              active
                                ? "bg-sky-600 text-white dark:bg-sky-400 dark:text-slate-950"
                                : "border border-white/45 bg-white/65 text-slate-800 dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-100"
                            }`}
                          >
                            {item.label}
                          </Link>
                        );
                      })}

                      {!hydrated ? (
                        <div className="h-11 rounded-[0.9rem] border border-white/55 bg-white/65 dark:border-white/10 dark:bg-slate-900/72" />
                      ) : !currentUser ? (
                        <div className="grid gap-2 pt-2">
                          <Link
                            href="/login"
                            onClick={() => setMobileMenuOpen(false)}
                            className="inline-flex h-11 items-center justify-center rounded-[0.9rem] border border-white/55 bg-white/75 px-4 text-sm font-semibold text-slate-900 dark:border-white/10 dark:bg-slate-900/72 dark:text-slate-100"
                          >
                            {panelCopy.auth.login}
                          </Link>
                          <Link
                            href="/register"
                            onClick={() => setMobileMenuOpen(false)}
                            className="inline-flex h-11 items-center justify-center rounded-[0.9rem] bg-sky-700 px-4 text-sm font-semibold text-white dark:bg-sky-400 dark:text-slate-950"
                          >
                            {panelCopy.auth.register}
                          </Link>
                        </div>
                      ) : (
                        <div className="grid gap-2 pt-2">
                          <Link
                            href={currentUser.role === "admin" ? "/admin" : "/dashboard"}
                            onClick={() => setMobileMenuOpen(false)}
                            className="inline-flex h-11 items-center justify-center rounded-[0.9rem] border border-white/55 bg-white/75 px-4 text-sm font-semibold text-slate-900 dark:border-white/10 dark:bg-slate-900/72 dark:text-slate-100"
                          >
                            {currentUser.role === "admin" ? panelCopy.auth.admin : panelCopy.auth.dashboard}
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              logout();
                              void logoutBackendSession();
                              setMobileMenuOpen(false);
                              router.push("/");
                            }}
                            className="inline-flex h-11 items-center justify-center rounded-[0.9rem] bg-slate-900 px-4 text-sm font-semibold text-white dark:bg-white dark:text-slate-950"
                          >
                            {panelCopy.auth.logout}
                          </button>
                        </div>
                      )}
                    </div>
                  </DialogContent>
                ) : null}
              </Dialog>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
