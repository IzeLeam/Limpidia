"use client";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-errors";

export function AccountActions({
  subscribed,
  billingEnabled,
}: {
  subscribed: boolean;
  billingEnabled: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!billingEnabled) {
    return <p className="text-sm text-muted">Billing is not configured yet.</p>;
  }

  // On success Better Auth redirects to Stripe, so busy stays on until the page unloads
  // (also prevents a double click from opening two Checkout sessions).
  async function run(action: () => Promise<{ error: { code?: string; message?: string; status?: number } | null }>) {
    setBusy(true);
    setError("");
    const { error } = await action();
    if (error) {
      setBusy(false);
      setError(authErrorMessage(error));
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {subscribed ? (
        <button
          className="btn"
          disabled={busy}
          onClick={() => run(() => authClient.subscription.billingPortal({ returnUrl: "/dashboard" }))}
        >
          {busy ? "Redirecting…" : "Manage billing"}
        </button>
      ) : (
        <button
          className="btn btn-primary"
          disabled={busy}
          onClick={() =>
            run(() =>
              authClient.subscription.upgrade({
                plan: "pro",
                successUrl: "/pro",
                cancelUrl: "/dashboard",
              }),
            )
          }
        >
          {busy ? "Redirecting…" : "Upgrade to Pro"}
        </button>
      )}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    </div>
  );
}
