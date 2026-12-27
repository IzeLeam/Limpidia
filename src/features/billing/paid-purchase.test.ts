import assert from "node:assert/strict";
import { test } from "vitest";
import { achatPaye } from "./paid-purchase";

const payee = { status: "complete", payment_status: "paid", metadata: { userId: "u1", saison: "2027" }, payment_intent: { id: "pi_1", latest_charge: { refunded: false } } } as const;

test("seule une session terminée et payée ouvre l'accès", () => {
  assert.deepEqual(achatPaye(payee), { userId: "u1", saison: "2027", paiement: "pi_1", soutien: false });
  assert.equal(achatPaye({ ...payee, metadata: { ...payee.metadata, soutien: "1" } })?.soutien, true);
  assert.equal(achatPaye({ ...payee, metadata: { ...payee.metadata, soutien: "1" }, payment_intent: null })?.soutien, false);
  assert.equal(achatPaye({ ...payee, payment_status: "no_payment_required", payment_intent: null })?.paiement, null);
  assert.equal(achatPaye({ ...payee, payment_status: "unpaid" }), null);
  assert.equal(achatPaye({ ...payee, status: "open", payment_status: "no_payment_required" }), null);
  assert.equal(achatPaye({ ...payee, metadata: {} }), null);
  assert.equal(achatPaye({ ...payee, payment_intent: { id: "pi_1", latest_charge: { refunded: true } } }), null);
});
