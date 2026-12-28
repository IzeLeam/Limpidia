import { billingEnabled } from "@/features/billing/config";
import { handleStripeEvent, readStripeEvent } from "@/features/billing/stripe/webhook";
import { emptyResponse, errorResponse } from "@/lib/api-response";

/** Called by Stripe, without a session: only the signature counts. An error (database or Stripe) answers 500, and Stripe tries again. */
export async function POST(request: Request) {
  if (!billingEnabled) return emptyResponse(404);
  const event = await readStripeEvent(request);
  if (!event) return errorResponse(400, "Signature invalide.");
  await handleStripeEvent(event);
  return emptyResponse(200);
}
