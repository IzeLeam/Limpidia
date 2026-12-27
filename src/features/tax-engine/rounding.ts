/**
 * Nearest euro, like `arr()` in the code M of the DGFiP.
 * Same margins as the official program: 1335 × 0.7 must round as 934.5, not as the 934.4999… a float gives.
 */
export const roundToEuro = (amount: number) =>
  Math.sign(amount) * Math.floor(Math.abs(amount) + 0.50005);

/** Whole part, like `inf()` in the code M, with its margin against float errors. */
export const roundDown = (amount: number) => Math.floor(amount + 0.000001);
