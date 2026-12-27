import assert from "node:assert/strict";

import { test } from "vitest";

import { paidPurchase } from "./paid-purchase";

const payee = {
  status: "complete",
  payment_status: "paid",
  metadata: { userId: "u1", season: "2027" },
  payment_intent: { id: "pi_1", latest_charge: { refunded: false } },
} as const;

test("seule une session terminée et payée ouvre l'accès", () => {
  assert.deepEqual(paidPurchase(payee), {
    userId: "u1",
    season: "2027",
    paymentId: "pi_1",
    earlySupporter: false,
  });
  assert.equal(
    paidPurchase({ ...payee, metadata: { ...payee.metadata, earlySupporter: "1" } })
      ?.earlySupporter,
    true,
  );
  assert.equal(
    paidPurchase({
      ...payee,
      metadata: { ...payee.metadata, earlySupporter: "1" },
      payment_intent: null,
    })?.earlySupporter,
    false,
  );
  assert.equal(
    paidPurchase({ ...payee, payment_status: "no_payment_required", payment_intent: null })
      ?.paymentId,
    null,
  );
  assert.equal(paidPurchase({ ...payee, payment_status: "unpaid" }), null);
  assert.equal(
    paidPurchase({ ...payee, status: "open", payment_status: "no_payment_required" }),
    null,
  );
  assert.equal(paidPurchase({ ...payee, metadata: {} }), null);
  assert.equal(
    paidPurchase({ ...payee, payment_intent: { id: "pi_1", latest_charge: { refunded: true } } }),
    null,
  );
});
