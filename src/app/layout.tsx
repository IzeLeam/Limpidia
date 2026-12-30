// First: it declares the order of the cascade layers
import "./globals.css";
import type { Metadata } from "next";
import { Newsreader, Source_Sans_3 } from "next/font/google";

import { ThemeSync } from "@/components/layout/theme-toggle";
import { siteConfig } from "@/config/site";
import { themeScript } from "@/lib/theme";

// Typefaces of the brand guidelines: Newsreader for titles and amounts, Source Sans 3 for the rest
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
  // Address of the sharing image (app/opengraph-image.png)
  metadataBase: new URL(siteConfig.url),
  // Relative to the page: each one names its own address, without what follows "?"
  alternates: { canonical: "./" },
  openGraph: { type: "website", siteName: siteConfig.name, locale: "fr_FR", url: "./" },
  // pages set `export const metadata = { title: "Mon dossier" }` -> "Mon dossier · Limpidia"
  title: {
    default: `${siteConfig.name} · Simulateur d’impôt sur le revenu expliqué`,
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
