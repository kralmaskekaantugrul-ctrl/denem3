"use client";

import Link from "next/link";
import { startTransition, useState, type ComponentType, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LockKeyhole, Mail, Phone, Sparkles, UserPlus } from "lucide-react";
import { motion } from "framer-motion";

import { ensureBackendUserSession, getGoogleAuthStartUrl, getGoogleAuthStatus } from "@/api/backend-panel";
import { panelContent } from "@/content/panel-content";
import { useSitePreferences } from "@/components/site/site-preferences-provider";
import { useBornshopAppStore } from "@/store/use-bornshop-app-store";
import type { AuthMethod } from "@/types/panel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const authMethods: AuthMethod[] = ["google", "email", "phone"];

const methodIcons = {
  google: Sparkles,
  email: Mail,
  phone: Phone,
} satisfies Record<AuthMethod, ComponentType<{ className?: string }>>;

const sideNotes = {
  tr: ["Tek hesap", "Esnek giris yontemi", "Anlik panel erisimi"],
  en: ["Single account", "Flexible login method", "Instant panel access"],
  el: ["Single account", "Flexible login method", "Instant panel access"],
  es: ["Cuenta unica", "Metodo de acceso flexible", "Acceso inmediato al panel"],
};

export function RegisterPanel() {
  const router = useRouter();
  const { language, hydrated } = useSitePreferences();
  const copy = panelContent[language];
  const registerUser = useBornshopAppStore((state) => state.registerUser);
  const hydratePanelData = useBornshopAppStore((state) => state.hydratePanelData);
  const [method, setMethod] = useState<AuthMethod>("email");
  const [feedback, setFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    username: "",
    email: "",
    phone: "",
    googleEmail: "",
    password: "",
  });

  if (!hydrated) {
    return <Card className="sea-panel h-[34rem] border-none" />;
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    setFeedback("");

    if (form.fullName.trim().length < 2 || form.username.trim().length < 3) {
      setFeedback(copy.auth.fullName);
      return;
    }

    if (method === "google") {
      setIsSubmitting(true);
      const status = await getGoogleAuthStatus();
      if (!status?.enabled) {
        setFeedback("Google OAuth su an etkin degil.");
        setIsSubmitting(false);
        return;
      }

      window.location.href = getGoogleAuthStartUrl();
      return;
    }

    if (method === "email" && form.email.trim().length < 5) {
      setFeedback(copy.auth.emailAddress);
      return;
    }
    if (method === "phone" && form.phone.trim().length < 6) {
      setFeedback(copy.auth.phoneNumber);
      return;
    }
    if (form.password.trim().length < 6) {
      setFeedback(copy.auth.createPassword);
      return;
    }

    setIsSubmitting(true);
    const result = registerUser({
      ...form,
      method,
    });

    setFeedback(result.message);

    if (!result.ok) {
      setIsSubmitting(false);
      return;
    }

    const session = useBornshopAppStore.getState();
    const currentUser = session.users.find((user) => user.id === session.currentUserId);
    if (currentUser) {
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
    }

    startTransition(() => {
      router.push("/dashboard");
    });
  };

  return (
    <Card className="sea-panel border-none">
      <CardHeader>
        <CardTitle className="font-heading text-4xl">{copy.auth.registerTitle}</CardTitle>
        <p className="text-sm leading-7 text-slate-600 dark:text-slate-200/80">
          {copy.auth.registerDescription}
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <motion.form
            onSubmit={onSubmit}
            className="grid gap-4"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div className="grid gap-2 sm:grid-cols-3">
              {authMethods.map((item) => {
                const Icon = methodIcons[item];
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setMethod(item);
                      setFeedback("");
                    }}
                    className={`flex items-center justify-center gap-2 rounded-[1.2rem] border px-4 py-3 text-sm font-semibold transition ${
                      method === item
                        ? "border-sky-600 bg-sky-600 text-white dark:border-sky-400 dark:bg-sky-400 dark:text-slate-950"
                        : "border-white/55 bg-white/75 text-slate-900 hover:-translate-y-0.5 dark:border-white/10 dark:bg-slate-900/72 dark:text-slate-100"
                    }`}
                  >
                    <Icon className="size-4" />
                    <span>{{
                      google: copy.auth.google,
                      email: copy.auth.email,
                      phone: copy.auth.phone,
                    }[item]}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2">
                <span className="text-sm font-medium">{copy.auth.fullName}</span>
                <Input
                  value={form.fullName}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, fullName: event.target.value }))
                  }
                  placeholder="Aylin Demir"
                />
              </label>

              <label className="grid gap-2">
                <span className="text-sm font-medium">{copy.auth.username}</span>
                <Input
                  value={form.username}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, username: event.target.value }))
                  }
                  placeholder="aylin"
                />
              </label>
            </div>

            {method === "google" ? (
              <Button type="submit" className="h-11 gap-2" disabled={isSubmitting}>
                <Sparkles className="size-4" />
                {copy.auth.google}
              </Button>
            ) : null}

            {method === "email" ? (
              <label className="grid gap-2">
                <span className="text-sm font-medium">{copy.auth.emailAddress}</span>
                <Input
                  value={form.email}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, email: event.target.value }))
                  }
                  placeholder="hello@bornshop.eu"
                />
              </label>
            ) : null}

            {method === "phone" ? (
              <label className="grid gap-2">
                <span className="text-sm font-medium">{copy.auth.phoneNumber}</span>
                <Input
                  value={form.phone}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, phone: event.target.value }))
                  }
                  placeholder="+90 555 555 55 55"
                />
              </label>
            ) : null}

            {method !== "google" ? (
              <label className="grid gap-2">
                <span className="text-sm font-medium">{copy.auth.createPassword}</span>
                <Input
                  value={form.password}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, password: event.target.value }))
                  }
                  type="password"
                  placeholder="********"
                />
              </label>
            ) : null}

            <div className="rounded-[1.2rem] border border-white/55 bg-white/68 px-4 py-3 text-sm leading-7 text-slate-600 dark:border-white/10 dark:bg-slate-950/55 dark:text-slate-200/80">
              {{
                google: copy.auth.googleHint,
                email: copy.auth.emailHint,
                phone: copy.auth.phoneHint,
              }[method]}
            </div>

            {feedback ? (
              <div className="rounded-[1.2rem] border border-slate-200 bg-white/70 px-4 py-3 text-sm dark:border-white/10 dark:bg-slate-950/55">
                {feedback}
              </div>
            ) : null}

            {method !== "google" ? (
              <Button type="submit" className="h-11 gap-2" disabled={isSubmitting}>
                <UserPlus className="size-4" />
                {copy.auth.submitRegister}
              </Button>
            ) : null}

            <Link href="/login" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 dark:text-sky-300">
              {copy.auth.switchToLogin}
              <ArrowRight className="size-4" />
            </Link>
          </motion.form>

          <motion.div
            className="rounded-[1.6rem] border border-white/55 bg-[linear-gradient(160deg,rgba(18,140,216,0.16),rgba(255,255,255,0.75))] p-4 shadow-[0_16px_50px_rgba(10,60,92,0.12)] dark:border-white/10 dark:bg-[linear-gradient(170deg,rgba(18,140,216,0.22),rgba(3,10,24,0.72))]"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, delay: 0.05 }}
          >
            <p className="eyebrow-tag">Bornshop</p>
            <h3 className="mt-3 font-heading text-2xl text-slate-900 dark:text-slate-50">
              {copy.auth.register}
            </h3>
            <div className="mt-4 grid gap-2">
              {sideNotes[language].map((item) => (
                <div
                  key={item}
                  className="rounded-[0.95rem] border border-white/45 bg-white/72 px-3 py-2 text-xs font-semibold tracking-[0.08em] text-slate-700 dark:border-white/10 dark:bg-slate-900/72 dark:text-slate-200"
                >
                  {item}
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-[1rem] border border-white/40 bg-white/72 px-3 py-3 text-xs leading-6 text-slate-700 dark:border-white/10 dark:bg-slate-900/65 dark:text-slate-200">
              <LockKeyhole className="mb-2 size-4" />
              {copy.auth.phoneHint}
            </div>
          </motion.div>
        </div>
      </CardContent>
    </Card>
  );
}
