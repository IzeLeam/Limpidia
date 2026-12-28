import Link from "next/link";

import { EARLY_SUPPORTER_SEATS } from "@/config/limits";
import type { Offer } from "@/features/billing/offer";

/**
 * Launch offer at the very top of the site, for those without Plus, while seats are left. Same ink in both themes.
 * The guide and the layout of the public pages find it by `data-launch-banner`.
 */
export function LaunchOfferBanner({ offer: { price, earlySupporter } }: { offer: Offer }) {
  if (!price || !earlySupporter) return null;
  const { seatsLeft } = earlySupporter;
  return (
    <aside
      data-launch-banner
      aria-label="Offre de lancement"
      className="border-b border-bronze/55 text-sm ink-panel sm:text-base"
    >
      <Link
        href="/tarifs"
        className="group page-container flex min-h-11 items-center justify-center gap-x-3 gap-y-1 py-2 leading-tight focus-visible:-outline-offset-4 sm:gap-x-5"
      >
        <span>
          <span className="max-md:hidden">Offre de lancement : </span>Limpidia Plus à{" "}
          <strong>{earlySupporter.price}</strong> au lieu de <s className="text-sage">{price}</s>
        </span>
        <span className="flex-none font-semibold text-sage">
          <span className="max-md:hidden">Il reste </span>
          {seatsLeft} place{seatsLeft > 1 ? "s" : ""}
          <span className="max-md:hidden"> sur {EARLY_SUPPORTER_SEATS}</span>
        </span>
        <span className="font-semibold underline decoration-bronze underline-offset-4 group-hover:decoration-current max-md:hidden">
          En profiter
        </span>
      </Link>
    </aside>
  );
}
