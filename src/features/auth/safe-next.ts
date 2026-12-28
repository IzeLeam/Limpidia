/** Where to go after signing in: same-origin paths only (refuses "//evil.com" and absolute URLs). */
export function safeNext(next: string | null | undefined, fallback = "/dossier") {
  return next?.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")
    ? next
    : fallback;
}
