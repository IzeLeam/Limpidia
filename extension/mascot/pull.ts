/** Share of the way that the card gives in before it comes loose, and share of the time that takes. */
const STRAIN = 0.12;
const STRAIN_TIME = 0.5;
const REBOUND = 0.8;

/** How far down the card is while the mascot pulls it: it resists, comes loose, and goes slightly past its place. */
export function pullProgress(time: number) {
  if (time < STRAIN_TIME) return STRAIN * (1 - (1 - time / STRAIN_TIME) ** 3);
  const remaining = (time - STRAIN_TIME) / (1 - STRAIN_TIME) - 1;
  const release = 1 + (REBOUND + 1) * remaining ** 3 + REBOUND * remaining ** 2;
  return STRAIN + (1 - STRAIN) * release;
}
