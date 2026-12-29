/** What can lead to another site: "//", and the characters that browsers read as a slash or skip. */
const LEAVES_SITE = /\/\/|[\\\t\r\n]/;

/** Where to go after signing in: same-origin paths only. */
export function safeNext(next: string | null | undefined, fallback = "/dossier") {
  return next?.startsWith("/") && !LEAVES_SITE.test(next) ? next : fallback;
}
