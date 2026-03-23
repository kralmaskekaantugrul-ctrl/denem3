"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Layers3, PackageCheck, Store } from "lucide-react";

import { useRuntimeSiteCopy } from "@/components/site/use-runtime-site-copy";
import { useBornshopAppStore } from "@/store/use-bornshop-app-store";
import { Badge } from "@/components/ui/badge";

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.25 },
  transition: { duration: 0.6, ease: "easeOut" as const },
};

export function HeroSection() {
  const copy = useRuntimeSiteCopy();
  const heroImageSrc = useBornshopAppStore((state) => state.siteSettings.heroImageSrc);

  return (
    <section className="section-space">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <motion.div
          className="sea-panel wow-card relative overflow-hidden p-6 sm:p-8 lg:p-10"
          {...fadeUp}
        >
          <motion.span
            className="wow-orb left-6 top-14 h-20 w-28 bg-sky-200/60 dark:bg-sky-500/30"
            animate={{ opacity: [0.38, 0.68, 0.38] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.span
            className="wow-orb bottom-8 right-10 h-24 w-24 bg-amber-200/55 dark:bg-cyan-400/20"
            animate={{ opacity: [0.35, 0.62, 0.35] }}
            transition={{ duration: 5.4, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
          />
          <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-sky-300 to-transparent dark:via-sky-400/60" />
          <div className="mb-5 flex flex-wrap gap-2">
            <Badge
              variant="secondary"
              className="rounded-full px-3 py-1 text-[0.72rem] tracking-[0.2em]"
            >
              Bornshop
            </Badge>
            <Badge
              variant="outline"
              className="rounded-full border-white/55 bg-white/75 px-3 py-1 text-[0.72rem] tracking-[0.2em] dark:border-white/10 dark:bg-slate-900/70"
            >
              Europe Ready
            </Badge>
          </div>

          <p className="eyebrow-tag mb-4">{copy.hero.eyebrow}</p>
          <h1 className="max-w-3xl font-heading text-5xl tracking-tight text-slate-950 dark:text-slate-50 sm:text-6xl lg:text-7xl">
            {copy.hero.title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 dark:text-slate-200/80 sm:text-lg">
            {copy.hero.description}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="wow-button h-12"
            >
              {copy.hero.primaryCta}
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {copy.hero.highlights.map((item, index) => {
              const Icon = [PackageCheck, Store, Layers3][index] ?? PackageCheck;

              return (
                <div
                  key={item.title}
                  className="rounded-3xl border border-white/60 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/72"
                >
                  <Icon className="mb-3 size-5 text-sky-700 dark:text-sky-300" />
                  <h2 className="font-heading text-xl text-slate-900 dark:text-slate-50">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-200/80">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </motion.div>

        <motion.div className="grid gap-4" {...fadeUp}>
          <div className="sea-panel overflow-hidden p-4">
            <div className="relative h-[23rem] overflow-hidden rounded-[1.8rem]">
              <Image
                src={heroImageSrc}
                alt="Bornshop featured magnet"
                fill
                sizes="(min-width: 1024px) 36rem, 100vw"
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,16,32,0.02),rgba(4,16,32,0.72))]" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <p className="text-xs tracking-[0.2em] text-sky-100/70">BORNSHOP</p>
                <p className="mt-2 font-heading text-3xl">{copy.hero.sideTitle}</p>
                <p className="mt-3 max-w-md text-sm leading-7 text-sky-100/85">
                  {copy.hero.sideDescription}
                </p>
              </div>
            </div>
          </div>

          <div className="sea-panel p-5">
            <p className="eyebrow-tag mb-4">{copy.hero.featureTitle}</p>
            <ul className="grid gap-3 text-sm leading-7 text-slate-600 dark:text-slate-200/80">
              {copy.hero.featurePoints.map((point) => (
                <li
                  key={point}
                  className="rounded-[1.4rem] border border-white/55 bg-white/75 px-4 py-3 dark:border-white/10 dark:bg-slate-900/72"
                >
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
