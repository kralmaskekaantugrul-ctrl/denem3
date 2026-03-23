"use client";

import { ThemeIntroSplash } from "@/components/site/theme-intro-splash";
import { HeroSection } from "@/components/site/hero-section";
import {
  AboutSection,
  ContactSection,
  ProductionSection,
  ProductsSection,
  SocialSection,
} from "@/components/site/site-sections";
import { SiteShell } from "@/components/site/site-shell";

export function StorefrontPage() {
  return (
    <SiteShell>
      <ThemeIntroSplash />
      <main className="site-container pb-20">
        <HeroSection />
        <ProductsSection />
        <AboutSection />
        <ProductionSection />
        <SocialSection />
        <ContactSection />
      </main>
    </SiteShell>
  );
}
