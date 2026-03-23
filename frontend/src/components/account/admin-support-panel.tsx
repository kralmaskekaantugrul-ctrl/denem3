"use client";

import { useMemo, useState } from "react";
import { Eye, EyeOff, Trash2 } from "lucide-react";

import {
  adminReplyBackendTicket,
  deleteBackendTicket,
  getBackendBootstrap,
  setBackendTicketStatus,
} from "@/api/backend-panel";
import { SupportTicketCard } from "@/components/support/support-ticket-card";
import { useBornshopAppStore } from "@/store/use-bornshop-app-store";
import type { SiteLanguage } from "@/types/site";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const copyByLanguage = {
  tr: {
    title: "Destek ve ticket merkezi",
    empty: "Henuz destek kaydi yok.",
    listTitle: "Ticket listesi",
    sortLabel: "Siralama",
    sortRecent: "En son guncellenen",
    sortOldest: "En eski guncellenen",
    sortStatus: "Duruma gore",
    openConversation: "Sohbeti ac",
    closeConversation: "Listeye don",
    remove: "Sil",
    owner: "Musteri",
    updated: "Guncelleme",
    deleteConfirm: "Bu ticket tamamen silinecek. Devam etmek istiyor musun?",
    deleteFailed: "Ticket silinemedi.",
    deleteSuccess: "Ticket silindi.",
    adminMissing: "Admin oturumu bulunamadi.",
    messageFailed: "Destek mesaji kaydedilemedi.",
    messageSuccess: "Mesaj gonderildi.",
    statusFailed: "Ticket durumu guncellenemedi.",
    statusSuccess: "Ticket durumu guncellendi.",
  },
  en: {
    title: "Support and ticket center",
    empty: "No support records yet.",
    listTitle: "Ticket list",
    sortLabel: "Sort",
    sortRecent: "Recently updated",
    sortOldest: "Oldest updated",
    sortStatus: "By status",
    openConversation: "Open chat",
    closeConversation: "Back to list",
    remove: "Delete",
    owner: "Customer",
    updated: "Updated",
    deleteConfirm: "This ticket will be deleted permanently. Continue?",
    deleteFailed: "Ticket could not be deleted.",
    deleteSuccess: "Ticket deleted.",
    adminMissing: "Admin session is missing.",
    messageFailed: "Support message could not be saved.",
    messageSuccess: "Message sent.",
    statusFailed: "Ticket status could not be updated.",
    statusSuccess: "Ticket status updated.",
  },
  el: {
    title: "Κέντρο υποστήριξης και ticket",
    empty: "Δεν υπάρχουν ακόμα καταχωρήσεις υποστήριξης.",
    listTitle: "Λίστα ticket",
    sortLabel: "Ταξινόμηση",
    sortRecent: "Πιο πρόσφατα ενημερωμένα",
    sortOldest: "Πιο παλιά ενημερωμένα",
    sortStatus: "Κατά κατάσταση",
    openConversation: "Άνοιγμα συνομιλίας",
    closeConversation: "Επιστροφή στη λίστα",
    remove: "Διαγραφή",
    owner: "Πελάτης",
    updated: "Ενημέρωση",
    deleteConfirm: "Αυτό το ticket θα διαγραφεί οριστικά. Συνέχεια;",
    deleteFailed: "Το ticket δεν διαγράφηκε.",
    deleteSuccess: "Το ticket διαγράφηκε.",
    adminMissing: "Η συνεδρία διαχειριστή λείπει.",
    messageFailed: "Το μήνυμα υποστήριξης δεν αποθηκεύτηκε.",
    messageSuccess: "Το μήνυμα στάλθηκε.",
    statusFailed: "Η κατάσταση του ticket δεν ενημερώθηκε.",
    statusSuccess: "Η κατάσταση του ticket ενημερώθηκε.",
  },
  es: {
    title: "Centro de soporte y tickets",
    empty: "Todavia no hay registros de soporte.",
    listTitle: "Lista de tickets",
    sortLabel: "Ordenar",
    sortRecent: "Actualizados recientemente",
    sortOldest: "Actualizados primero",
    sortStatus: "Por estado",
    openConversation: "Abrir chat",
    closeConversation: "Volver a la lista",
    remove: "Eliminar",
    owner: "Cliente",
    updated: "Actualizado",
    deleteConfirm: "Este ticket se eliminara de forma permanente. Continuar?",
    deleteFailed: "No se pudo eliminar el ticket.",
    deleteSuccess: "Ticket eliminado.",
    adminMissing: "No hay sesion de administrador.",
    messageFailed: "No se pudo guardar el mensaje de soporte.",
    messageSuccess: "Mensaje enviado.",
    statusFailed: "No se pudo actualizar el estado del ticket.",
    statusSuccess: "Estado del ticket actualizado.",
  },
} satisfies Record<SiteLanguage, Record<string, string>>;

const statusPriority = {
  open: 0,
  waiting: 1,
  resolved: 2,
} as const;

