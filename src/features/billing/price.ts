import { fetchPrice } from "./stripe/payments";

export type Price = { text: string; cents: number };

export const formatPrice = (cents: number, currency: string) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency,
    trailingZeroDisplay: "stripIfInteger",
  }).format(cents / 100);

// Kept in memory: it shows on every page, and the amount of a Stripe price never changes (a new amount is a new id)
const priceCache = new Map<string, Price>();

/** A price read from Stripe, so that it never differs from the amount charged. Null: Stripe does not answer. */
export async function getPrice(id: string): Promise<Price | null> {
  const cached = priceCache.get(id);
  if (cached) return cached;
  try {
    const fetched = await fetchPrice(id);
    if (!fetched) return null;
    const price = { text: formatPrice(fetched.cents, fetched.currency), cents: fetched.cents };
    priceCache.set(id, price);
    return price;
  } catch (error) {
    console.error("Stripe: price not readable", error);
    return null;
  }
}
