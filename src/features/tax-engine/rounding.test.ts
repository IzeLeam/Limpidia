import { describe, expect, test } from "vitest";

import { roundDown, roundToEuro } from "./rounding";

describe("official rounding", () => {
  test("half a euro goes up, even when the float falls just below it", () => {
    expect(1335 * 0.7).toBeLessThan(934.5);
    expect(roundToEuro(1335 * 0.7)).toBe(935);
    expect(roundToEuro(934.49)).toBe(934);
    expect(roundToEuro(-2.5)).toBe(-3);
  });

  test("rounding down forgives float errors", () => {
    expect(roundDown(2.9999999)).toBe(3);
    expect(roundDown(2.99)).toBe(2);
  });
});
