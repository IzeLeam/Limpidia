import type { Price } from "./price";

export type LaunchOffer = {
  price: string;
  seatsLeft: number;
  /** In percent, rounded down so as never to announce more than the real one. */
  discount: number;
};

/** Null: no launch price, no seat left, or a price that is not lower. */
export function launchOffer(
  price: Price | null,
  earlyPrice: Price | null,
  seatsLeft: number,
): LaunchOffer | null {
  if (!price || !earlyPrice || seatsLeft === 0) return null;
  const discount = Math.floor((1 - earlyPrice.cents / price.cents) * 100);
  return discount > 0 ? { price: earlyPrice.text, seatsLeft, discount } : null;
}
