import Link from "next/link";

import { EARLY_SUPPORTER_SEATS } from "@/config/limits";
import type { Offer } from "@/features/billing/offer";

/**
 * Launch offer at the very top of the site, for those without Plus, while seats are left. Same ink in both themes.
 * The guide finds it by its label, and the layout of the public pages by `data-launch-banner`.
 */
export function LaunchOfferBanner({ offer: { price, earlySupporter } }: { offer: Offer }) {
  if (!price || !earlySupporter) return null;
  const { seatsLeft } = earlySupporter;
  return (
    <aside
      data-launch-banner
      aria-label="Offre de lancement"
      className="border-b border-bronze/55 bg-ink text-[15px] text-ivory max-[380px]:text-[13.5px]"
    >
      <Link
        href="/tarifs"
        className="group page-container flex min-h-11 items-center justify-center gap-x-5 gap-y-1 py-2 leading-[1.3] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-sage max-[380px]:gap-x-3"
      >
        <span>
          <span className="max-md:hidden">Offre de lancement : </span>Limpidia Plus à{" "}
          <strong className="text-[1.125em]">{earlySupporter.price}</strong> au lieu de{" "}
          <s className="text-[#d9e6d8] decoration-1">{price}</s>
        </span>
        <span className="flex-none font-semibold text-[#a6c6aa]">
          <span className="max-md:hidden">Il reste </span>
          {seatsLeft} place{seatsLeft > 1 ? "s" : ""}
          <span className="max-md:hidden"> sur {EARLY_SUPPORTER_SEATS}</span>
        </span>
        <span className="font-semibold underline decoration-[#d4936a] underline-offset-4 group-hover:decoration-current max-md:hidden">
          En profiter
        </span>
      </Link>
    </aside>
  );
}
