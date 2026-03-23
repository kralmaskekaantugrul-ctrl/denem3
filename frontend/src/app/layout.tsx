import type { Metadata, Viewport } from "next";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
  ],
};

import { SitePreferencesProvider } from "@/components/site/site-preferences-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Bornshop",
    template: "%s | Bornshop",
  },
  description:
    "Bornshop, magnet ve hediyelik koleksiyonlarini modern bir vitrinde sunan uluslararasi bir marka deneyimidir.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full" suppressHydrationWarning>
        <SitePreferencesProvider>{children}</SitePreferencesProvider>
      </body>
    </html>
  );
}
