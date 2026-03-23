"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ExternalLink, Image as ImageIcon, X } from "lucide-react";

import { filesToAttachmentInputs } from "@/lib/file-assets";
import type {
  ReplyTicketInput,
  SupportTicket,
  TicketAttachmentInput,
  TicketStatus,
} from "@/types/panel";
import type { SiteLanguage } from "@/types/site";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type SupportTicketCardProps = {
  language: SiteLanguage;
  ticket: SupportTicket;
  mode: "user" | "admin";
  ownerLabel?: string;
  ownerSecondary?: string;
  onReply: (payload: ReplyTicketInput) => Promise<{ ok: boolean; message: string }>;
  onStatusChange?: (status: TicketStatus) => Promise<{ ok: boolean; message: string }>;
};

type PreviewAttachment = {
  src: string;
  name: string;
  sizeLabel: string;
};

const copyByLanguage = {
  tr: {
    customer: "Musteri",
    product: "Urun",
    status: "Durum",
    open: "Acik",
    waiting: "Beklemede",
    resolved: "Cozuldu",
    attach: "Gorsel ekle",
    send: "Mesaj gonder",
    sending: "Gonderiliyor...",
    replyPlaceholder: "Mesajinizi yazin",
    noMessages: "Henuz mesaj yok.",
    shortMessage: "Mesaj en az 2 karakter olmali.",
    created: "Olusturma",
    updated: "Guncelleme",
    preview: "Onizle",
    openNewTab: "Yeni sekmede ac",
    removeAttachment: "Kaldir",
  },
  en: {
    customer: "Customer",
    product: "Product",
    status: "Status",
    open: "Open",
    waiting: "Waiting",
    resolved: "Resolved",
    attach: "Attach image",
    send: "Send message",
    sending: "Sending...",
    replyPlaceholder: "Write your message",
    noMessages: "No messages yet.",
    shortMessage: "Message must be at least 2 characters.",
    created: "Created",
    updated: "Updated",
    preview: "Preview",
    openNewTab: "Open in new tab",
    removeAttachment: "Remove",
  },
  el: {
    customer: "Customer",
    product: "Product",
    status: "Status",
    open: "Open",
    waiting: "Waiting",
    resolved: "Resolved",
    attach: "Attach image",
    send: "Send message",
    sending: "Sending...",
    replyPlaceholder: "Write your message",
    noMessages: "No messages yet.",
    shortMessage: "Message must be at least 2 characters.",
    created: "Created",
    updated: "Updated",
    preview: "Preview",
    openNewTab: "Open in new tab",
    removeAttachment: "Remove",
  },
  es: {
    customer: "Cliente",
    product: "Producto",
    status: "Estado",
    open: "Abierto",
    waiting: "En espera",
    resolved: "Resuelto",
    attach: "Adjuntar imagen",
    send: "Enviar mensaje",
    sending: "Enviando...",
    replyPlaceholder: "Escribe tu mensaje",
    noMessages: "Todavia no hay mensajes.",
    shortMessage: "El mensaje debe tener al menos 2 caracteres.",
    created: "Creado",
    updated: "Actualizado",
    preview: "Vista previa",
    openNewTab: "Abrir en una nueva pestana",
    removeAttachment: "Eliminar",
  },
} satisfies Record<SiteLanguage, Record<string, string>>;

function formatDateLabel(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString();
}

