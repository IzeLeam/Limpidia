import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function hasActiveSubscription() {
  return !!(await activeSubscription());
}

// The running subscription, if any (periodEnd / cancelAtPeriodEnd give its renewal or end date)
export async function activeSubscription() {
  const subs = await auth.api.listActiveSubscriptions({ headers: await headers() });
  return subs.find((s) => s.status === "active" || s.status === "trialing") ?? null;
}
