import { test, expect } from "vitest";

import { launchOffer } from "./launch-offer";

const price = { text: "15 €", cents: 1500 };
const earlyPrice = { text: "5 €", cents: 500 };

test("the discount is rounded down: 66.7% is announced as 66%", () => {
  expect(launchOffer(price, earlyPrice, 50)).toStrictEqual({
    price: "5 €",
    seatsLeft: 50,
    discount: 66,
  });
});

test("no offer without a seat, without a price, or without a lower price", () => {
  expect(launchOffer(price, earlyPrice, 0)).toBeNull();
  expect(launchOffer(null, earlyPrice, 50)).toBeNull();
  expect(launchOffer(price, null, 50)).toBeNull();
  expect(launchOffer(price, price, 50)).toBeNull();
});
