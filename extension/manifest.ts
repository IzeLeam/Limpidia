import { SIMULATOR_ORIGIN } from "@/config/official-simulator";

import { LIMPIDIA_URL } from "./config";

/** It sets the id of the extension, the same on every computer: the site only sends a tax file to that id. */
const PUBLIC_KEY =
  "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEArba/rhgFEuyh7IS1ulxi558zIWVROQ6n8b023x7nSvGru+dutFpfLmGaTS5EakQm/kCs0U6ODyhWLc6FMk0EVxNASglB4hsE3XEat6ENcoSz94Bl/hqrv5i0bmuEjTB8P5O85msZc7AutNAY4AjO/JYuvMklLv0psy9vqx6tHL3DHlAillw3idUEpR6C+dwOkNb+9AcluiTx37zURG23OdAJe5NIYZclYqTJak3QoCma5Wd0UJEiv08f81X4uIWDQU8yC8M1zWEkqRaQCWTONGeYwv67jj/HQaV1fpd2Ys1lgOGqkZWyNZCZX2/D3J/g9cZ7qGxTMwhANfcBiyLpowIDAQAB";

/** What Chrome reads first: the files of the extension, and the only two sites it may touch. */
export const manifest = {
  manifest_version: 3,
  name: "Limpidia",
  version: "1.0.1",
  key: PUBLIC_KEY,
  description:
    "Remplissez automatiquement les formulaires officiels impots.gouv.fr avec votre dossier Limpidia. Indépendant de l'administration.",
  icons: { 48: "icon-48.png", 128: "icon-128.png" },
  action: { default_title: "Limpidia" },
  background: { service_worker: "background.js", type: "module" },
  content_scripts: [{ matches: [`${SIMULATOR_ORIGIN}/calcul_impot/*`], js: ["content-script.js"] }],
  // To load Limpidia in a document that nobody sees
  permissions: ["offscreen"],
  // To know whether the member is signed in, to read their tax file, and to find a tab of Limpidia already open
  host_permissions: [`${LIMPIDIA_URL}/*`],
  externally_connectable: { matches: [`${LIMPIDIA_URL}/*`] },
  content_security_policy: {
    extension_pages: `default-src 'self'; style-src 'self' 'unsafe-inline'; connect-src ${LIMPIDIA_URL}; frame-src ${LIMPIDIA_URL}; object-src 'none'; base-uri 'none'; form-action 'none'`,
  },
  web_accessible_resources: [
    { resources: ["card.html", "mascot.html"], matches: [`${SIMULATOR_ORIGIN}/*`] },
  ],
} satisfies chrome.runtime.ManifestV3;
