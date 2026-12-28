import { redirect } from "next/navigation";

import { readMemberRequest } from "@/features/auth/member-request";
import { openCheckout } from "@/features/billing/checkout";
import { billingEnabled } from "@/features/billing/config";
import { recordPurchase } from "@/features/billing/purchases";
import { errorResponse } from "@/lib/api-response";

/** Gives the address of a Stripe payment page to the signed-in member. */
export async function POST(request: Request) {
  const member = await readMemberRequest(request);
  if (member instanceof Response) return member;
  if (!billingEnabled) return errorResponse(404, "Le paiement n'est pas ouvert.");
  const checkout = await openCheckout(member.userId, member.body.earlySupporter === true);
  return "error" in checkout
    ? errorResponse(checkout.status, checkout.error)
    : Response.json(checkout);
}

/** Return from Stripe: access opens at once, without waiting for the webhook. */
export async function GET(request: Request) {
  let isPaid = false;
  try {
    isPaid = await recordPurchase(new URL(request.url).searchParams.get("session") ?? "");
  } catch (error) {
    console.error("Stripe: returning session not readable", error);
  }
  redirect(isPaid ? "/comparaisons?thanks=1" : "/tarifs?pending=1");
}
