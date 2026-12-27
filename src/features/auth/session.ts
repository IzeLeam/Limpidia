import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "./auth";

/** The current session, read once per request however many components ask for it. */
export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));

// Defense in depth: the proxy redirects early, pages re-check authoritatively.
export async function requireSession(role?: string) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (role && session.user.role !== role) redirect("/dossier");
  return session;
}
