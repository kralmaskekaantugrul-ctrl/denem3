"use client";

import Link from "next/link";
import { useState } from "react";
import Image from "next/image";

import { createBackendTicket, ensureBackendUserSession } from "@/api/backend-panel";
import { filesToAttachmentInputs } from "@/lib/file-assets";
import { useSitePreferences } from "@/components/site/site-preferences-provider";
import { cn } from "@/lib/utils";
import { useBornshopAppStore } from "@/store/use-bornshop-app-store";
import type { TicketAttachmentInput } from "@/types/panel";
import type { Product } from "@/types/product";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const copyByLanguage = {
  tr: {
    trigger: "Teklif Al",
    title: "Satici ile iletisime gec",
    description: "Once hizli iletisim kanallarini kullanabilir veya giris yapip bu urun icin ticket acabilirsin.",
    call: "Telefon",
    instagram: "Instagram",
    ticket: "Ticket Olustur",
    loginRequired: "Ticket acmak icin once giris yapman gerekiyor.",
    loginAction: "Giris Yap",
    subject: "Konu",
    message: "Mesaj",
    send: "Gonder",
    attach: "Gorsel ekle",
    failed: "Ticket kaydedilemedi.",
    success: "Ticket olusturuldu.",
  },
  en: {
    trigger: "Request Offer",
    title: "Contact the seller",
    description: "Use direct contact options first or sign in to open a ticket for this product.",
    call: "Phone",
    instagram: "Instagram",
    ticket: "Create Ticket",
    loginRequired: "You need to sign in before opening a ticket.",
    loginAction: "Login",
    subject: "Subject",
    message: "Message",
    send: "Send",
    attach: "Attach image",
    failed: "Ticket could not be saved.",
    success: "Ticket created successfully.",
  },
  el: {
    trigger: "Request Offer",
    title: "Contact seller",
    description: "Use direct contact options first or sign in to open a ticket for this product.",
    call: "Phone",
    instagram: "Instagram",
    ticket: "Create Ticket",
    loginRequired: "You need to sign in before opening a ticket.",
    loginAction: "Login",
    subject: "Subject",
    message: "Message",
    send: "Send",
    attach: "Attach image",
    failed: "Ticket could not be saved.",
    success: "Ticket created successfully.",
  },
  es: {
    trigger: "Solicitar oferta",
    title: "Contactar con el vendedor",
    description: "Usa canales directos o inicia sesion para abrir un ticket para este producto.",
    call: "Telefono",
    instagram: "Instagram",
    ticket: "Crear ticket",
    loginRequired: "Debes iniciar sesion para abrir un ticket.",
    loginAction: "Iniciar sesion",
    subject: "Asunto",
    message: "Mensaje",
    send: "Enviar",
    attach: "Adjuntar imagen",
    failed: "No se pudo guardar el ticket.",
    success: "Ticket creado correctamente.",
  },
};

