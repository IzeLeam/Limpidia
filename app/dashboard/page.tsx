import Link from "next/link";
import { headers } from "next/headers";
import { requireSession } from "@/lib/session";
import { activeSubscription } from "@/lib/subscription";
import { auth, billingEnabled } from "@/lib/auth";
import { AccountActions } from "@/components/account-actions";
import { SiteHeader } from "@/components/site-header";
import { ChangePasswordForm, DeleteAccount } from "@/components/account-settings";
import { siteConfig } from "@/site.config";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const { user } = await requireSession();
  const [subscription, accounts] = await Promise.all([
    activeSubscription(),
    auth.api.listUserAccounts({ headers: await headers() }),
  ]);
  const subscribed = !!subscription;
  const hasPassword = accounts.some((a) => a.providerId === "credential");
  const periodEnd = subscription?.periodEnd
    ? new Intl.DateTimeFormat(siteConfig.lang, { dateStyle: "long" }).format(subscription.periodEnd)
    : null;
  const rows = [
    { label: "Email", value: user.email },
    { label: "Role", value: user.role ?? "user" },
    {
      label: "Plan",
      value: !subscribed
        ? "Free"
        : periodEnd
          ? `Pro · ${subscription.cancelAtPeriodEnd ? "ends" : "renews"} on ${periodEnd}`
          : "Pro",
    },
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
              <AccountActions subscribed={subscribed} billingEnabled={billingEnabled} />
              {subscribed && (
                <Link href="/pro" className="btn">Open Pro</Link>
              )}
            </div>
          </section>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {hasPassword && (
            <section className="card p-6">
              <h2 className="mb-4 text-sm font-semibold">Change password</h2>
              <ChangePasswordForm />
            </section>
          )}
          <section className="card p-6">
            <h2 className="mb-4 text-sm font-semibold">Delete account</h2>
            <DeleteAccount hasPassword={hasPassword} />
          </section>
        </div>
      </main>
    </>
  );
}
