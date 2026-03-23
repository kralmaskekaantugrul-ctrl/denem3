"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Boxes,
  FileText,
  Images,
  LayoutGrid,
  LifeBuoy,
  Tags,
  Users as UsersIcon,
} from "lucide-react";

import {
  deleteBackendCategory,
  getBackendBootstrap,
  saveBackendCategory,
  saveBackendEditableContent,
  saveBackendSiteSettings,
} from "@/api/backend-panel";
import { getBackendCatalog } from "@/api/backend-catalog";
import { panelContent } from "@/content/panel-content";
import { useSitePreferences } from "@/components/site/site-preferences-provider";
import { useBornshopAppStore } from "@/store/use-bornshop-app-store";
import type { EditableContentKey, SiteSettings } from "@/types/panel";
import { AdminProductsPanel } from "@/components/account/admin-products-panel";
import { AdminSupportPanel } from "@/components/account/admin-support-panel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const contentFields: Array<{
  key: EditableContentKey;
  labelKey: keyof typeof panelContent.tr.admin;
}> = [
  { key: "heroTitle", labelKey: "heroTitle" },
  { key: "heroDescription", labelKey: "heroDescription" },
  { key: "aboutTitle", labelKey: "aboutTitle" },
  { key: "aboutDescription", labelKey: "aboutDescription" },
  { key: "productionTitle", labelKey: "productionTitle" },
  { key: "productionDescription", labelKey: "productionDescription" },
  { key: "socialTitle", labelKey: "socialTitle" },
  { key: "socialDescription", labelKey: "socialDescription" },
  { key: "contactTitle", labelKey: "contactTitle" },
  { key: "contactDescription", labelKey: "contactDescription" },
];

function getActiveMethods(user: { googleEmail: string; email: string; phone: string }) {
  return [
    user.googleEmail.trim() ? "Google" : null,
    user.email.trim() ? "Email" : null,
    user.phone.trim() ? "Phone" : null,
  ].filter((value): value is string => value !== null);
}

