// Only allow same-origin relative redirects (blocks "//evil.com" and absolute URLs)
export function safeNext(next: string | null | undefined, fallback = "/dossier") {
  return next?.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")
    ? next
    : fallback;
}
