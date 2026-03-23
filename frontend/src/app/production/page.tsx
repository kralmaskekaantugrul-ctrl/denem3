import { ProductionSection } from "@/components/site/site-sections";
import { SiteShell } from "@/components/site/site-shell";

export default function ProductionPage() {
  return (
    <SiteShell>
      <main className="site-container pb-20">
        <ProductionSection />
      </main>
    </SiteShell>
  );
}