export function AdminSupportPanel({ language }: { language: SiteLanguage }) {
  const copy = copyByLanguage[language];
  const tickets = useBornshopAppStore((state) => state.tickets);
  const users = useBornshopAppStore((state) => state.users);
  const currentUserId = useBornshopAppStore((state) => state.currentUserId);
  const hydratePanelData = useBornshopAppStore((state) => state.hydratePanelData);
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<"recent" | "oldest" | "status">("recent");
  const [feedback, setFeedback] = useState("");

  const sortedTickets = useMemo(
    () =>
      [...tickets].sort((left, right) => {
        if (sortMode === "oldest") {
          return left.updatedAt.localeCompare(right.updatedAt);
        }

        if (sortMode === "status") {
          const leftRank = statusPriority[left.status];
          const rightRank = statusPriority[right.status];
          if (leftRank !== rightRank) {
            return leftRank - rightRank;
          }
        }

        return right.updatedAt.localeCompare(left.updatedAt);
      }),
    [sortMode, tickets],
  );

  const activeTicket = activeTicketId ? tickets.find((ticket) => ticket.id === activeTicketId) ?? null : null;

  const refreshBootstrap = async () => {
    if (!currentUserId) {
      setFeedback(copy.adminMissing);
      return null;
    }

    const bootstrap = await getBackendBootstrap(currentUserId);
    if (bootstrap) {
      hydratePanelData({
        currentUser: bootstrap.currentUser,
        users: bootstrap.users,
        tickets: bootstrap.tickets,
        siteSettings: bootstrap.siteSettings,
        editableContent: bootstrap.editableContent,
      });
    }

    return bootstrap;
  };

  const removeTicket = async (ticketId: string) => {
    if (!currentUserId) {
      setFeedback(copy.adminMissing);
      return;
    }

    if (!window.confirm(copy.deleteConfirm)) {
      return;
    }

    const removed = await deleteBackendTicket(currentUserId, ticketId);
    if (!removed.ok) {
      setFeedback(removed.error || copy.deleteFailed);
      return;
    }

    await refreshBootstrap();
    if (activeTicketId === ticketId) {
      setActiveTicketId(null);
    }
    setFeedback(copy.deleteSuccess);
  };

  return (
    <Card className="sea-panel border-none">
      <CardHeader>
        <CardTitle>{copy.title}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.25rem] border border-white/55 bg-white/70 px-4 py-3 dark:border-white/10 dark:bg-slate-950/60">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{copy.listTitle}</p>
            <p className="text-xs text-slate-500 dark:text-slate-300/75">{sortedTickets.length}</p>
          </div>
          {!activeTicket ? (
            <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-300/80">
              {copy.sortLabel}
              <select
                value={sortMode}
                onChange={(event) => setSortMode(event.target.value as "recent" | "oldest" | "status")}
                className="h-9 rounded-full border border-white/55 bg-white px-3 text-xs font-semibold normal-case text-slate-800 dark:border-white/10 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="recent">{copy.sortRecent}</option>
                <option value="oldest">{copy.sortOldest}</option>
                <option value="status">{copy.sortStatus}</option>
              </select>
            </label>
          ) : (
            <Button
              type="button"
              variant="outline"
              onClick={() => setActiveTicketId(null)}
              className="rounded-full"
            >
              <EyeOff className="mr-2 size-4" />
              {copy.closeConversation}
            </Button>
          )}
        </div>

        {feedback ? (
          <div className="rounded-[1rem] border border-white/55 bg-white/65 px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60">
            {feedback}
          </div>
        ) : null}

        {sortedTickets.length === 0 ? <p className="text-sm">{copy.empty}</p> : null}

        {!activeTicket
          ? sortedTickets.map((ticket) => {
              const owner = users.find((user) => user.id === ticket.userId);
              return (
                <div
                  key={ticket.id}
                  className="rounded-[1.4rem] border border-white/55 bg-white/72 px-4 py-4 dark:border-white/10 dark:bg-slate-950/60"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <strong className="text-slate-900 dark:text-slate-50">{ticket.subject}</strong>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-200/80">
                        {copy.owner}: {owner?.fullName ?? copy.owner}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-300/70">
                        {copy.updated}: {new Date(ticket.updatedAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-white/55 bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-700 dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-200">
                        {ticket.status}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        className="rounded-full"
                        onClick={() => setActiveTicketId(ticket.id)}
                        title={copy.openConversation}
                      >
                        <Eye className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className="rounded-full text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300"
                        onClick={() => {
                          void removeTicket(ticket.id);
                        }}
                        title={copy.remove}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })
          : (() => {
              const owner = users.find((user) => user.id === activeTicket.userId);
              return (
                <SupportTicketCard
                  language={language}
                  ticket={activeTicket}
                  mode="admin"
                  ownerLabel={owner?.fullName ?? copy.owner}
                  ownerSecondary={owner?.email || owner?.phone}
                  onReply={async (payload) => {
                    if (!currentUserId) {
                      return { ok: false, message: copy.adminMissing };
                    }

                    const nextTicket = await adminReplyBackendTicket(currentUserId, activeTicket.id, {
                      message: payload.message,
                      status: payload.status,
                      attachments: payload.attachments,
                    });

                    if (!nextTicket) {
                      return { ok: false, message: copy.messageFailed };
                    }

                    await refreshBootstrap();
                    return { ok: true, message: copy.messageSuccess };
                  }}
                  onStatusChange={async (status) => {
                    if (!currentUserId) {
                      return { ok: false, message: copy.adminMissing };
                    }

                    const nextTicket = await setBackendTicketStatus(currentUserId, activeTicket.id, status);
                    if (!nextTicket) {
                      return { ok: false, message: copy.statusFailed };
                    }

                    await refreshBootstrap();
                    return { ok: true, message: copy.statusSuccess };
                  }}
                />
              );
            })()}
      </CardContent>
    </Card>
  );
}
