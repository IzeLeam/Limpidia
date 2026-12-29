// Everything the extension knows about the official simulator stays in this folder

export const SIMULATOR_ORIGIN = "https://simulateur-ir-ifi.impots.gouv.fr";

const FORM_PATH = /^\/calcul_impot\/(\d{4})\/(simplifie|complet)\/(?:index\.htm)?$/;

export type SimulatorPage = { isSimplified: boolean; taxYear: string };

/** Null outside of the two forms: home page, help windows, result. */
export function recognizePage(pathname: string): SimulatorPage | null {
  const [, taxYear, form] = FORM_PATH.exec(pathname) ?? [];
  return taxYear ? { isSimplified: form === "simplifie", taxYear } : null;
}

export const simplifiedFormUrl = (taxYear: string) =>
  `${SIMULATOR_ORIGIN}/calcul_impot/${taxYear}/simplifie/index.htm`;
