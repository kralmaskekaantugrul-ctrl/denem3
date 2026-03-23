import { AboutSection } from "@/components/site/site-sections";
import { SiteShell } from "@/components/site/site-shell";

export default function AboutPage() {
  return (
    <SiteShell>
      <main className="site-container pb-20">
        <AboutSection />
      </main>
    </SiteShell>
  );
}
