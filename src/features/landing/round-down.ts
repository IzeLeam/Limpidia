// Un effectif arrondi vers le bas, affiché suivi d'un « + » : 158 → 150, 12 → 10. Sous 10, 0 : on ne l'affiche pas.
export function roundDownForDisplay(n: number): number {
  const pas = n < 50 ? 10 : 50;
  return Math.floor(n / pas) * pas;
}
