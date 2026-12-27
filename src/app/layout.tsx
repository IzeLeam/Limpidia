// First: it declares the order of the cascade layers
import "./globals.css";
import "./legacy.css";
import type { Metadata } from "next";
import { Newsreader, Source_Sans_3 } from "next/font/google";

import "@/features/mascot/mascot.css";
import "@/features/tax-form/tax-form.css";
import "@/features/guide/guide.css";
import "@/features/billing/billing.css";
import { ThemeSync } from "@/components/layout/theme-toggle";
import { siteConfig } from "@/config/site";
import { themeScript } from "@/lib/theme";

// Typographies de la charte : Newsreader (titres, montants), Source Sans 3 (interface)
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

const sourceSans = Source_Sans_3({
  variable: "--font-source",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // URL absolue de l'image de partage (app/opengraph-image.png) ; BETTER_AUTH_URL vaut https://APP_DOMAIN en production
  metadataBase: new URL(process.env.BETTER_AUTH_URL || "http://localhost:3000"),
  // pages set `export const metadata = { title: "Mon dossier" }` -> "Mon dossier · Limpidia"
  title: {
    default: `${siteConfig.name} · Chaque euro s’explique`,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fcf7ed" },
    { media: "(prefers-color-scheme: dark)", color: "#081f1a" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang={siteConfig.lang}
      className={`${newsreader.variable} ${sourceSans.variable} h-full antialiased`}
      // the inline theme script sets data-theme before hydration
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <ThemeSync />
        {children}
      </body>
    </html>
  );
}
