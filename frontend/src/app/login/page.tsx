import { LoginPanel } from "@/components/account/login-panel";
import { SiteShell } from "@/components/site/site-shell";

export default function LoginPage() {
  return (
    <SiteShell>
      <main className="site-container pb-20 pt-6">
        <div className="mx-auto max-w-5xl">
          <LoginPanel />
        </div>
      </main>
    </SiteShell>
  );
}
