"use client";

import { useEffect } from "react";

import { ensureBackendUserSession, getBackendBootstrap } from "@/api/backend-panel";
import { useBornshopAppStore } from "@/store/use-bornshop-app-store";

export function PanelBootstrap() {
  const currentUserId = useBornshopAppStore((state) => state.currentUserId);
  const hydratePanelData = useBornshopAppStore((state) => state.hydratePanelData);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const session = useBornshopAppStore.getState();
      const currentUser = session.users.find((user) => user.id === currentUserId);

      if (!currentUserId || !currentUser) {
        const payload = await getBackendBootstrap(undefined);
        if (!payload || cancelled) {
          return;
        }

        hydratePanelData({
          currentUser: payload.currentUser,
          users: payload.users,
          tickets: payload.tickets,
          siteSettings: payload.siteSettings,
          editableContent: payload.editableContent,
        });
        return;
      }

      const ensured = await ensureBackendUserSession(currentUser);
      if (cancelled) {
        return;
      }

      hydratePanelData({
        currentUser: ensured.currentUser ?? undefined,
        users: ensured.bootstrap?.users,
        tickets: ensured.bootstrap?.tickets,
        siteSettings: ensured.bootstrap?.siteSettings,
        editableContent: ensured.bootstrap?.editableContent,
      });
    })();

    return () => {
      cancelled = true;
    };
  }, [currentUserId, hydratePanelData]);

  return null;
}
