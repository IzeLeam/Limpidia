/** The Chrome extension that may receive a tax file. It follows from the public key in extension/manifest.ts. */
export const EXTENSION_ID = "odpghjecmcgaklfpccfijkobbidpgfdl";

export const EXTENSION_STORE_PAGE = `https://chromewebstore.google.com/detail/${EXTENSION_ID}`;

/** The page that the extension loads out of sight to read the tax file. */
export const READING_PAGE = "/extension/lecture";