export function SupportTicketCard({
  language,
  ticket,
  mode,
  ownerLabel,
  ownerSecondary,
  onReply,
  onStatusChange,
}: SupportTicketCardProps) {
  const copy = copyByLanguage[language];
  const [message, setMessage] = useState("");
  const [attachments, setAttachments] = useState<TicketAttachmentInput[]>([]);
  const [feedback, setFeedback] = useState("");
  const [feedbackError, setFeedbackError] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [previewAttachment, setPreviewAttachment] = useState<PreviewAttachment | null>(null);

  const statusLabels = useMemo(
    () => ({
      open: copy.open,
      waiting: copy.waiting,
      resolved: copy.resolved,
    }),
    [copy.open, copy.resolved, copy.waiting],
  );

  const statusBadgeClass =
    ticket.status === "resolved"
      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/35 dark:text-emerald-300"
      : ticket.status === "waiting"
        ? "bg-amber-100 text-amber-700 dark:bg-amber-900/35 dark:text-amber-300"
        : "bg-sky-100 text-sky-800 dark:bg-sky-950/50 dark:text-sky-200";

  return (
    <div className="rounded-[1.6rem] border border-white/55 bg-white/72 p-4 dark:border-white/10 dark:bg-slate-950/60">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <strong className="text-base text-slate-950 dark:text-slate-50">{ticket.subject}</strong>
          {ticket.productName ? (
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-200/80">
              {copy.product}: {ticket.productName}
            </p>
          ) : null}
          {ownerLabel ? (
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-200/80">
              {copy.customer}: {ownerLabel}
              {ownerSecondary ? ` / ${ownerSecondary}` : ""}
            </p>
          ) : null}
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-300/70">
            {copy.created}: {formatDateLabel(ticket.createdAt)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-300/70">
            {copy.updated}: {formatDateLabel(ticket.updatedAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === "admin" && onStatusChange ? (
            <select
              value={ticket.status}
              disabled={isUpdatingStatus}
              onChange={async (event) => {
                setIsUpdatingStatus(true);
                const result = await onStatusChange(event.target.value as TicketStatus);
                setFeedbackError(!result.ok);
                setFeedback(result.message);
                setIsUpdatingStatus(false);
              }}
              className="h-10 rounded-xl border border-input bg-white px-3 text-sm disabled:cursor-not-allowed disabled:opacity-70 dark:bg-slate-950/60"
            >
              <option value="open">
                {copy.status}: {copy.open}
              </option>
              <option value="waiting">
                {copy.status}: {copy.waiting}
              </option>
              <option value="resolved">
                {copy.status}: {copy.resolved}
              </option>
            </select>
          ) : null}
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold tracking-[0.16em] ${statusBadgeClass}`}
          >
            {statusLabels[ticket.status]}
          </span>
        </div>
      </div>

      <div className="mt-4 grid gap-3">
        {ticket.messages.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-300/70">{copy.noMessages}</p>
        ) : null}

        {ticket.messages.map((entry) => (
          <div
            key={entry.id}
            className={`rounded-[1.3rem] p-4 ${
              entry.authorRole === "admin"
                ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950"
                : "bg-sky-50 text-slate-900 dark:bg-sky-950/40 dark:text-slate-50"
            }`}
          >
            <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-[0.18em]">
              <span>{entry.authorName}</span>
              <span>{formatDateLabel(entry.createdAt)}</span>
            </div>
            <p className="mt-3 text-sm leading-7">{entry.message}</p>

            {entry.attachments.length > 0 ? (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {entry.attachments.map((attachment) => (
                  <button
                    key={attachment.id}
                    type="button"
                    onClick={() =>
                      setPreviewAttachment({
                        src: attachment.src,
                        name: attachment.name,
                        sizeLabel: attachment.sizeLabel,
                      })
                    }
                    className="grid gap-2 rounded-[1.1rem] border border-white/25 bg-white/10 p-2 text-left transition hover:-translate-y-0.5 hover:bg-white/20"
                  >
                    <Image
                      src={attachment.src}
                      alt={attachment.name}
                      width={420}
                      height={280}
                      unoptimized
                      className="h-36 w-full rounded-xl bg-slate-950/20 object-contain"
                    />
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <div className="truncate">
                        <div className="truncate font-medium">{attachment.name}</div>
                        <div className="truncate opacity-85">{attachment.sizeLabel}</div>
                      </div>
                      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-white/40 px-2 py-1 text-[0.68rem] uppercase tracking-[0.14em]">
                        <ImageIcon className="size-3" />
                        {copy.preview}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-3">
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={4}
          placeholder={copy.replyPlaceholder}
          className="min-h-28 rounded-xl border border-input bg-transparent px-3 py-3 text-sm leading-7 outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-slate-950/45"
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
                const nextAttachments = await filesToAttachmentInputs(files);
                setAttachments((current) => [...current, ...nextAttachments].slice(0, 8));
                event.target.value = "";
              }}
            />
          </label>

          <Button
            type="button"
            disabled={isSending}
            onClick={async () => {
              const normalizedMessage = message.trim();
              if (normalizedMessage.length < 2) {
                setFeedbackError(true);
                setFeedback(copy.shortMessage);
                return;
              }

              setIsSending(true);
              const result = await onReply({
                ticketId: ticket.id,
                message: normalizedMessage,
                attachments,
                asAdmin: mode === "admin",
              });
              setFeedbackError(!result.ok);
              setFeedback(result.message);
              if (result.ok) {
                setMessage("");
                setAttachments([]);
              }
              setIsSending(false);
            }}
          >
            {isSending ? copy.sending : copy.send}
          </Button>
        </div>

        {attachments.length > 0 ? (
          <div className="grid gap-2 sm:grid-cols-3">
            {attachments.map((attachment, index) => (
              <div
                key={`${ticket.id}-${attachment.name}-${attachment.src.slice(0, 24)}-${index}`}
                className="relative rounded-[1rem] border border-white/55 bg-white/65 p-2 text-xs dark:border-white/10 dark:bg-slate-900/60"
              >
                <button
                  type="button"
                  onClick={() => {
                    setAttachments((current) => current.filter((_, currentIndex) => currentIndex !== index));
                  }}
                  className="absolute right-2 top-2 inline-flex size-6 items-center justify-center rounded-full border border-white/60 bg-slate-950/55 text-white shadow-sm"
                  title={copy.removeAttachment}
                >
                  <X className="size-3.5" />
                </button>
                <Image
                  src={attachment.src}
                  alt={attachment.name}
                  width={240}
                  height={160}
                  unoptimized
                  className="h-24 w-full rounded-lg bg-slate-950/20 object-contain"
                />
                <div className="mt-2 truncate pr-7">{attachment.name}</div>
              </div>
            ))}
          </div>
        ) : null}

        {feedback ? (
          <div
            className={`rounded-[1rem] border px-3 py-2 text-sm ${
              feedbackError
                ? "border-rose-500/50 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                : "border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            }`}
          >
            {feedback}
          </div>
        ) : null}
      </div>

      <Dialog
        open={Boolean(previewAttachment)}
        onOpenChange={(open) => {
          if (!open) {
            setPreviewAttachment(null);
          }
        }}
      >
        <DialogContent className="w-[min(96vw,70rem)] max-w-[min(96vw,70rem)] rounded-[1.8rem] bg-slate-950/95 p-4 text-slate-100 ring-white/20">
          {previewAttachment ? (
            <>
              <DialogHeader className="gap-1">
                <DialogTitle className="truncate text-base text-white">
                  {previewAttachment.name}
                </DialogTitle>
                <DialogDescription className="text-slate-300">
                  {previewAttachment.sizeLabel || previewAttachment.name}
                </DialogDescription>
              </DialogHeader>
              <div className="rounded-[1.3rem] border border-white/10 bg-black/35 p-2">
                <Image
                  src={previewAttachment.src}
                  alt={previewAttachment.name}
                  width={1680}
                  height={1200}
                  unoptimized
                  className="max-h-[72vh] w-full rounded-[1rem] object-contain"
                />
              </div>
              <div className="flex justify-end">
                <a
                  href={previewAttachment.src}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-100 transition hover:bg-white/12"
                >
                  <ExternalLink className="size-3.5" />
                  {copy.openNewTab}
                </a>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
