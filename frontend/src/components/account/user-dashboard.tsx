"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";

import {
  createBackendTicket,
  ensureBackendUserSession,
  replyBackendTicket,
} from "@/api/backend-panel";
import { filesToAttachmentInputs } from "@/lib/file-assets";
import { panelContent } from "@/content/panel-content";
import { useSitePreferences } from "@/components/site/site-preferences-provider";
import { SupportTicketCard } from "@/components/support/support-ticket-card";
import { useBornshopAppStore } from "@/store/use-bornshop-app-store";
import type {
  AuthMethod,
  SaveCurrentUserProfileInput,
  TicketAttachmentInput,
} from "@/types/panel";
import type { SiteLanguage } from "@/types/site";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function getActiveMethods(user: { googleEmail: string; email: string; phone: string }) {
  const methods: AuthMethod[] = [];
  if (user.googleEmail.trim()) methods.push("google");
  if (user.email.trim()) methods.push("email");
  if (user.phone.trim()) methods.push("phone");
  return methods;
}

const emptyProfileForm: SaveCurrentUserProfileInput = {
  fullName: "",
  username: "",
  email: "",
  phone: "",
  googleEmail: "",
  password: "",
  primaryAuthMethod: "email",
  profile: { company: "", country: "", city: "", address: "", notes: "" },
};

const ticketCopy: Record<
  SiteLanguage,
  {
    attach: string;
    emptyTitle: string;
    emptyDescription: string;
    subjectRequired: string;
    messageRequired: string;
    createFailed: string;
    createSuccess: string;
    replySuccess: string;
    authMissing: string;
    submitInProgress: string;
  }
> = {
  tr: {
    attach: "Gorsel ekle",
    emptyTitle: "Henuz ticket kaydi yok",
    emptyDescription: "Asagidaki formdan ilk destek talebini acabilirsin.",
    subjectRequired: "Konu en az 3 karakter olmali.",
    messageRequired: "Mesaj en az 5 karakter olmali.",
    createFailed: "Ticket kaydedilemedi.",
    createSuccess: "Ticket olusturuldu.",
    replySuccess: "Mesaj gonderildi.",
    authMissing: "Giris yapan kullanici bulunamadi.",
    submitInProgress: "Gonderiliyor...",
  },
  en: {
    attach: "Attach image",
    emptyTitle: "No tickets yet",
    emptyDescription: "Create your first support request with the form below.",
    subjectRequired: "Subject must be at least 3 characters.",
    messageRequired: "Message must be at least 5 characters.",
    createFailed: "Ticket could not be saved.",
    createSuccess: "Ticket created successfully.",
    replySuccess: "Message sent successfully.",
    authMissing: "Signed in user is missing.",
    submitInProgress: "Sending...",
  },
  el: {
    attach: "Attach image",
    emptyTitle: "No tickets yet",
    emptyDescription: "Create your first support request with the form below.",
    subjectRequired: "Subject must be at least 3 characters.",
    messageRequired: "Message must be at least 5 characters.",
    createFailed: "Ticket could not be saved.",
    createSuccess: "Ticket created successfully.",
    replySuccess: "Message sent successfully.",
    authMissing: "Signed in user is missing.",
    submitInProgress: "Sending...",
  },
  es: {
    attach: "Adjuntar imagen",
    emptyTitle: "Todavia no hay tickets",
    emptyDescription: "Crea tu primera solicitud de soporte con el formulario de abajo.",
    subjectRequired: "El asunto debe tener al menos 3 caracteres.",
    messageRequired: "El mensaje debe tener al menos 5 caracteres.",
    createFailed: "No se pudo guardar el ticket.",
    createSuccess: "Ticket creado correctamente.",
    replySuccess: "Mensaje enviado correctamente.",
    authMissing: "No se encontro un usuario con sesion iniciada.",
    submitInProgress: "Enviando...",
  },
};

const passwordHintByLanguage: Record<SiteLanguage, string> = {
  tr: "E-posta veya telefon ile giris aktifse sifre en az 6 karakter olmalidir.",
  en: "If email or phone login is active, password must be at least 6 characters.",
  el: "If email or phone login is active, password must be at least 6 characters.",
  es: "Si el acceso por correo o telefono esta activo, la contrasena debe tener al menos 6 caracteres.",
};

