import { RegisterPanel } from "@/components/account/register-panel";
import { SiteShell } from "@/components/site/site-shell";

export default function RegisterPage() {
  return (
    <SiteShell>
      <main className="site-container pb-20 pt-6">
        <div className="mx-auto max-w-5xl">
          <RegisterPanel />
        </div>
      </main>
    </SiteShell>
  );
}
