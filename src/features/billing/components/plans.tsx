import { ButtonLink } from "@/components/ui/button";
import { isSignUpOpen } from "@/features/auth/sign-up-access";
import type { Offer } from "@/features/billing/offer";
import { GetStartedLink } from "@/features/navigation/components/get-started-link";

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
    <div className="grid gap-6 min-[900px]:grid-cols-[1fr_1.15fr] min-[900px]:gap-[clamp(1.5rem,4vw,4rem)]">
      <FreePlan headingLevel={headingLevel}>
        {!member && (
          <GetStartedLink isOpen={isSignUpOpen()} className="h-12 px-7 text-base">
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
      className="h-12 w-full px-7 text-[1rem]"
    >
      <UpgradeLabel discount={discount} />
    </ButtonLink>
  );
}
