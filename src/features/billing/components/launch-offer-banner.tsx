import Link from "next/link";
import { PLACES_SOUTIEN } from "@/config/limits";
import type { Offre } from "@/features/billing/billing";

// Offre de lancement, tout en haut du site : seulement pour qui n'a pas Plus, tant qu'il reste des places
export function Bandeau({ offre: { prix, soutien } }: { offre: Offre }) {
  if (!prix || !soutien) return null;
  return (
    <aside className="bandeau" aria-label="Offre de lancement">
      <Link href="/tarifs" className="cadre">
        <span><span className="large">Offre de lancement : </span>Limpidia Plus à <strong>{soutien.prix}</strong> au lieu de <s>{prix}</s></span>
        <span className="reste"><span className="large">Il reste </span>{soutien.restantes} place{soutien.restantes > 1 ? "s" : ""}<span className="large"> sur {PLACES_SOUTIEN}</span></span>
        <span className="large profiter">En profiter</span>
      </Link>
    </aside>
  );
}
