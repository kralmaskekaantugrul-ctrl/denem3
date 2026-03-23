import { SocialSection } from "@/components/site/site-sections";
import { SiteShell } from "@/components/site/site-shell";

export default function SocialPage() {
  return (
    <SiteShell>
      <main className="site-container pb-20">
        <SocialSection />
      </main>
    </SiteShell>
  );
}
