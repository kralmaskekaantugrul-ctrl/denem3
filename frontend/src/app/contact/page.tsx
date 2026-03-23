import { ContactSection } from "@/components/site/site-sections";
import { SiteShell } from "@/components/site/site-shell";

export default function ContactPage() {
  return (
    <SiteShell>
      <main className="site-container pb-20">
        <ContactSection />
      </main>
    </SiteShell>
  );
}
