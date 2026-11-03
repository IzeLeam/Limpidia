import Link from "next/link";
import { requireSession } from "@/lib/session";
import { hasActiveSubscription } from "@/lib/subscription";
import { stripeEnabled } from "@/lib/auth";
import { AccountActions } from "@/components/account-actions";
import { SiteHeader } from "@/components/site-header";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const { user } = await requireSession();
  const subscribed = await hasActiveSubscription();
  const rows = [
    { label: "Email", value: user.email },
    { label: "Role", value: user.role ?? "user" },
    { label: "Plan", value: subscribed ? "Pro" : "Free" },
  ];
  return (
    <>
      <SiteHeader user={user} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <section className="card md:col-span-2">
            <h2 className="border-b border-line px-6 py-4 text-sm font-semibold">Account</h2>
            <dl className="divide-y divide-line">
              {rows.map((r) => (
                <div key={r.label} className="flex items-center justify-between px-6 py-4 text-sm">
                  <dt className="text-muted">{r.label}</dt>
                  <dd className="font-medium">{r.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="card flex flex-col justify-between gap-8 p-6">
            <div>
              <h2 className="text-sm font-semibold">{subscribed ? "Pro" : "Free"}</h2>
              <p className="mt-2 text-sm text-muted">
                {subscribed ? "Your subscription is active." : "Unlock Pro content."}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <AccountActions subscribed={subscribed} billingEnabled={stripeEnabled} />
              {subscribed && (
                <Link href="/pro" className="btn">Open Pro</Link>
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
