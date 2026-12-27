import Link from "next/link";
import { ANNEES } from "@/features/tax-form/model";
import { MAX_COMPARAISONS, PLACES_SOUTIEN, RETRACTATION_JOURS } from "@/config/limits";
import type { Offre } from "@/features/billing/billing";

// Le bouton d'achat porte la remise, le même pour un visiteur et un membre
export const PasserAPlus = ({ remise }: { remise?: number }) => <>Passer à Plus{remise && <span className="remise">−{remise} %</span>}</>;

export function Points({ liste }: { liste: string[] }) {
  return (
    <ul className="points">
      {liste.map((p) => (
        <li key={p}>
          <svg viewBox="0 0 16 16" aria-hidden><path d="m3 8.5 3.2 3.2L13 4.8" /></svg>
          {p}
        </li>
      ))}
    </ul>
  );
}

// La formule payante, la même partout : page Tarifs, accueil, et à la place d'une fonction réservée.
// children : le bouton. Pas de prix : Stripe ne répond pas.
export function FormulePlus({ titre = "Plus", niveau: Titre = "h2", offre: { prix, soutien }, children }: {
  titre?: string; niveau?: "h2" | "h3"; offre: Offre; children: React.ReactNode;
}) {
  return (
    <section className="formule plus" aria-label={titre}>
      <div className="entete">
        <Titre className="titre">{titre}</Titre>
        {soutien && <span className="etiquette">Offre des {PLACES_SOUTIEN} premiers</span>}
      </div>
      {prix && (
        <p className="prix">
          {soutien && <><span className="sr-only">Au lieu de </span><s className="chiffre">{prix}</s>{" "}</>}
          <span className="chiffre">{soutien?.prix ?? prix}</span>{" "}
          <span className="inline-block">pour la saison {ANNEES[0]}*</span>
        </p>
      )}
      {prix && soutien && <p className="places">Il reste {soutien.restantes} place{soutien.restantes > 1 ? "s" : ""} à ce prix, puis {prix}.</p>}
      <Points liste={[
        "Tout ce qui est gratuit",
        `Jusqu’à ${MAX_COMPARAISONS} comparaisons, avec l’écart ligne par ligne`,
        "Votre déclaration remplie automatiquement sur impots.gouv.fr avec notre extension",
      ]} />
      <div className="action">{prix ? children : <p role="alert">Le paiement ne répond pas. Réessayez dans un instant.</p>}</div>
      <p className="note">
        Un seul paiement, sans abonnement. Remboursé pendant {RETRACTATION_JOURS} jours, depuis votre compte. En payant, vous acceptez les <Link href="/conditions-de-vente">conditions de vente</Link>.
      </p>
      <p className="note">
        * Du 1er janvier au 31 décembre {ANNEES[0]}, ouvert dès l’achat. <Link href="/conditions-de-vente#saison">Dates de la saison</Link>
      </p>
    </section>
  );
}
