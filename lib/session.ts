import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

// Defense in depth: the proxy redirects early, pages re-check authoritatively.
export async function requireSession(role?: string) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (role && session.user.role !== role) redirect("/dashboard");
  return session;
}
