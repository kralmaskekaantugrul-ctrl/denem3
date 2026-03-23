"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Compass, Globe2, Handshake, Instagram, Package2, Send } from "lucide-react";

import { materialLabels, originLabels } from "@/content/site-content";
import { GalleryCarousel } from "@/components/site/gallery-carousel";
import { useRuntimeSiteCopy } from "@/components/site/use-runtime-site-copy";
import { useSitePreferences } from "@/components/site/site-preferences-provider";
import { useBornshopAppStore } from "@/store/use-bornshop-app-store";

const sectionMotion = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.55, ease: "easeOut" as const },
};

export function ProductsSection() {
  const { language, contentLanguage } = useSitePreferences();
  const copy = useRuntimeSiteCopy();
  const products = useBornshopAppStore((state) => state.products);
  const catalogCta = {
    tr: "Tum urunleri ac",
    en: "Open full catalog",
    el: "Open full catalog",
    es: "Abrir catalogo completo",
  }[language];

  const galleryItems = products.slice(0, 6).map((product) => ({
    id: product.id,
    title: product.name[contentLanguage],
    subtitle: `${originLabels[language][product.origin]} / ${materialLabels[language][product.material]}`,
    imageSrc: product.imageSrc,
  }));

  return (
    <motion.section id="products" className="section-space" {...sectionMotion}>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="eyebrow-tag mb-3">{copy.gallery.eyebrow}</p>
          <h2 className="font-heading text-4xl tracking-tight text-slate-950 dark:text-slate-50 sm:text-5xl">
            {copy.gallery.title}
          </h2>
        </div>
        <p className="max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-200/80">
          {copy.gallery.description}
        </p>
      </div>

      <GalleryCarousel items={galleryItems} />

      <div className="mt-12 mb-6 max-w-3xl">
        <p className="eyebrow-tag mb-3">{copy.catalog.eyebrow}</p>
        <h2 className="font-heading text-4xl tracking-tight text-slate-950 dark:text-slate-50 sm:text-5xl">
          {copy.catalog.title}
        </h2>
        <p className="mt-4 text-base leading-8 text-slate-600 dark:text-slate-200/80">
          {copy.catalog.description}
        </p>
      </div>

      <div className="mt-8">
        <Link
          href="/products"
          className="wow-button h-12"
        >
          {catalogCta}
        </Link>
      </div>
    </motion.section>
  );
}

export function AboutSection() {
  const copy = useRuntimeSiteCopy();

  return (
    <motion.section id="about" className="section-space" {...sectionMotion}>
      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="sea-panel wow-card p-6 sm:p-8">
          <p className="eyebrow-tag mb-4">{copy.about.eyebrow}</p>
          <h2 className="font-heading text-4xl tracking-tight text-slate-950 dark:text-slate-50 sm:text-5xl">
            {copy.about.title}
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 dark:text-slate-200/80">
            {copy.about.description}
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {copy.about.stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-[1.6rem] border border-white/60 bg-white/74 p-4 text-center dark:border-white/10 dark:bg-slate-900/72"
              >
                <p className="font-heading text-3xl text-slate-950 dark:text-slate-50">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300/80">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-4">
          {copy.about.cards.map((card, index) => {
            const Icon = [Compass, Handshake, Package2][index] ?? Compass;

            return (
              <div key={card.title} className="sea-panel wow-card p-5 transition hover:-translate-y-1">
                <Icon className="size-5 text-sky-700 dark:text-sky-300" />
                <h3 className="mt-4 font-heading text-2xl text-slate-950 dark:text-slate-50">
                  {card.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-200/80">
                  {card.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}

export function ProductionSection() {
  const copy = useRuntimeSiteCopy();

  return (
    <motion.section id="production" className="section-space" {...sectionMotion}>
      <div className="sea-panel wow-card overflow-hidden p-6 sm:p-8">
        <div className="mb-8 max-w-3xl">
          <p className="eyebrow-tag mb-3">{copy.production.eyebrow}</p>
          <h2 className="font-heading text-4xl tracking-tight text-slate-950 dark:text-slate-50 sm:text-5xl">
            {copy.production.title}
          </h2>
          <p className="mt-4 text-base leading-8 text-slate-600 dark:text-slate-200/80">
            {copy.production.description}
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {copy.production.cards.map((card, index) => {
            const Icon = [Package2, Globe2, Send][index] ?? Package2;

            return (
              <div
                key={card.title}
                className="wow-card rounded-[1.8rem] border border-white/60 bg-white/78 p-5 transition hover:-translate-y-1 dark:border-white/10 dark:bg-slate-900/72"
              >
                <Icon className="size-5 text-sky-700 dark:text-sky-300" />
                <h3 className="mt-4 font-heading text-2xl text-slate-950 dark:text-slate-50">
                  {card.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-200/80">
                  {card.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}

export function SocialSection() {
  const { language } = useSitePreferences();
  const copy = useRuntimeSiteCopy();
  const instagramButtonLabel = {
    tr: "Instagram'a git",
    en: "Open Instagram",
    el: "Open Instagram",
    es: "Abrir Instagram",
  }[language];

  return (
    <motion.section id="social" className="section-space" {...sectionMotion}>
      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="sea-panel wow-card p-6 sm:p-8">
          <p className="eyebrow-tag mb-3">{copy.social.eyebrow}</p>
          <h2 className="font-heading text-4xl tracking-tight text-slate-950 dark:text-slate-50 sm:text-5xl">
            {copy.social.title}
          </h2>
          <p className="mt-5 text-base leading-8 text-slate-600 dark:text-slate-200/80">
            {copy.social.description}
          </p>

          <div className="mt-8">
            <a
              href="https://www.instagram.com/bornshopgr/"
              target="_blank"
              rel="noreferrer"
              className="wow-button wow-button-soft h-12"
            >
              <Instagram className="size-4 text-sky-700 dark:text-sky-300" />
              {instagramButtonLabel}
            </a>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-1">
          {copy.social.cards.map((card) => (
            <div key={card.title} className="sea-panel wow-card p-5 transition hover:-translate-y-1">
              <h3 className="font-heading text-2xl text-slate-950 dark:text-slate-50">
                {card.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-200/80">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

export function ContactSection() {
  const copy = useRuntimeSiteCopy();

  return (
    <motion.section id="contact" className="section-space" {...sectionMotion}>
      <div className="sea-panel wow-card p-6 sm:p-8">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="eyebrow-tag mb-3">{copy.contact.eyebrow}</p>
            <h2 className="font-heading text-4xl tracking-tight text-slate-950 dark:text-slate-50 sm:text-5xl">
              {copy.contact.title}
            </h2>
          </div>
          <p className="max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-200/80">
            {copy.contact.description}
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {copy.contact.cards.map((card) => (
            <div
              key={card.title}
              className="wow-card rounded-[1.8rem] border border-white/60 bg-white/78 p-5 transition hover:-translate-y-1 dark:border-white/10 dark:bg-slate-900/72"
            >
              <h3 className="font-heading text-2xl text-slate-950 dark:text-slate-50">
                {card.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-200/80">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
