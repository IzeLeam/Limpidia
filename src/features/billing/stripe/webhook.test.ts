import Stripe from "stripe";
import { test, vi, expect } from "vitest";

const SECRET = "whsec_for_tests";
vi.stubEnv("STRIPE_WEBHOOK_SECRET", SECRET);
const { readStripeEvent } = await import("./webhook"); // after the secret: it is read when the module loads

const payload = JSON.stringify({ id: "evt_1", object: "event", type: "charge.refunded" });
const sign = (secret: string) => Stripe.webhooks.generateTestHeaderString({ payload, secret });
const receive = (body: string, signature?: string) =>
  readStripeEvent(
    new Request("https://site.test/api/webhooks/stripe", {
      method: "POST",
      body,
      headers: signature ? { "stripe-signature": signature } : {},
    }),
  );

test("an event signed by Stripe is accepted", async () => {
  const event = await receive(payload, sign(SECRET));
  expect(event?.id).toBe("evt_1");
});

test("a forged, altered or unsigned event is refused", async () => {
  expect(await receive(payload, sign("whsec_other"))).toBeNull();
  expect(await receive(payload.replace("evt_1", "evt_2"), sign(SECRET))).toBeNull();
  expect(await receive(payload)).toBeNull();
});
