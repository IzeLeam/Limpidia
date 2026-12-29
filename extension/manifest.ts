import { LIMPIDIA_URL } from "./config";
import { SIMULATOR_ORIGIN } from "./simulator/simulator-page";

/** What Chrome reads first: the files of the extension, and the only two sites it may touch. */
export const manifest = {
  manifest_version: 3,
  name: "Limpidia",
  version: "0.1.0",
  description:
    "Remplit le simulateur officiel de l'impôt avec votre dossier Limpidia. Extension indépendante, sans lien avec l'administration.",
  icons: { 128: "icon.png" },
  action: { default_title: "Limpidia" },
  background: { service_worker: "background.js", type: "module" },
  content_scripts: [{ matches: [`${SIMULATOR_ORIGIN}/calcul_impot/*`], js: ["content-script.js"] }],
  // To know whether the member is signed in
  host_permissions: [`${LIMPIDIA_URL}/*`],
  web_accessible_resources: [{ resources: ["card.html"], matches: [`${SIMULATOR_ORIGIN}/*`] }],
} satisfies chrome.runtime.ManifestV3;
