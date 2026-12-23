import Link from "next/link";
import { ANNEES } from "@/lib/fiscal/formulaire";
import { MAX_COMPARAISONS } from "@/lib/limites";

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
// children : le bouton. prix null : Stripe ne répond pas.
export function FormulePlus({ titre = "Plus", niveau: Titre = "h2", prix, children }: {
  titre?: string; niveau?: "h2" | "h3"; prix: string | null; children: React.ReactNode;
}) {
  return (
    <section className="formule plus" aria-label={titre}>
      <Titre className="titre">{titre}</Titre>
      {prix && <p className="prix"><span className="chiffre">{prix}</span> <span className="inline-block">pour la saison {ANNEES[0]}</span></p>}
      <Points liste={[
        "Tout ce qui est gratuit",
        `Jusqu’à ${MAX_COMPARAISONS} comparaisons, avec l’écart ligne par ligne`,
        "Votre déclaration case par case, à recopier sur impots.gouv.fr",
      ]} />
      <div className="action">{prix ? children : <p role="alert">Le paiement ne répond pas. Réessayez dans un instant.</p>}</div>
      <p className="note">
        Un seul paiement, sans abonnement. Remboursé sur demande pendant 14 jours. En payant, vous acceptez les <Link href="/conditions-de-vente">conditions de vente</Link>.
      </p>
    </section>
  );
}
