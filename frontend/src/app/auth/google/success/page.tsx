"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { getBackendBootstrap, getBackendCurrentUser } from "@/api/backend-panel";
import { useBornshopAppStore } from "@/store/use-bornshop-app-store";

export default function GoogleAuthSuccessPage() {
  const router = useRouter();
  const hydratePanelData = useBornshopAppStore((state) => state.hydratePanelData);
  const [message, setMessage] = useState("Google oturumu dogrulaniyor...");

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const user = await getBackendCurrentUser();
      if (!user || cancelled) {
        setMessage("Google oturumu tamamlanamadi.");
        return;
      }

      const bootstrap = await getBackendBootstrap(user.id);
      if (bootstrap && !cancelled) {
        hydratePanelData({
          currentUser: bootstrap.currentUser ?? user,
          users: bootstrap.users,
          tickets: bootstrap.tickets,
          siteSettings: bootstrap.siteSettings,
          editableContent: bootstrap.editableContent,
        });
      }

      if (!cancelled) {
        router.replace(user.role === "admin" ? "/admin" : "/dashboard");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [hydratePanelData, router]);

  return (
    <main className="site-container py-24">
      <div className="sea-panel mx-auto max-w-xl rounded-[2rem] px-8 py-12 text-center">
        <h1 className="font-heading text-3xl text-slate-950 dark:text-slate-50">
          Bornshop
        </h1>
        <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-200/80">
          {message}
        </p>
      </div>
    </main>
  );
}
