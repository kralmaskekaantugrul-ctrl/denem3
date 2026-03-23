import { AdminWorkspace } from "@/components/account/admin-workspace";
import { SiteShell } from "@/components/site/site-shell";

export default function AdminPage() {
  return (
    <SiteShell>
      <main className="site-container pb-20 pt-6">
        <AdminWorkspace />
      </main>
    </SiteShell>
  );
}
