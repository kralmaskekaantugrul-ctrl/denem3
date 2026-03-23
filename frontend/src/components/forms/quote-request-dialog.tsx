"use client";

import { startTransition, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { siteContent } from "@/content/site-content";
import { useSitePreferences } from "@/components/site/site-preferences-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

type QuoteFormValues = {
  fullName: string;
  email: string;
  company: string;
  volume: string;
  message: string;
};

export function QuoteRequestDialog() {
  const { language } = useSitePreferences();
  const copy = siteContent[language];
  const [submitted, setSubmitted] = useState(false);

  const quoteSchema = z.object({
    fullName: z.string().min(2, copy.form.errors.fullName),
    email: z.email(copy.form.errors.email),
    company: z.string().min(2, copy.form.errors.company),
    volume: z.string().min(1, copy.form.errors.volume),
    message: z.string().min(20, copy.form.errors.message),
  });

  const form = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      fullName: "",
      email: "",
      company: "",
      volume: "",
      message: "",
    },
  });

  const onSubmit = form.handleSubmit((values) => {
    console.info("Bornshop quote request demo", values);

    startTransition(() => {
      setSubmitted(true);
      form.reset();
    });
  });

  return (
    <Dialog>
      <DialogTrigger className="inline-flex h-12 items-center gap-2 rounded-full border border-sky-200 bg-white/80 px-5 text-sm font-semibold text-slate-900 transition-transform hover:-translate-y-0.5 dark:border-white/10 dark:bg-slate-900/72 dark:text-slate-100">
        {copy.form.trigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{copy.form.title}</DialogTitle>
          <DialogDescription>{copy.form.description}</DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                {copy.form.fullName}
              </span>
              <Input
                {...form.register("fullName")}
                placeholder={copy.form.placeholders.fullName}
              />
              {form.formState.errors.fullName ? (
                <span className="text-xs text-rose-600">
                  {form.formState.errors.fullName.message}
                </span>
              ) : null}
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                {copy.form.email}
              </span>
              <Input
                {...form.register("email")}
                placeholder={copy.form.placeholders.email}
              />
              {form.formState.errors.email ? (
                <span className="text-xs text-rose-600">
                  {form.formState.errors.email.message}
                </span>
              ) : null}
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                {copy.form.company}
              </span>
              <Input
                {...form.register("company")}
                placeholder={copy.form.placeholders.company}
              />
              {form.formState.errors.company ? (
                <span className="text-xs text-rose-600">
                  {form.formState.errors.company.message}
                </span>
              ) : null}
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                {copy.form.volume}
              </span>
              <Input
                {...form.register("volume")}
                placeholder={copy.form.placeholders.volume}
              />
              {form.formState.errors.volume ? (
                <span className="text-xs text-rose-600">
                  {form.formState.errors.volume.message}
                </span>
              ) : null}
            </label>
          </div>

          <label className="grid gap-2">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {copy.form.message}
            </span>
            <textarea
              {...form.register("message")}
              rows={5}
              placeholder={copy.form.placeholders.message}
              className="min-h-32 rounded-xl border border-input bg-transparent px-3 py-3 text-sm leading-7 outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-slate-950/45"
            />
            {form.formState.errors.message ? (
              <span className="text-xs text-rose-600">
                {form.formState.errors.message.message}
              </span>
            ) : null}
          </label>

          {submitted ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
              {copy.form.success}
            </div>
          ) : null}

          <div className="flex flex-wrap justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSubmitted(false);
                form.reset();
              }}
            >
              {copy.form.clear}
            </Button>
            <Button type="submit">{copy.form.submit}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