export function UserDashboard() {
  const { language, hydrated } = useSitePreferences();
  const copy = panelContent[language];
  const ui = ticketCopy[language];
  const passwordHint = passwordHintByLanguage[language];

  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [ticketAttachments, setTicketAttachments] = useState<TicketAttachmentInput[]>([]);
  const [ticketFeedback, setTicketFeedback] = useState("");
  const [ticketError, setTicketError] = useState(false);
  const [isSubmittingTicket, setIsSubmittingTicket] = useState(false);

  const [profileFeedback, setProfileFeedback] = useState("");
  const [profileError, setProfileError] = useState(false);
  const [profileForm, setProfileForm] = useState<SaveCurrentUserProfileInput>(emptyProfileForm);

  const currentUserId = useBornshopAppStore((state) => state.currentUserId);
  const users = useBornshopAppStore((state) => state.users);
  const orders = useBornshopAppStore((state) => state.orders);
  const tickets = useBornshopAppStore((state) => state.tickets);
  const chats = useBornshopAppStore((state) => state.chats);
  const hydratePanelData = useBornshopAppStore((state) => state.hydratePanelData);
  const saveCurrentUserProfile = useBornshopAppStore((state) => state.saveCurrentUserProfile);

  const currentUser = users.find((user) => user.id === currentUserId);
  const personalOrders = useMemo(
    () => orders.filter((order) => order.userId === currentUserId),
    [currentUserId, orders],
  );
  const personalTickets = useMemo(
    () =>
      tickets
        .filter((ticket) => ticket.userId === currentUserId)
        .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt)),
    [currentUserId, tickets],
  );
  const personalChats = useMemo(
    () => chats.filter((chat) => chat.userId === currentUserId),
    [currentUserId, chats],
  );

  const syncAndHydrateCurrentUser = async () => {
    const session = useBornshopAppStore.getState();
    const liveUser = session.users.find((user) => user.id === session.currentUserId);
    if (!liveUser) {
      return null;
    }

    const ensured = await ensureBackendUserSession(liveUser);
    if (ensured.bootstrap || ensured.currentUser) {
      hydratePanelData({
        currentUser: ensured.currentUser ?? undefined,
        users: ensured.bootstrap?.users,
        tickets: ensured.bootstrap?.tickets,
        siteSettings: ensured.bootstrap?.siteSettings,
        editableContent: ensured.bootstrap?.editableContent,
      });
    }

    return ensured;
  };

  useEffect(() => {
    if (!currentUser) return;
    const frame = window.requestAnimationFrame(() => {
      setProfileForm({
        fullName: currentUser.fullName,
        username: currentUser.username,
        email: currentUser.email,
        phone: currentUser.phone,
        googleEmail: currentUser.googleEmail,
        password: currentUser.password,
        primaryAuthMethod: currentUser.primaryAuthMethod,
        profile: { ...currentUser.profile },
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [currentUser]);

  if (!hydrated) return <Card className="sea-panel h-[36rem] border-none" />;
  if (!currentUser) {
    return (
      <Card className="sea-panel border-none p-8 text-center">
        <CardTitle className="font-heading text-3xl">{copy.auth.userPanelTitle}</CardTitle>
        <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-200/80">
          {copy.auth.guestPrompt}
        </p>
      </Card>
    );
  }
  if (currentUser.role === "admin") {
    return (
      <Card className="sea-panel border-none p-8 text-center">
        <CardTitle className="font-heading text-3xl">{copy.auth.userPanelTitle}</CardTitle>
        <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-200/80">
          {copy.auth.adminPrompt}
        </p>
      </Card>
    );
  }

  const activeMethods = getActiveMethods(profileForm);
  const methodLabels = {
    google: copy.auth.google,
    email: copy.auth.email,
    phone: copy.auth.phone,
  } satisfies Record<AuthMethod, string>;

  return (
    <div className="grid gap-6">
      <Card className="sea-panel border-none bg-[linear-gradient(145deg,rgba(255,255,255,0.78),rgba(255,255,255,0.52))] dark:bg-[linear-gradient(155deg,rgba(2,12,34,0.82),rgba(7,20,48,0.62))]">
        <CardHeader>
          <CardTitle className="font-heading text-4xl">{copy.auth.userPanelTitle}</CardTitle>
          <p className="text-sm leading-7 text-slate-600 dark:text-slate-200/80">
            {copy.auth.userPanelDescription}
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-4">
          <div className="rounded-[1.6rem] border border-white/60 bg-white/75 p-4 shadow-[0_14px_34px_rgba(18,95,132,0.14)] transition hover:-translate-y-0.5 dark:border-white/10 dark:bg-slate-950/62 dark:shadow-[0_14px_34px_rgba(0,0,0,0.35)]">
            <p className="text-sm text-slate-500 dark:text-slate-300/70">{copy.dashboard.orders}</p>
            <p className="mt-2 font-heading text-3xl">{personalOrders.length}</p>
          </div>
          <div className="rounded-[1.6rem] border border-white/60 bg-white/75 p-4 shadow-[0_14px_34px_rgba(18,95,132,0.14)] transition hover:-translate-y-0.5 dark:border-white/10 dark:bg-slate-950/62 dark:shadow-[0_14px_34px_rgba(0,0,0,0.35)]">
            <p className="text-sm text-slate-500 dark:text-slate-300/70">{copy.dashboard.tickets}</p>
            <p className="mt-2 font-heading text-3xl">{personalTickets.length}</p>
          </div>
          <div className="rounded-[1.6rem] border border-white/60 bg-white/75 p-4 shadow-[0_14px_34px_rgba(18,95,132,0.14)] transition hover:-translate-y-0.5 dark:border-white/10 dark:bg-slate-950/62 dark:shadow-[0_14px_34px_rgba(0,0,0,0.35)]">
            <p className="text-sm text-slate-500 dark:text-slate-300/70">{copy.dashboard.chats}</p>
            <p className="mt-2 font-heading text-3xl">{personalChats.length}</p>
          </div>
          <div className="rounded-[1.6rem] border border-white/60 bg-white/75 p-4 shadow-[0_14px_34px_rgba(18,95,132,0.14)] transition hover:-translate-y-0.5 dark:border-white/10 dark:bg-slate-950/62 dark:shadow-[0_14px_34px_rgba(0,0,0,0.35)]">
            <p className="text-sm text-slate-500 dark:text-slate-300/70">{copy.dashboard.activeMethods}</p>
            <p className="mt-2 font-heading text-3xl">{activeMethods.length}</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
        <Card className="sea-panel border-none">
          <CardHeader>
            <CardTitle>{copy.dashboard.profileSection}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2">
                <span className="text-sm font-medium">{copy.auth.fullName}</span>
                <Input
                  value={profileForm.fullName}
                  onChange={(event) =>
                    setProfileForm((state) => ({ ...state, fullName: event.target.value }))
                  }
                />
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-medium">{copy.auth.username}</span>
                <Input
                  value={profileForm.username}
                  onChange={(event) =>
                    setProfileForm((state) => ({ ...state, username: event.target.value }))
                  }
                />
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2">
                <span className="text-sm font-medium">{copy.auth.emailAddress}</span>
                <Input
                  value={profileForm.email}
                  onChange={(event) =>
                    setProfileForm((state) => ({ ...state, email: event.target.value }))
                  }
                />
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-medium">{copy.auth.phoneNumber}</span>
                <Input
                  value={profileForm.phone}
                  onChange={(event) =>
                    setProfileForm((state) => ({ ...state, phone: event.target.value }))
                  }
                />
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2">
                <span className="text-sm font-medium">{copy.dashboard.googleEmail}</span>
                <Input
                  value={profileForm.googleEmail}
                  onChange={(event) =>
                    setProfileForm((state) => ({ ...state, googleEmail: event.target.value }))
                  }
                />
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-medium">{copy.auth.password}</span>
                <Input
                  value={profileForm.password}
                  type="password"
                  onChange={(event) =>
                    setProfileForm((state) => ({ ...state, password: event.target.value }))
                  }
                  placeholder="********"
                />
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2">
                <span className="text-sm font-medium">{copy.dashboard.primaryMethod}</span>
                <select
                  value={profileForm.primaryAuthMethod}
                  onChange={(event) =>
                    setProfileForm((state) => ({
                      ...state,
                      primaryAuthMethod: event.target.value as AuthMethod,
                    }))
                  }
                  className="h-11 rounded-xl border border-input bg-white px-3 text-sm dark:bg-slate-950/60"
                >
                  <option value="google">{copy.auth.google}</option>
                  <option value="email">{copy.auth.email}</option>
                  <option value="phone">{copy.auth.phone}</option>
                </select>
              </label>
              <div className="rounded-[1rem] border border-white/55 bg-white/65 px-3 py-2 text-xs leading-6 text-slate-600 dark:border-white/10 dark:bg-slate-900/55 dark:text-slate-200/80">
                {passwordHint}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2">
                <span className="text-sm font-medium">{copy.dashboard.company}</span>
                <Input
                  value={profileForm.profile.company}
                  onChange={(event) =>
                    setProfileForm((state) => ({
                      ...state,
                      profile: { ...state.profile, company: event.target.value },
                    }))
                  }
                />
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-medium">{copy.dashboard.country}</span>
                <Input
                  value={profileForm.profile.country}
                  onChange={(event) =>
                    setProfileForm((state) => ({
                      ...state,
                      profile: { ...state.profile, country: event.target.value },
                    }))
                  }
                />
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2">
                <span className="text-sm font-medium">{copy.dashboard.city}</span>
                <Input
                  value={profileForm.profile.city}
                  onChange={(event) =>
                    setProfileForm((state) => ({
                      ...state,
                      profile: { ...state.profile, city: event.target.value },
                    }))
                  }
                />
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-medium">{copy.dashboard.address}</span>
                <Input
                  value={profileForm.profile.address}
                  onChange={(event) =>
                    setProfileForm((state) => ({
                      ...state,
                      profile: { ...state.profile, address: event.target.value },
                    }))
                  }
                />
              </label>
            </div>
            <label className="grid gap-2">
              <span className="text-sm font-medium">{copy.dashboard.notes}</span>
              <textarea
                value={profileForm.profile.notes}
                onChange={(event) =>
                  setProfileForm((state) => ({
                    ...state,
                    profile: { ...state.profile, notes: event.target.value },
                  }))
                }
                rows={4}
                className="min-h-28 rounded-xl border border-input bg-transparent px-3 py-3 text-sm leading-7 outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-slate-950/45"
              />
            </label>
            {profileFeedback ? (
              <div
                className={`rounded-[1rem] border px-3 py-2 text-sm ${
                  profileError
                    ? "border-rose-500/50 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                    : "border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                }`}
              >
                {profileFeedback}
              </div>
            ) : null}
            <Button
              type="button"
              onClick={async () => {
                const result = saveCurrentUserProfile(profileForm);
                setProfileError(!result.ok);
                setProfileFeedback(result.message);

                if (!result.ok || !currentUserId) {
                  return;
                }

                await syncAndHydrateCurrentUser();
              }}
            >
              {copy.dashboard.saveProfile}
            </Button>
          </CardContent>
        </Card>

        <div className="grid gap-6">
          <Card className="sea-panel border-none">
            <CardHeader>
              <CardTitle>{copy.dashboard.accessSection}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              <div className="flex flex-wrap gap-2">
                {activeMethods.map((method) => (
                  <span
                    key={method}
                    className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold tracking-[0.16em] text-sky-800 dark:bg-sky-950/50 dark:text-sky-200"
                  >
                    {methodLabels[method]}
                  </span>
                ))}
              </div>
              <p className="text-sm leading-7 text-slate-600 dark:text-slate-200/80">
                {copy.dashboard.primaryMethod}: {methodLabels[profileForm.primaryAuthMethod]}
              </p>
            </CardContent>
          </Card>

          <Card className="sea-panel border-none">
            <CardHeader>
              <CardTitle>{copy.dashboard.createTicket}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              <Input
                value={ticketSubject}
                onChange={(event) => setTicketSubject(event.target.value)}
                placeholder={copy.dashboard.createTicket}
              />
              <textarea
                value={ticketMessage}
                onChange={(event) => setTicketMessage(event.target.value)}
                rows={5}
                placeholder={copy.dashboard.quickNote}
                className="min-h-32 rounded-xl border border-input bg-transparent px-3 py-3 text-sm leading-7 outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-slate-950/45"
              />
              <label className="inline-flex w-fit cursor-pointer items-center rounded-full border border-white/55 bg-white/75 px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm dark:border-white/10 dark:bg-slate-900/72 dark:text-slate-100">
                {ui.attach}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={async (event) => {
                    const files = event.target.files;
                    if (!files || files.length === 0) return;
                    setTicketAttachments(await filesToAttachmentInputs(files));
                    event.target.value = "";
                  }}
                />
              </label>
              {ticketAttachments.length > 0 ? (
                <div className="grid gap-2 sm:grid-cols-3">
                  {ticketAttachments.map((attachment) => (
                    <Image
                      key={`${attachment.name}-${attachment.src.slice(0, 24)}`}
                      src={attachment.src}
                      alt={attachment.name}
                      width={240}
                      height={160}
                      unoptimized
                      className="h-28 w-full rounded-xl bg-slate-950/15 object-contain"
                    />
                  ))}
                </div>
              ) : null}
              {ticketFeedback ? (
                <div
                  className={`rounded-[1rem] border px-3 py-2 text-sm ${
                    ticketError
                      ? "border-rose-500/50 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                      : "border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  }`}
                >
                  {ticketFeedback}
                </div>
              ) : null}
              <Button
                type="button"
                disabled={isSubmittingTicket}
                onClick={async () => {
                  setTicketFeedback("");
                  setTicketError(false);

                  const normalizedSubject = ticketSubject.trim();
                  const normalizedMessage = ticketMessage.trim();
                  if (normalizedSubject.length < 3) {
                    setTicketError(true);
                    setTicketFeedback(ui.subjectRequired);
                    return;
                  }
                  if (normalizedMessage.length < 5) {
                    setTicketError(true);
                    setTicketFeedback(ui.messageRequired);
                    return;
                  }

                  if (!currentUserId) {
                    setTicketError(true);
                    setTicketFeedback(ui.authMissing);
                    return;
                  }

                  setIsSubmittingTicket(true);
                  setTicketFeedback(ui.submitInProgress);

                  try {
                    const ensured = await syncAndHydrateCurrentUser();
                    const resolvedCurrentUserId = ensured?.currentUserId ?? currentUserId;

                    const result = await createBackendTicket(resolvedCurrentUserId, {
                      subject: normalizedSubject,
                      message: normalizedMessage,
                      attachments: ticketAttachments,
                    });

                    if (!result) {
                      setTicketError(true);
                      setTicketFeedback(ui.createFailed);
                      return;
                    }

                    await syncAndHydrateCurrentUser();

                    setTicketError(false);
                    setTicketFeedback(ui.createSuccess);
                    setTicketSubject("");
                    setTicketMessage("");
                    setTicketAttachments([]);
                  } finally {
                    setIsSubmittingTicket(false);
                  }
                }}
              >
                {isSubmittingTicket ? ui.submitInProgress : copy.dashboard.quickSend}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="sea-panel border-none">
          <CardHeader>
            <CardTitle>{copy.dashboard.recentOrders}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {personalOrders.map((order) => (
              <div
                key={order.id}
                className="rounded-[1.4rem] border border-white/55 bg-white/70 px-4 py-4 dark:border-white/10 dark:bg-slate-950/60"
              >
                <div className="flex items-center justify-between gap-3">
                  <strong>{order.id}</strong>
                  <span className="text-xs uppercase tracking-[0.18em] text-sky-700 dark:text-sky-300">
                    {order.status}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-200/80">{order.total} EUR</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="sea-panel border-none">
          <CardHeader>
            <CardTitle>{copy.dashboard.conversations}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {personalChats.map((chat) => (
              <div
                key={chat.id}
                className="rounded-[1.4rem] border border-white/55 bg-white/70 px-4 py-4 dark:border-white/10 dark:bg-slate-950/60"
              >
                <div className="flex items-center justify-between gap-3">
                  <strong>{chat.title}</strong>
                  <span className="text-xs uppercase tracking-[0.18em] text-sky-700 dark:text-sky-300">
                    {chat.unread}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-200/80">{chat.lastMessage}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="sea-panel border-none">
        <CardHeader>
          <CardTitle>{copy.dashboard.supportFlow}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          {personalTickets.length === 0 ? (
            <div className="rounded-[1.4rem] border border-dashed border-sky-300/70 bg-sky-50/65 px-4 py-5 text-sm text-slate-700 dark:border-sky-800/65 dark:bg-sky-950/25 dark:text-slate-100/85">
              <p className="font-semibold">{ui.emptyTitle}</p>
              <p className="mt-2">{ui.emptyDescription}</p>
            </div>
          ) : null}
          {personalTickets.map((ticket) => (
            <SupportTicketCard
              key={ticket.id}
              language={language}
              ticket={ticket}
              mode="user"
              onReply={async (payload) => {
                if (!currentUserId) {
                  return { ok: false, message: ui.authMissing };
                }

                const ensured = await syncAndHydrateCurrentUser();
                const resolvedCurrentUserId = ensured?.currentUserId ?? currentUserId;

                const result = await replyBackendTicket(resolvedCurrentUserId, ticket.id, {
                  message: payload.message,
                  status: payload.status,
                  attachments: payload.attachments,
                });

                if (!result) {
                  return { ok: false, message: ui.createFailed };
                }

                await syncAndHydrateCurrentUser();
                return { ok: true, message: ui.replySuccess };
              }}
            />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
