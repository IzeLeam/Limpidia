import Link from "next/link";
import type { ReactNode } from "react";

import { EARLY_SUPPORTER_SEATS, MAX_SCENARIOS, WITHDRAWAL_DAYS } from "@/config/limits";
import type { Offer } from "@/features/billing/offer";
import { CURRENT_SEASON } from "@/features/billing/season";
import { cn } from "@/lib/cn";

import { FeatureList } from "./feature-list";
import { PlanPrice } from "./plan-price";

const FEATURES = [
  "Tout ce qui est gratuit",
  `Jusqu’à ${MAX_SCENARIOS} comparaisons, avec l’écart ligne par ligne`,
  "Votre déclaration remplie automatiquement sur impots.gouv.fr avec notre extension",
];

// Always on ink, in both themes: the card redefines the tokens, and everything inside follows
const CARD =
  "flex flex-col rounded-[3px] border border-bronze/55 bg-ink px-[clamp(1.25rem,2.5vw,2.5rem)] pt-7 pb-8 text-foreground [--accent:#d4936a] [--foreground:#fcf7ed] [--muted:#a6c6aa] [--on-primary:#0b3026] [--primary-hover:#a6c6aa] [--primary:#fcf7ed]";

/**
 * The paid plan, the same everywhere: pricing page, home page, and in place of a reserved feature.
 * `children` is its button, replaced by a message when Stripe gives no price.
 */
export function PlusPlan({
  title = "Plus",
  headingLevel: Heading = "h2",
  offer: { price, earlySupporter },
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
        <Heading className="heading text-[1.75rem]">{title}</Heading>
        {earlySupporter && (
          <span className="rounded-[3px] bg-sage/18 px-2.5 py-[0.1875rem] text-[0.875rem] font-semibold text-[#d9e6d8]">
            Offre des {EARLY_SUPPORTER_SEATS} premiers
          </span>
        )}
      </div>
      {price && (
        <PlanPrice amount={earlySupporter?.price ?? price} was={earlySupporter ? price : undefined}>
          <span className="inline-block">pour la saison {CURRENT_SEASON}*</span>
        </PlanPrice>
      )}
      {price && earlySupporter && (
        <p className="mt-3 font-semibold">
          Il reste {earlySupporter.seatsLeft} place{earlySupporter.seatsLeft > 1 ? "s" : ""} à ce
          prix, puis {price}.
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
        Un seul paiement, sans abonnement. Remboursé pendant {WITHDRAWAL_DAYS} jours, depuis votre
        compte. En payant, vous acceptez les{" "}
        <NoteLink href="/conditions-de-vente">conditions de vente</NoteLink>.
      </Note>
      <Note className="mt-2">
        * Du 1er janvier au 31 décembre {CURRENT_SEASON}, ouvert dès l’achat.{" "}
        <NoteLink href="/conditions-de-vente#saison">Dates de la saison</NoteLink>
      </Note>
    </section>
  );
}

function Note({ className, children }: { className: string; children: ReactNode }) {
  return (
    <p
      className={cn(
        "max-w-[60ch] text-[0.875rem] leading-[1.45] text-pretty text-muted",
        className,
      )}
    >
      {children}
    </p>
  );
}

function NoteLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-[2px] text-foreground underline decoration-current decoration-auto"
    >
      {children}
    </Link>
  );
}
