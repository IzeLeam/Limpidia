import { requireSession } from "@/lib/session";
import { hasActiveSubscription } from "@/lib/subscription";
import { billingEnabled } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { AccountActions } from "@/components/account-actions";

export const metadata = { title: "Pro" };

export default async function Pro() {
  const { user } = await requireSession();
  const subscribed = await hasActiveSubscription();
  return (
    <>
      <SiteHeader user={user} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
        <h1 className="text-3xl font-semibold tracking-tight">Pro</h1>
        {subscribed ? (
          <p className="mt-3 text-muted">Welcome to your Pro workspace.</p>
        ) : (
          // Free users get an upsell instead of a silent redirect
          <section className="card mt-10 max-w-md space-y-6 p-6">
            <div>
              <h2 className="text-sm font-semibold">Pro plan required</h2>
              <p className="mt-2 text-sm text-muted">Upgrade to unlock this page.</p>
            </div>
            <AccountActions subscribed={false} billingEnabled={billingEnabled} />
          </section>
        )}
      </main>
    </>
  );
}
