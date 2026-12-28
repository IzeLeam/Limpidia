import { test, expect } from "vitest";

import { readPayment, toMetadata, type ExpandedSession } from "./session";

const paidSession: ExpandedSession = {
  status: "complete",
  payment_status: "paid",
  metadata: { userId: "u1", season: "2027" },
  payment_intent: { id: "pi_1", latest_charge: { refunded: false } },
  amount_total: 1500,
  currency: "eur",
};
const freeAccess = { payment_status: "no_payment_required", payment_intent: null } as const;

const read = (changes: Partial<ExpandedSession>) => readPayment({ ...paidSession, ...changes });
const purchaseOf = (changes: Partial<ExpandedSession>) => {
  const payment = read(changes);
  return payment.state === "paid" ? payment.purchase : null;
};

test("a completed and paid session opens access", () => {
  expect(read({})).toStrictEqual({
    state: "paid",
    purchase: { userId: "u1", season: "2027", paymentId: "pi_1", earlySupporter: false },
    total: { cents: 1500, currency: "eur" },
  });
});

test("the launch price takes a seat, unless access was given by a code", () => {
  const metadata = { userId: "u1", season: "2027", earlySupporter: "1" };
  expect(purchaseOf({ metadata })?.earlySupporter).toBe(true);
  expect(purchaseOf({ metadata, payment_intent: null })?.earlySupporter).toBe(false);
});

test("a 100% promotion code opens access without a payment", () => {
  expect(purchaseOf(freeAccess)?.paymentId).toBeNull();
});

test("an open, unknown or refunded session opens nothing", () => {
  expect(read({ ...freeAccess, status: "open" }).state).toBe("none");
  expect(read({ metadata: {} }).state).toBe("none");
  const refunded = { id: "pi_1", latest_charge: { refunded: true } };
  expect(read({ payment_intent: refunded }).state).toBe("none");
});

test("a bank transfer on its way opens nothing yet, and is known as such", () => {
  expect(read({ payment_status: "unpaid" })).toStrictEqual({
    state: "delayed",
    userId: "u1",
    season: "2027",
  });
  expect(read({ payment_status: "unpaid", status: "open" }).state).toBe("none");
});

test("the metadata written on a session is read back", () => {
  const order = { id: "o1", session: null, expiresAt: new Date() };
  const metadata = toMetadata({ ...order, userId: "u2", season: "2027", earlySupporter: true });
  expect(purchaseOf({ metadata })).toStrictEqual({
    userId: "u2",
    season: "2027",
    paymentId: "pi_1",
    earlySupporter: true,
  });
});
