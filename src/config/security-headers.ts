import { EXTENSION_ID, READING_PAGE } from "./extension";

const CAPTCHA = "https://challenges.cloudflare.com";
// React only needs it in development, to rebuild the errors of the server
const DEVELOPMENT_EVAL = process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";

/** Nothing comes from another site, and nothing goes there, except for the captcha of the sign-in page. */
const contentSecurityPolicy = (frameAncestors: string) => ({
  key: "Content-Security-Policy",
  value: [
    "default-src 'self'",
    // Inline: the scripts of Next.js and the theme. WebAssembly: Argon2id, which opens the member's vault
    `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${DEVELOPMENT_EVAL} ${CAPTCHA}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    `connect-src 'self' ${CAPTCHA}`,
    `frame-src ${CAPTCHA}`,
    "form-action 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    `frame-ancestors ${frameAncestors}`,
  ].join("; "),
});

/** By address; the last rule that matches wins. */
export const SECURITY_HEADERS = [
  { source: "/(.*)", headers: [contentSecurityPolicy("'none'")] },
  // The extension, and nobody else, loads this page out of sight
  { source: READING_PAGE, headers: [contentSecurityPolicy(`chrome-extension://${EXTENSION_ID}`)] },
];
