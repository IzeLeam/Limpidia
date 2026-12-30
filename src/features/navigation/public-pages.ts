import { billingEnabled } from "@/features/billing/config";

type PublicPage = { href: string; label: string; isAboutSales?: boolean };

/** Pages that search engines may list. The footer links to all of them. */
const PUBLIC_PAGES: PublicPage[] = [
  { href: "/simulateur-impot", label: "Simulateur" },
  { href: "/tarifs", label: "Tarifs", isAboutSales: true },
  { href: "/comment-on-calcule", label: "Comment on calcule" },
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/confidentialite", label: "Confidentialité" },
  { href: "/conditions-de-vente", label: "Conditions de vente", isAboutSales: true },
];

/** Without the pages about sales while nothing is for sale. */
export const listPublicPages = () =>
  PUBLIC_PAGES.filter(({ isAboutSales }) => billingEnabled || !isAboutSales);
