// Figures and dates as French readers expect them.
const euros = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});
const number = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });
const percent = new Intl.NumberFormat("fr-FR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** Whole euros. `|| 0` turns -0 into 0. */
export const formatEuros = (amount: number) => euros.format(Math.round(amount) || 0);

/** Up to two decimals: 1,5. */
export const formatNumber = (value: number) => number.format(value);

/** One decimal, from a value already in percent: 12,3 %. A non-breaking space keeps the sign with its figure. */
export const formatPercent = (value: number) => `${percent.format(value)}\u00a0%`;

/** A share of one as a percentage, with the decimals it needs: 0.4525 gives 45,25 %. */
export const formatRate = (share: number) => `${formatNumber(share * 100)}\u00a0%`;

const PARIS = { timeZone: "Europe/Paris" } as const;

/** 27 décembre 2026, in Paris time whatever the server's clock. */
export const formatDate = (date: Date) =>
  date.toLocaleDateString("fr-FR", { dateStyle: "long", ...PARIS });

/** 14:05, in Paris time. */
export const formatTime = (date: Date) =>
  date.toLocaleTimeString("fr-FR", { timeStyle: "short", ...PARIS });
