import { describe, expect, test } from "vitest";

import { tax2026 } from "@/features/tax-engine/test-helpers";

describe("withholding rate", () => {
  test("household rate on wages", () => {
    // 2,554 × 31,500 / 31,500 / 35,000 = 7.3 %
    expect(tax2026({ "1AJ": 35000 }).withholdingRate).toBe(7.3);
    expect(tax2026({ otherIncome: 13000 }).withholdingRate).toBe(0);
  });

  test("household rate on pensions", () => {
    expect(tax2026({ "1AS": 30000 }).withholdingRate).toBe(5.2);
  });
});
