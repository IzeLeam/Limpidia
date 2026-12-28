import { WITHDRAWAL_DAYS } from "@/config/limits";

// Three days more than announced: the law extends the period when it ends on a weekend or a public holiday
const PERIOD_MS = (WITHDRAWAL_DAYS + 3) * 86_400_000;

/** A purchase made after this moment can still be withdrawn from. */
export const withdrawalCutoff = (now = Date.now()) => new Date(now - PERIOD_MS);

/** Access given by a promotion code has no payment, so nothing to give back. */
export const canWithdraw = (
  purchase: { paymentId: string | null; createdAt: Date } | undefined,
  now?: number,
) => !!purchase?.paymentId && purchase.createdAt > withdrawalCutoff(now);
