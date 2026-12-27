import Link from "next/link";

import { isSignUpOpen } from "@/features/auth/sign-up-access";
import type { Offer } from "@/features/billing/billing";
import { GetStartedLink } from "@/features/navigation/components/get-started-link";

import { CheckoutButton } from "./checkout-button";
import { PlusPlan, FeatureList, UpgradeLabel } from "./plus-plan";

// Les deux formules côte à côte. membre : null pour un visiteur.
export function Plans({
  offer,
  member,
  headingLevel,
}: {
  offer: Offer;
  member: { plus: boolean } | null;
  headingLevel: "h2" | "h3";
}) {
  const Heading = headingLevel;
  const currentQuestion = <p className="actuelle">Votre formule</p>;
  return (
    <div className="formules">
      <section className="formule" aria-label="Gratuit">
        <Heading className="heading">Gratuit</Heading>
        <p className="prix">
          <span className="numeral">0 €</span> chaque saison
        </p>
        <FeatureList
          list={[
            "Votre dossier, rempli question par question",
            "Votre impôt recalculé à chaque saisie, ligne par ligne",
            "Vos données chiffrées dans votre navigateur",
          ]}
        />
        <div className="action">
          {!member ? (
            <GetStartedLink isOpen={isSignUpOpen()}>Commencer gratuitement</GetStartedLink>
          ) : (
            !member.plus && currentQuestion
          )}
        </div>
      </section>
      <PlusPlan headingLevel={headingLevel} offer={offer}>
        {!member ? (
          <Link href={`/login?next=/tarifs${isSignUpOpen() ? "&signup=1" : ""}`} className="btn">
            <UpgradeLabel discount={offer.earlySupporter?.discount} />
          </Link>
        ) : member.plus ? (
          currentQuestion
        ) : (
          <CheckoutButton discount={offer.earlySupporter?.discount} />
        )}
      </PlusPlan>
    </div>
  );
}
