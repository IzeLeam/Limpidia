import Link from "next/link";

import { Wordmark } from "@/components/ui/logo";
import { billingEnabled } from "@/features/billing/config";

const LINKS = [
  { href: "/tarifs", label: "Tarifs", isAboutSales: true },
  { href: "/comment-on-calcule", label: "Comment on calcule" },
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/confidentialite", label: "Confidentialité" },
  { href: "/conditions-de-vente", label: "Conditions de vente", isAboutSales: true },
  { href: "/retractation", label: "Renoncer à un achat", isAboutSales: true },
];

/** Footer of the public pages, on ink in both themes. */
export function SiteFooter() {
  const links = LINKS.filter((link) => billingEnabled || !link.isAboutSales);
  return (
    <footer className="border-t border-bronze/55 bg-ink text-[0.9375rem] text-sage">
      <div className="page-container flex flex-wrap items-center gap-x-10 gap-y-4 py-8">
        <Wordmark className="h-[26px] text-ivory" label="Limpidia" />
        <p className="shrink grow-0 basis-[60ch] text-sm/normal">
          Simulation indicative, sans valeur d’avis d’imposition. Limpidia n’est pas
          l’administration fiscale, et ses résultats peuvent différer du simulateur officiel.
        </p>
        <nav
          aria-label="Informations légales"
          className="flex flex-wrap gap-x-6 gap-y-2 sm:ml-auto"
        >
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="rounded-[2px] py-[0.4rem] text-ivory underline decoration-bronze/90 decoration-auto underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
