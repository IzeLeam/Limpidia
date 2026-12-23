"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Les sections de l'outil : une nouvelle fonction ajoute sa ligne ici.
// shortcut: une ligne d'onglets tient six sections ; au-delà, passer à une colonne à gauche
const SECTIONS = [
  { href: "/dossier", libelle: "Mon dossier" },
  { href: "/comparaisons", libelle: "Comparaisons" },
  { href: "/declaration", libelle: "Déclaration" },
];

export function NavMembre() {
  const chemin = usePathname();
  return (
    <nav aria-label="Navigation" className="order-last -mx-2.5 flex w-[calc(100%+1.25rem)] gap-1 overflow-x-auto sm:order-none sm:mx-0 sm:w-auto">
      {SECTIONS.map((l) => {
        const actif = chemin === l.href || chemin.startsWith(`${l.href}/`);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={actif ? "page" : undefined}
            className="rounded-[3px] px-2.5 py-2 text-[15px] whitespace-nowrap text-muted underline-offset-[7px] transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sage aria-[current=page]:font-semibold aria-[current=page]:text-foreground aria-[current=page]:underline aria-[current=page]:decoration-accent aria-[current=page]:decoration-2"
          >
            {l.libelle}
          </Link>
        );
      })}
    </nav>
  );
}
