export type ContentLanguage = "tr" | "en" | "el";
export type SiteLanguage = ContentLanguage | "es";
export type SiteTheme = "summer" | "winter";

export type LocalizedText = Record<ContentLanguage, string>;
