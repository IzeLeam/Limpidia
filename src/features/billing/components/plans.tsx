import { ButtonLink } from "@/components/ui/button";
import { GetStartedLink } from "@/features/auth/components/get-started-link";
import { isSignUpOpen } from "@/features/auth/sign-up-access";
import type { Offer } from "@/features/billing/offer";

import { CheckoutButton } from "./checkout-button";
import { FreePlan } from "./free-plan";
import { PlusPlan } from "./plus-plan";
import { UpgradeLabel } from "./upgrade-label";

type Props = {
  offer: Offer;
  /** Null: a visitor. */
  member: { plus: boolean } | null;
  headingLevel: "h2" | "h3";
};

/** Both plans side by side. */
export function Plans({ offer, member, headingLevel }: Props) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
      <FreePlan headingLevel={headingLevel}>
        {!member && (
          <GetStartedLink isOpen={isSignUpOpen()} size="lg">
            Commencer gratuitement
          </GetStartedLink>
        )}
        {member && !member.plus && <CurrentPlan />}
      </FreePlan>
      <PlusPlan headingLevel={headingLevel} offer={offer}>
        {member?.plus ? <CurrentPlan /> : <UpgradeAction offer={offer} isMember={!!member} />}
      </PlusPlan>
    </div>
  );
}

const CurrentPlan = () => <p className="flex h-12 items-center font-semibold">Votre formule</p>;

function UpgradeAction({ offer, isMember }: { offer: Offer; isMember: boolean }) {
  const discount = offer.earlySupporter?.discount;
  if (isMember) return <CheckoutButton discount={discount} />;
  return (
    <ButtonLink
      href={`/login?next=/tarifs${isSignUpOpen() ? "&signup=1" : ""}`}
      variant="primary"
      size="lg"
      className="w-full"
    >
      <UpgradeLabel discount={discount} />
    </ButtonLink>
  );
}
