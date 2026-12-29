import { EXTENSION_ID, READING_PAGE } from "./extension";

// If a foreign script ever ran in a page, it could not send a decrypted tax file to another site. Cloudflare: the
// captcha of the sign-in page
const contentSecurityPolicy = (frameAncestors: string) => ({
  key: "Content-Security-Policy",
  value: `connect-src 'self' https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; frame-ancestors ${frameAncestors}`,
});

/** By address; the last rule that matches wins. */
export const SECURITY_HEADERS = [
  { source: "/(.*)", headers: [contentSecurityPolicy("'none'")] },
  // The extension, and nobody else, loads this page out of sight
  { source: READING_PAGE, headers: [contentSecurityPolicy(`chrome-extension://${EXTENSION_ID}`)] },
];
