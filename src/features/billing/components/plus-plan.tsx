import type { ReactNode } from "react";

import { TextLink } from "@/components/ui/text-link";
import { EARLY_SUPPORTER_SEATS, MAX_SCENARIOS } from "@/config/limits";
import type { Offer } from "@/features/billing/offer";
import { CURRENT_SEASON } from "@/features/billing/season";
import { cn } from "@/lib/cn";

import { FeatureList } from "./feature-list";
import { PlanPrice } from "./plan-price";

const FEATURES = [
  "Tout ce qui est gratuit",
  `Jusqu’à ${MAX_SCENARIOS} comparaisons, avec l’écart ligne par ligne`,
  "Remplissez les formulaires officiels impots.gouv.fr automatiquement grâce à notre extension",
];

// Always on ink, in both themes: the card redefines the tokens, and everything inside follows
const CARD =
  "flex flex-col rounded border border-bronze/55 ink-panel px-5 lg:px-8 pt-7 pb-8 text-foreground [--accent:var(--color-bronze)] [--foreground:var(--color-ivory)] [--muted:var(--color-sage)] [--on-primary:var(--color-ink)] [--primary-hover:var(--color-sage)] [--primary:var(--color-ivory)]";

/**
 * The paid plan, the same everywhere: pricing page, home page, and in place of a reserved feature.
 * `children` is its button, replaced by a message when Stripe gives no price.
 */
export function PlusPlan({
  title = "Plus",
  headingLevel: Heading = "h2",
  offer: { price, launchOffer },
  children,
}: {
  title?: string;
  headingLevel?: "h2" | "h3";
  offer: Offer;
  children: ReactNode;
}) {
  return (
    <section className={CARD} aria-label={title}>
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
        <Heading className="heading text-3xl">{title}</Heading>
        {launchOffer && (
          <span className="rounded bg-sage/18 px-2.5 py-1 text-sm font-semibold text-sage">
            Offre des {EARLY_SUPPORTER_SEATS} premiers
          </span>
        )}
      </div>
      {price && (
        <PlanPrice amount={launchOffer?.price ?? price} was={launchOffer ? price : undefined}>
          <span className="inline-block">pour la saison {CURRENT_SEASON}*</span>
        </PlanPrice>
      )}
      {price && launchOffer && (
        <p className="mt-3 font-semibold">
          Il reste {launchOffer.seatsLeft} place{launchOffer.seatsLeft > 1 ? "s" : ""} à ce prix,
          puis {price}.
        </p>
      )}
      <FeatureList list={FEATURES} />
      <div className="mt-8">
        {price ? (
          children
        ) : (
          <p role="alert">Le paiement ne répond pas. Réessayez dans un instant.</p>
        )}
      </div>
      <Note className="mt-4">
        Un seul paiement, sans abonnement. En payant, vous acceptez les{" "}
        <TextLink href="/conditions-de-vente">conditions de vente</TextLink>, dont le{" "}
        <TextLink href="/conditions-de-vente#retractation">droit de rétractation</TextLink>.
      </Note>
      <Note className="mt-2">
        * Du 1er janvier au 31 décembre {CURRENT_SEASON}, ouvert dès l’achat.{" "}
        <TextLink href="/conditions-de-vente#saison">Dates de la saison</TextLink>
      </Note>
    </section>
  );
}

function Note({ className, children }: { className: string; children: ReactNode }) {
  return (
    <p className={cn("max-w-prose text-sm leading-normal text-pretty text-muted", className)}>
      {children}
    </p>
  );
}
