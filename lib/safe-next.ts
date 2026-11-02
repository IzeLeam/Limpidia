// Only allow same-origin relative redirects (blocks "//evil.com" and absolute URLs)
export function safeNext(next: string | null | undefined, fallback = "/dashboard") {
  return next?.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : fallback;
}
