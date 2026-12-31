import Link from "next/link";

import { Wordmark } from "@/components/ui/logo";
import { billingEnabled } from "@/features/billing/config";
import { listPublicPages } from "@/features/navigation/public-pages";

// Not a public page: it asks to sign in first
const WITHDRAWAL_LINK = { href: "/retractation", label: "Renoncer à un achat" };

/** Footer of the public pages, on ink in both themes. */
export function SiteFooter() {
  const links = [...listPublicPages(), ...(billingEnabled ? [WITHDRAWAL_LINK] : [])];
  return (
    <footer className="border-t border-bronze/55 ink-panel text-sage">
      <div className="page-container flex flex-wrap items-center gap-x-10 gap-y-4 py-8">
        <Wordmark className="h-7 text-ivory" label="Limpidia" />
        <p className="shrink grow-0 basis-xl text-sm">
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
              className="rounded py-1.5 text-ivory underline decoration-bronze/90 decoration-auto underline-offset-4 hover:decoration-current"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
