import Link from "next/link";

import { MAX_SCENARIOS, EARLY_SUPPORTER_SEATS, WITHDRAWAL_DAYS } from "@/config/limits";
import type { Offer } from "@/features/billing/billing";
import { TAX_YEARS } from "@/features/tax-engine/tax-years";

// Le bouton d'achat porte la remise, le même pour un visiteur et un membre
export const UpgradeLabel = ({ discount }: { discount?: number }) => (
  <>Passer à Plus{discount && <span className="remise">−{discount} %</span>}</>
);

export function FeatureList({ list }: { list: string[] }) {
  return (
    <ul className="points">
      {list.map((p) => (
        <li key={p}>
          <svg viewBox="0 0 16 16" aria-hidden>
            <path d="m3 8.5 3.2 3.2L13 4.8" />
          </svg>
          {p}
        </li>
      ))}
    </ul>
  );
}

// La formule payante, la même partout : page Tarifs, accueil, et à la place d'une fonction réservée.
// children : le bouton. Pas de prix : Stripe ne répond pas.
export function PlusPlan({
  title = "Plus",
  headingLevel: Heading = "h2",
  offer: { price, earlySupporter },
  children,
}: {
  title?: string;
  headingLevel?: "h2" | "h3";
  offer: Offer;
  children: React.ReactNode;
}) {
  return (
    <section className="formule plus" aria-label={title}>
      <div className="entete">
        <Heading className="heading">{title}</Heading>
        {earlySupporter && (
          <span className="etiquette">Offre des {EARLY_SUPPORTER_SEATS} premiers</span>
        )}
      </div>
      {price && (
        <p className="prix">
          {earlySupporter && (
            <>
              <span className="sr-only">Au lieu de </span>
              <s className="numeral">{price}</s>{" "}
            </>
          )}
          <span className="numeral">{earlySupporter?.price ?? price}</span>{" "}
          <span className="inline-block">pour la saison {TAX_YEARS[0]}*</span>
        </p>
      )}
      {price && earlySupporter && (
        <p className="places">
          Il reste {earlySupporter.seatsLeft} place{earlySupporter.seatsLeft > 1 ? "s" : ""} à ce
          prix, puis {price}.
        </p>
      )}
      <FeatureList
        list={[
          "Tout ce qui est gratuit",
          `Jusqu’à ${MAX_SCENARIOS} comparaisons, avec l’écart ligne par ligne`,
          "Votre déclaration remplie automatiquement sur impots.gouv.fr avec notre extension",
        ]}
      />
      <div className="action">
        {price ? (
          children
        ) : (
          <p role="alert">Le paiement ne répond pas. Réessayez dans un instant.</p>
        )}
      </div>
      <p className="note">
        Un seul paiement, sans abonnement. Remboursé pendant {WITHDRAWAL_DAYS} jours, depuis votre
        compte. En payant, vous acceptez les{" "}
        <Link href="/conditions-de-vente">conditions de vente</Link>.
      </p>
      <p className="note">
        * Du 1er janvier au 31 décembre {TAX_YEARS[0]}, ouvert dès l’achat.{" "}
        <Link href="/conditions-de-vente#saison">Dates de la saison</Link>
      </p>
    </section>
  );
}
