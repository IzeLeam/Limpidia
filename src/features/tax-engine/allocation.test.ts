import { describe, expect, test } from "vitest";

import { deductProRata, offsetInOrder } from "./allocation";

describe("deductProRata", () => {
  test("spreads the allowance in proportion, the last income gets the rounding remainder", () => {
    // 100 / 3 = 33.33 for each: 33, 33, then 34
    expect(deductProRata(100, { wages: 500, royalties: 500, bonus: 500 })).toEqual({
      wages: 467,
      royalties: 467,
      bonus: 466,
    });
  });

  test("the last income is the last one that is not empty", () => {
    expect(deductProRata(100, { wages: 0, royalties: 1000, bonus: 0 })).toEqual({
      wages: 0,
      royalties: 900,
      bonus: 0,
    });
  });
});

describe("offsetInOrder", () => {
  test("serves the first amounts first, within what is available", () => {
    expect(offsetInOrder(100, { first: 60, second: 60, third: 10 })).toEqual({
      used: { first: 60, second: 40, third: 0 },
      remaining: 0,
    });
    expect(offsetInOrder(100, { first: 60 })).toEqual({ used: { first: 60 }, remaining: 40 });
  });
});