export function AdminWorkspace() {
  const { language, contentLanguage, hydrated } = useSitePreferences();
  const copy = panelContent[language];
  const [activeTab, setActiveTab] = useState<
    "overview" | "products" | "categories" | "pages" | "media" | "support" | "users"
  >("overview");
  const [categoryName, setCategoryName] = useState("");
  const [categoryFeedback, setCategoryFeedback] = useState("");
  const [categoryError, setCategoryError] = useState(false);
  const [pageFeedback, setPageFeedback] = useState("");
  const [mediaFeedback, setMediaFeedback] = useState("");
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>({
    heroImageFile: "56.jpeg",
    heroImageSrc: "/assets/media/56.jpeg",
    introImageFile: "56.jpeg",
    introImageSrc: "/assets/media/56.jpeg",
    supportEmail: "hello@bornshop.eu",
    supportPhone: "+90 555 555 55 55",
    instagramUrl: "https://instagram.com/bornshop",
    showroomLocation: "Izmir / Athens",
  });

  const users = useBornshopAppStore((state) => state.users);
  const currentUserId = useBornshopAppStore((state) => state.currentUserId);
  const products = useBornshopAppStore((state) => state.products);
  const categories = useBornshopAppStore((state) => state.categories);
  const editableContent = useBornshopAppStore((state) => state.editableContent);
  const siteSettings = useBornshopAppStore((state) => state.siteSettings);
  const tickets = useBornshopAppStore((state) => state.tickets);
  const replaceCatalogData = useBornshopAppStore((state) => state.replaceCatalogData);
  const updateEditableContent = useBornshopAppStore((state) => state.updateEditableContent);
  const updateSiteSettings = useBornshopAppStore((state) => state.updateSiteSettings);
  const hydratePanelData = useBornshopAppStore((state) => state.hydratePanelData);
  const removeUser = useBornshopAppStore((state) => state.removeUser);

  const currentUser = users.find((user) => user.id === currentUserId);
  const userCount = useMemo(() => users.filter((user) => user.role === "user").length, [users]);
  const tabs = useMemo(
    () =>
      [
        { key: "overview", icon: LayoutGrid },
        { key: "products", icon: Boxes },
        { key: "categories", icon: Tags },
        { key: "pages", icon: FileText },
        { key: "media", icon: Images },
        { key: "support", icon: LifeBuoy },
        { key: "users", icon: UsersIcon },
      ] as const,
    [],
  );

  useEffect(() => {
    setSettingsDraft(siteSettings);
  }, [siteSettings]);

  if (!hydrated) {
    return <Card className="sea-panel h-[40rem] border-none" />;
  }
  if (!currentUser) {
    return (
      <Card className="sea-panel border-none p-8 text-center">
        <CardTitle className="font-heading text-3xl">{copy.auth.adminTitle}</CardTitle>
        <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-200/80">{copy.auth.guestPrompt}</p>
      </Card>
    );
  }
  if (currentUser.role !== "admin") {
    return (
      <Card className="sea-panel border-none p-8 text-center">
        <CardTitle className="font-heading text-3xl">{copy.auth.adminTitle}</CardTitle>
        <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-200/80">{copy.auth.adminPrompt}</p>
      </Card>
    );
  }

  return (
    <div className="grid gap-6">
      <Card className="sea-panel border-none bg-[linear-gradient(145deg,rgba(255,255,255,0.8),rgba(255,255,255,0.5))] dark:bg-[linear-gradient(155deg,rgba(2,12,34,0.84),rgba(7,20,48,0.64))]">
        <CardHeader>
          <CardTitle className="font-heading text-4xl">{copy.auth.adminTitle}</CardTitle>
          <p className="text-sm leading-7 text-slate-600 dark:text-slate-200/80">{copy.auth.adminDescription}</p>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-5">
          <div className="rounded-[1.6rem] border border-white/60 bg-white/78 p-4 shadow-[0_14px_34px_rgba(18,95,132,0.14)] dark:border-white/10 dark:bg-slate-950/62 dark:shadow-[0_14px_34px_rgba(0,0,0,0.35)]">
            <p className="text-sm text-slate-500 dark:text-slate-300/70">{copy.admin.products}</p>
            <p className="mt-2 font-heading text-3xl">{products.length}</p>
          </div>
          <div className="rounded-[1.6rem] border border-white/60 bg-white/78 p-4 shadow-[0_14px_34px_rgba(18,95,132,0.14)] dark:border-white/10 dark:bg-slate-950/62 dark:shadow-[0_14px_34px_rgba(0,0,0,0.35)]">
            <p className="text-sm text-slate-500 dark:text-slate-300/70">{copy.admin.categories}</p>
            <p className="mt-2 font-heading text-3xl">{categories.length}</p>
          </div>
          <div className="rounded-[1.6rem] border border-white/60 bg-white/78 p-4 shadow-[0_14px_34px_rgba(18,95,132,0.14)] dark:border-white/10 dark:bg-slate-950/62 dark:shadow-[0_14px_34px_rgba(0,0,0,0.35)]">
            <p className="text-sm text-slate-500 dark:text-slate-300/70">{copy.admin.support}</p>
            <p className="mt-2 font-heading text-3xl">{tickets.length}</p>
          </div>
          <div className="rounded-[1.6rem] border border-white/60 bg-white/78 p-4 shadow-[0_14px_34px_rgba(18,95,132,0.14)] dark:border-white/10 dark:bg-slate-950/62 dark:shadow-[0_14px_34px_rgba(0,0,0,0.35)]">
            <p className="text-sm text-slate-500 dark:text-slate-300/70">{copy.admin.pages}</p>
            <p className="mt-2 font-heading text-3xl">{contentFields.length}</p>
          </div>
          <div className="rounded-[1.6rem] border border-white/60 bg-white/78 p-4 shadow-[0_14px_34px_rgba(18,95,132,0.14)] dark:border-white/10 dark:bg-slate-950/62 dark:shadow-[0_14px_34px_rgba(0,0,0,0.35)]">
            <p className="text-sm text-slate-500 dark:text-slate-300/70">{copy.admin.users}</p>
            <p className="mt-2 font-heading text-3xl">{userCount}</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[260px_minmax(0,1fr)]">
        <Card className="sea-panel border-none p-3">
          <div className="grid gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 rounded-[1.2rem] px-4 py-3 text-left text-sm font-semibold transition ${
                    activeTab === tab.key
                      ? "bg-sky-600 text-white shadow-[0_10px_28px_rgba(14,97,168,0.38)] dark:bg-sky-400 dark:text-slate-950"
                      : "bg-white/70 text-slate-900 hover:-translate-y-0.5 dark:bg-slate-950/50 dark:text-slate-100"
                  }`}
                >
                  <Icon className="size-4" />
                  {copy.admin[tab.key]}
                </button>
              );
            })}
          </div>
        </Card>

        <div className="grid gap-6">
          {activeTab === "overview" ? (
            <Card className="sea-panel border-none">
              <CardHeader>
                <CardTitle>{copy.admin.overview}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-[1.6rem] border border-white/55 bg-white/70 p-5 dark:border-white/10 dark:bg-slate-950/60">
                  <p className="text-sm text-slate-500 dark:text-slate-300/70">{copy.admin.heroImageFile}</p>
                  <p className="mt-2 font-semibold text-slate-900 dark:text-slate-50">{siteSettings.heroImageFile}</p>
                  <p className="mt-4 text-sm text-slate-500 dark:text-slate-300/70">{copy.admin.introImageFile}</p>
                  <p className="mt-2 font-semibold text-slate-900 dark:text-slate-50">{siteSettings.introImageFile}</p>
                </div>
                <div className="rounded-[1.6rem] border border-white/55 bg-white/70 p-5 dark:border-white/10 dark:bg-slate-950/60">
                  <p className="text-sm text-slate-500 dark:text-slate-300/70">{copy.admin.supportEmail}</p>
                  <p className="mt-2 font-semibold text-slate-900 dark:text-slate-50">{siteSettings.supportEmail}</p>
                  <p className="mt-4 text-sm text-slate-500 dark:text-slate-300/70">{copy.admin.supportPhone}</p>
                  <p className="mt-2 font-semibold text-slate-900 dark:text-slate-50">{siteSettings.supportPhone}</p>
                </div>
              </CardContent>
            </Card>
          ) : null}

          {activeTab === "products" ? <AdminProductsPanel language={language} contentLanguage={contentLanguage} /> : null}

          {activeTab === "categories" ? (
            <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
              <Card className="sea-panel border-none">
                <CardHeader>
                  <CardTitle>{copy.admin.addCategory}</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-3">
                  <Input value={categoryName} onChange={(event) => setCategoryName(event.target.value)} placeholder="Kategori adi" />
                  {categoryFeedback ? (
                    <div
                      className={`rounded-[1rem] border px-3 py-2 text-sm ${
                        categoryError
                          ? "border-rose-500/50 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                          : "border-emerald-500/45 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      }`}
                    >
                      {categoryFeedback}
                    </div>
                  ) : null}
                  <Button
                    type="button"
                    onClick={async () => {
                      if (!categoryName.trim()) {
                        setCategoryError(true);
                        setCategoryFeedback("Kategori adi zorunlu.");
                        return;
                      }

                      if (!currentUserId) {
                        setCategoryError(true);
                        setCategoryFeedback("Admin oturumu bulunamadi.");
                        return;
                      }

                      const saved = await saveBackendCategory(currentUserId, {
                        name: categoryName,
                        locale: contentLanguage,
                      });

                      if (!saved.ok) {
                        setCategoryError(true);
                        setCategoryFeedback(saved.error || "Kategori kaydedilemedi.");
                        return;
                      }

                      const payload = await getBackendCatalog();
                      if (payload) {
                        replaceCatalogData(payload);
                        setCategoryError(false);
                        setCategoryFeedback("Kategori eklendi.");
                      } else {
                        setCategoryError(true);
                        setCategoryFeedback("Kategori eklendi ancak liste yenilenemedi.");
                      }
                      setCategoryName("");
                    }}
                  >
                    {copy.admin.addCategory}
                  </Button>
                </CardContent>
              </Card>

              <Card className="sea-panel border-none">
                <CardHeader>
                  <CardTitle>{copy.admin.categories}</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-3">
                  {categories.map((category) => (
                    <motion.div
                      key={category.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22 }}
                      className="flex items-center justify-between gap-3 rounded-[1.4rem] border border-white/55 bg-white/70 px-4 py-4 dark:border-white/10 dark:bg-slate-950/60"
                    >
                      <div>
                        <strong>{category.name[contentLanguage]}</strong>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-200/80">{category.slug}</p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={async () => {
                          if (!currentUserId) {
                            setCategoryError(true);
                            setCategoryFeedback("Admin oturumu bulunamadi.");
                            return;
                          }

                          const removed = await deleteBackendCategory(currentUserId, category.id);
                          if (!removed.ok) {
                            setCategoryError(true);
                            setCategoryFeedback(removed.error || "Kategori silinemedi.");
                            return;
                          }

                          const payload = await getBackendCatalog();
                          if (payload) {
                            replaceCatalogData(payload);
                            setCategoryError(false);
                            setCategoryFeedback("Kategori silindi.");
                          } else {
                            setCategoryError(true);
                            setCategoryFeedback("Kategori silindi ancak liste yenilenemedi.");
                          }
                        }}
                      >
                        Sil
                      </Button>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>
            </div>
          ) : null}

          {activeTab === "pages" ? (
            <Card className="sea-panel border-none">
              <CardHeader>
                <CardTitle>{copy.admin.pages}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                {contentFields.map((field) => (
                  <label key={field.key} className="grid gap-2">
                    <span className="text-sm font-medium">{copy.admin[field.labelKey]}</span>
                    <textarea
                      value={editableContent[field.key][contentLanguage]}
                      onChange={(event) => updateEditableContent(field.key, contentLanguage, event.target.value)}
                      rows={field.key.endsWith("Description") ? 4 : 2}
                      className="min-h-24 rounded-xl border border-input bg-transparent px-3 py-3 text-sm leading-7 outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-slate-950/45"
                    />
                  </label>
                ))}
                {pageFeedback ? (
                  <div className="rounded-[1rem] border border-white/55 bg-white/65 px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60">
                    {pageFeedback}
                  </div>
                ) : null}
                <Button
                  type="button"
                  onClick={async () => {
                    if (!currentUserId) {
                      setPageFeedback("Admin oturumu bulunamadi.");
                      return;
                    }

                    for (const field of contentFields) {
                      await saveBackendEditableContent(
                        currentUserId,
                        field.key,
                        contentLanguage,
                        editableContent[field.key][contentLanguage],
                      );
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

                    setPageFeedback("Sayfa metinleri kaydedildi.");
                  }}
                >
                  {copy.admin.saveContent}
                </Button>
              </CardContent>
            </Card>
          ) : null}

          {activeTab === "media" ? (
            <Card className="sea-panel border-none">
              <CardHeader>
                <CardTitle>{copy.admin.media}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-2">
                    <span className="text-sm font-medium">{copy.admin.heroImageFile}</span>
                    <Input value={settingsDraft.heroImageFile} onChange={(event) => setSettingsDraft((state) => ({ ...state, heroImageFile: event.target.value }))} />
                  </label>
                  <label className="grid gap-2">
                    <span className="text-sm font-medium">{copy.admin.introImageFile}</span>
                    <Input value={settingsDraft.introImageFile} onChange={(event) => setSettingsDraft((state) => ({ ...state, introImageFile: event.target.value }))} />
                  </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-2">
                    <span className="text-sm font-medium">{copy.admin.supportEmail}</span>
                    <Input value={settingsDraft.supportEmail} onChange={(event) => setSettingsDraft((state) => ({ ...state, supportEmail: event.target.value }))} />
                  </label>
                  <label className="grid gap-2">
                    <span className="text-sm font-medium">{copy.admin.supportPhone}</span>
                    <Input value={settingsDraft.supportPhone} onChange={(event) => setSettingsDraft((state) => ({ ...state, supportPhone: event.target.value }))} />
                  </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-2">
                    <span className="text-sm font-medium">{copy.admin.instagramUrl}</span>
                    <Input value={settingsDraft.instagramUrl} onChange={(event) => setSettingsDraft((state) => ({ ...state, instagramUrl: event.target.value }))} />
                  </label>
                  <label className="grid gap-2">
                    <span className="text-sm font-medium">{copy.admin.showroomLocation}</span>
                    <Input value={settingsDraft.showroomLocation} onChange={(event) => setSettingsDraft((state) => ({ ...state, showroomLocation: event.target.value }))} />
                  </label>
                </div>
                {mediaFeedback ? (
                  <div className="rounded-[1rem] border border-white/55 bg-white/65 px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-900/60">
                    {mediaFeedback}
                  </div>
                ) : null}
                <Button
                  type="button"
                  onClick={async () => {
                    if (!currentUserId) {
                      setMediaFeedback("Admin oturumu bulunamadi.");
                      return;
                    }

                    const nextSettings = await saveBackendSiteSettings(currentUserId, settingsDraft);
                    if (!nextSettings) {
                      setMediaFeedback("Site ayarlari kaydedilemedi.");
                      return;
                    }

                    updateSiteSettings(nextSettings);
                    setMediaFeedback("Site ayarlari kaydedildi.");
                  }}
                >
                  {copy.admin.saveSettings}
                </Button>
              </CardContent>
            </Card>
          ) : null}

          {activeTab === "support" ? <AdminSupportPanel language={language} /> : null}

          {activeTab === "users" ? (
            <Card className="sea-panel border-none">
              <CardHeader>
                <CardTitle>{copy.admin.users}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3">
                {users.map((user) => (
                  <div
                    key={user.id}
                    className="rounded-[1.4rem] border border-white/55 bg-white/70 px-4 py-4 dark:border-white/10 dark:bg-slate-950/60"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <strong>{user.fullName}</strong>
                      <span className="text-xs uppercase tracking-[0.18em] text-sky-700 dark:text-sky-300">{user.role}</span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-200/80">{user.email || "-"} / {user.phone || "-"}</p>
                    <p className="mt-2 text-xs uppercase tracking-[0.18em] text-slate-500 dark:text-slate-300/70">
                      {copy.admin.activeMethods}: {getActiveMethods(user).join(", ") || "-"}
                    </p>
                    {user.role === "user" ? (
                      <div className="mt-4">
                        <Button type="button" variant="outline" onClick={() => removeUser(user.id)}>
                          {copy.admin.removeUser}
                        </Button>
                      </div>
                    ) : null}
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
