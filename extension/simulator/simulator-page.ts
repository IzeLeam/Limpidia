// Everything the extension knows about the pages of the official simulator stays in this folder

const FORM_PATH = /^\/calcul_impot\/(\d{4})\/(simplifie|complet)\/(?:index\.htm)?$/;

export type SimulatorPage = { isSimplified: boolean; taxYear: string };

/** Null outside of the two forms: home page, help windows, result. */
export function recognizePage(pathname: string): SimulatorPage | null {
  const [, taxYear, form] = FORM_PATH.exec(pathname) ?? [];
  return taxYear ? { isSimplified: form === "simplifie", taxYear } : null;
}