export function ProductContactDialog({
  product,
  triggerClassName,
}: {
  product: Product;
  triggerClassName?: string;
}) {
  const { language, contentLanguage } = useSitePreferences();
  const copy = copyByLanguage[language];
  const currentUserId = useBornshopAppStore((state) => state.currentUserId);
  const users = useBornshopAppStore((state) => state.users);
  const siteSettings = useBornshopAppStore((state) => state.siteSettings);
  const hydratePanelData = useBornshopAppStore((state) => state.hydratePanelData);
  const [subject, setSubject] = useState(`${product.name[contentLanguage]} teklif talebi`);
  const [message, setMessage] = useState(product.teaser[contentLanguage]);
  const [attachments, setAttachments] = useState<TicketAttachmentInput[]>([]);
  const [feedback, setFeedback] = useState("");
  const currentUser = users.find((user) => user.id === currentUserId);

  return (
    <Dialog>
      <DialogTrigger
        className={cn(
          "inline-flex h-11 items-center justify-center rounded-full bg-sky-700 px-4 text-sm font-semibold text-white shadow-sm dark:bg-sky-400 dark:text-slate-950",
          triggerClassName,
        )}
      >
        {copy.trigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{copy.title}</DialogTitle>
          <DialogDescription>{copy.description}</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <a
              href={`tel:${siteSettings.supportPhone.replace(/\s+/g, "")}`}
              className="rounded-[1.4rem] border border-white/55 bg-white/75 px-4 py-4 text-sm font-semibold text-slate-900 dark:border-white/10 dark:bg-slate-900/72 dark:text-slate-100"
            >
              {copy.call}
              <div className="mt-2 text-xs font-normal">{siteSettings.supportPhone}</div>
            </a>
            <a
              href={siteSettings.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-[1.4rem] border border-white/55 bg-white/75 px-4 py-4 text-sm font-semibold text-slate-900 dark:border-white/10 dark:bg-slate-900/72 dark:text-slate-100"
            >
              {copy.instagram}
              <div className="mt-2 text-xs font-normal">{siteSettings.instagramUrl}</div>
            </a>
          </div>

          {!currentUserId ? (
            <div className="rounded-[1.4rem] border border-white/55 bg-white/70 p-4 text-sm dark:border-white/10 dark:bg-slate-900/60">
              <p>{copy.loginRequired}</p>
              <Link href="/login" className="mt-3 inline-flex text-sm font-semibold text-sky-700 dark:text-sky-300">
                {copy.loginAction}
              </Link>
            </div>
          ) : (
            <div className="grid gap-3 rounded-[1.4rem] border border-white/55 bg-white/70 p-4 dark:border-white/10 dark:bg-slate-900/60">
              <input
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder={copy.subject}
                className="h-11 rounded-xl border border-input bg-transparent px-3 text-sm outline-none"
              />
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                rows={5}
                placeholder={copy.message}
                className="min-h-32 rounded-xl border border-input bg-transparent px-3 py-3 text-sm leading-7 outline-none"
              />
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center rounded-full border border-white/55 bg-white/75 px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm dark:border-white/10 dark:bg-slate-900/72 dark:text-slate-100">
                  {copy.attach}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={async (event) => {
                      const files = event.target.files;
                      if (!files || files.length === 0) return;
                      setAttachments(await filesToAttachmentInputs(files));
                      event.target.value = "";
                    }}
                  />
                </label>
                <Button
                  type="button"
                  onClick={async () => {
                    if (!currentUserId) {
                      setFeedback(copy.loginRequired);
                      return;
                    }

                    if (!currentUser) {
                      setFeedback(copy.loginRequired);
                      return;
                    }

                    const ensured = await ensureBackendUserSession(currentUser);
                    if (ensured.bootstrap || ensured.currentUser) {
                      hydratePanelData({
                        currentUser: ensured.currentUser ?? undefined,
                        users: ensured.bootstrap?.users,
                        tickets: ensured.bootstrap?.tickets,
                        siteSettings: ensured.bootstrap?.siteSettings,
                        editableContent: ensured.bootstrap?.editableContent,
                      });
                    }

                    const result = await createBackendTicket(ensured.currentUserId, {
                      subject,
                      message,
                      productId: product.id,
                      productName: product.name[contentLanguage],
                      attachments,
                    });

                    if (!result) {
                      setFeedback(copy.failed);
                      return;
                    }

                    const refreshed = await ensureBackendUserSession(currentUser);
                    if (refreshed.bootstrap || refreshed.currentUser) {
                      hydratePanelData({
                        currentUser: refreshed.currentUser ?? undefined,
                        users: refreshed.bootstrap?.users,
                        tickets: refreshed.bootstrap?.tickets,
                        siteSettings: refreshed.bootstrap?.siteSettings,
                        editableContent: refreshed.bootstrap?.editableContent,
                      });
                    }

                    setFeedback(copy.success);
                    if (result.id) {
                      setAttachments([]);
                    }
                  }}
                >
                  {copy.ticket}
                </Button>
              </div>
              {attachments && attachments.length > 0 ? (
                <div className="grid gap-2 sm:grid-cols-3">
                  {attachments.map((attachment: TicketAttachmentInput) => (
                    <Image
                      key={`${product.id}-${attachment.name}`}
                      src={attachment.src}
                      alt={attachment.name}
                      width={240}
                      height={160}
                      unoptimized
                      className="h-24 w-full rounded-xl object-cover"
                    />
                  ))}
                </div>
              ) : null}
              {feedback ? <div className="text-sm">{feedback}</div> : null}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
