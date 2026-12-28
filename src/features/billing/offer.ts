import { cache } from "react";

import { billingEnabled, EARLY_PRICE_ID, PRICE_ID } from "./config";
import { launchOffer, type LaunchOffer } from "./launch-offer";
import { countSeatsLeft } from "./orders";
import { getPrice } from "./price";
import { hasPlusAccess } from "./purchases";
import { CURRENT_SEASON } from "./season";
import { settleExpiredOrders } from "./settlement";

/** What a page needs to open a feature or to offer Plus. */
export type Offer = {
  hasAccess: boolean;
  /** Null: nothing is for sale, or Stripe does not answer. */
  price: string | null;
  /** Launch price, for those without Plus, while seats are left. */
  earlySupporter: LaunchOffer | null;
};

/** Cached: the banner and the page show the same number of seats. */
export const getOffer = cache(async (userId: string | undefined): Promise<Offer> => {
  const hasAccess = !!userId && (await hasPlusAccess(userId));
  if (!billingEnabled) return { hasAccess, price: null, earlySupporter: null };
  if (EARLY_PRICE_ID) void settleExpiredOrders(); // not awaited: the next page will have the right count
  const [price, earlyPrice, seatsLeft] = await Promise.all([
    getPrice(PRICE_ID),
    EARLY_PRICE_ID ? getPrice(EARLY_PRICE_ID) : null,
    EARLY_PRICE_ID ? countSeatsLeft(CURRENT_SEASON, userId) : 0,
  ]);
  return {
    hasAccess,
    price: price?.text ?? null,
    earlySupporter: hasAccess ? null : launchOffer(price, earlyPrice, seatsLeft),
  };
});
