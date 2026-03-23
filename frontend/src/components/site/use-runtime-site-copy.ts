"use client";

import { siteContent } from "@/content/site-content";
import { useSitePreferences } from "@/components/site/site-preferences-provider";
import { useBornshopAppStore } from "@/store/use-bornshop-app-store";

export function useRuntimeSiteCopy() {
  const { language, contentLanguage } = useSitePreferences();
  const editableContent = useBornshopAppStore((state) => state.editableContent);
  const base = siteContent[language];

  return {
    ...base,
    hero: {
      ...base.hero,
      title: editableContent.heroTitle[contentLanguage],
      description: editableContent.heroDescription[contentLanguage],
    },
    about: {
      ...base.about,
      title: editableContent.aboutTitle[contentLanguage],
      description: editableContent.aboutDescription[contentLanguage],
    },
    production: {
      ...base.production,
      title: editableContent.productionTitle[contentLanguage],
      description: editableContent.productionDescription[contentLanguage],
    },
    social: {
      ...base.social,
      title: editableContent.socialTitle[contentLanguage],
      description: editableContent.socialDescription[contentLanguage],
    },
    contact: {
      ...base.contact,
      title: editableContent.contactTitle[contentLanguage],
      description: editableContent.contactDescription[contentLanguage],
    },
  };
}
