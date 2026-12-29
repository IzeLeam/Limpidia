export const SIMULATOR_ORIGIN = "https://simulateur-ir-ifi.impots.gouv.fr";

export const simplifiedFormUrl = (taxYear: string) =>
  `${SIMULATOR_ORIGIN}/calcul_impot/${taxYear}/simplifie/index.htm`;
