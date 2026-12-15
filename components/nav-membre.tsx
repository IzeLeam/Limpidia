"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const liens = [
  { href: "/dossier", libelle: "Mon dossier" },
  { href: "/comparaisons", libelle: "Comparaisons" },
  { href: "/compte", libelle: "Compte" },
];

// Lien d'onglet : souligné cuivre quand il est actif (aria-current). Repris par le choix de l'année.
export const ONGLET = "rounded-[3px] px-2.5 py-1.5 text-[15px] whitespace-nowrap text-muted underline-offset-[7px] transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-sage aria-[current=page]:font-semibold aria-[current=page]:text-foreground aria-[current=page]:underline aria-[current=page]:decoration-accent aria-[current=page]:decoration-2";

export function NavMembre({ admin }: { admin: boolean }) {
  const chemin = usePathname();
  const tous = admin ? [...liens, { href: "/admin", libelle: "Utilisateurs" }] : liens;
  return (
    <nav aria-label="Navigation" className="order-last -mx-1 flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto">
      {tous.map((l) => {
        const actif = chemin === l.href || chemin.startsWith(`${l.href}/`);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={actif ? "page" : undefined}
            className={ONGLET}
          >
            {l.libelle}
          </Link>
        );
      })}
    </nav>
  );
}
