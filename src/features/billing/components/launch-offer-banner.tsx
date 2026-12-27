import Link from "next/link";

import { EARLY_SUPPORTER_SEATS } from "@/config/limits";
import type { Offer } from "@/features/billing/billing";

// Offre de lancement, tout en haut du site : seulement pour qui n'a pas Plus, tant qu'il reste des places
export function LaunchOfferBanner({ offer: { price, earlySupporter } }: { offer: Offer }) {
  if (!price || !earlySupporter) return null;
  return (
    <aside className="bandeau" aria-label="Offre de lancement">
      <Link href="/tarifs" className="page-container">
        <span>
          <span className="large">Offre de lancement : </span>Limpidia Plus à{" "}
          <strong>{earlySupporter.price}</strong> au lieu de <s>{price}</s>
        </span>
        <span className="reste">
          <span className="large">Il reste </span>
          {earlySupporter.seatsLeft} place{earlySupporter.seatsLeft > 1 ? "s" : ""}
          <span className="large"> sur {EARLY_SUPPORTER_SEATS}</span>
        </span>
        <span className="large profiter">En profiter</span>
      </Link>
    </aside>
  );
}
