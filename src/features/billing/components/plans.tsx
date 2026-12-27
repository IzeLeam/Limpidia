import Link from "next/link";
import { inscriptionsOuvertes } from "@/features/auth/sign-up-access";
import type { Offre } from "@/features/billing/billing";
import { Acheter } from "./checkout-button";
import { Commencer } from "@/components/get-started-link";
import { FormulePlus, Points, PasserAPlus } from "./plus-plan";

// Les deux formules côte à côte. membre : null pour un visiteur.
export function Formules({ offre, membre, niveau }: { offre: Offre; membre: { plus: boolean } | null; niveau: "h2" | "h3" }) {
  const Titre = niveau;
  const actuelle = <p className="actuelle">Votre formule</p>;
  return (
    <div className="formules">
      <section className="formule" aria-label="Gratuit">
        <Titre className="titre">Gratuit</Titre>
        <p className="prix"><span className="chiffre">0 €</span> chaque saison</p>
        <Points liste={[
          "Votre dossier, rempli question par question",
          "Votre impôt recalculé à chaque saisie, ligne par ligne",
          "Vos données chiffrées dans votre navigateur",
        ]} />
        <div className="action">
          {!membre ? <Commencer ouvert={inscriptionsOuvertes()}>Commencer gratuitement</Commencer> : !membre.plus && actuelle}
        </div>
      </section>
      <FormulePlus niveau={niveau} offre={offre}>
        {!membre ? <Link href={`/login?next=/tarifs${inscriptionsOuvertes() ? "&creer=1" : ""}`} className="btn"><PasserAPlus remise={offre.soutien?.remise} /></Link> : membre.plus ? actuelle : <Acheter remise={offre.soutien?.remise} />}
      </FormulePlus>
    </div>
  );
}
