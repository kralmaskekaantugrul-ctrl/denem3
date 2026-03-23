import { UserDashboard } from "@/components/account/user-dashboard";
import { SiteShell } from "@/components/site/site-shell";

export default function DashboardPage() {
  return (
    <SiteShell>
      <main className="site-container pb-20 pt-6">
        <UserDashboard />
      </main>
    </SiteShell>
  );
}
