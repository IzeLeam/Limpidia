"use client";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-field";
import { callApi, messageOf } from "@/lib/api-client";

import { UpgradeLabel } from "./upgrade-label";

const FALLBACK = "Le paiement ne répond pas. Réessayez dans un instant.";

/**
 * Leads to the Stripe payment page: no bank details go through the site. Belongs inside a PlusPlan.
 * `discount` is the one of the launch price just shown, if seats are left.
 */
export function CheckoutButton({ discount }: { discount?: number }) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");

  async function openPaymentPage() {
    setIsPending(true);
    setError("");
    try {
      const { url } = await callApi<{ url: string | null }>("/api/checkout", {
        method: "POST",
        body: { earlySupporter: !!discount },
        fallback: FALLBACK,
      });
      if (!url) throw new Error("Stripe gave no payment page");
      // Still pending: the button stays disabled until the browser leaves the page
      location.assign(url);
    } catch (caught) {
      setIsPending(false);
      setError(messageOf(caught, FALLBACK));
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="primary"
        className="h-12 w-full px-7 text-[1rem]"
        disabled={isPending}
        onClick={openPaymentPage}
      >
        <UpgradeLabel discount={discount} />
      </Button>
      <FormError className="mt-3 text-[0.875rem] text-inherit">{error}</FormError>
    </>
  );
}
