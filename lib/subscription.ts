import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function hasActiveSubscription() {
  const subs = await auth.api.listActiveSubscriptions({ headers: await headers() });
  return subs.some((s) => s.status === "active" || s.status === "trialing");
}
