"use client";
import { authClient } from "@/lib/auth-client";

export function AccountActions({ subscribed }: { subscribed: boolean }) {
  return subscribed ? (
    <button
      className="btn"
      onClick={() => authClient.subscription.billingPortal({ returnUrl: "/dashboard" })}
    >
      Manage billing
    </button>
  ) : (
    <button
      className="btn btn-primary"
      onClick={() =>
        authClient.subscription.upgrade({
          plan: "pro",
          successUrl: "/pro",
          cancelUrl: "/dashboard",
        })
      }
    >
      Upgrade to Pro
    </button>
  );
}
