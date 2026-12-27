import { describe, expect, test } from "vitest";

import { tax2026 } from "@/features/tax-engine/test-helpers";

describe("reference income", () => {
  test("includes income under the prélèvement libératoire and the exempt income of people posted to France", () => {
    expect(tax2026({ "2DM": 100, "2XX": 200, "2VM": 300 }).referenceIncome).toBe(600);
  });

  test("investments under the flat tax are added before any allowance", () => {
    expect(tax2026({ "2DC": 1000 }).referenceIncome).toBe(1000);
    expect(tax2026({ "2DC": 1000, "2OP": true }).referenceIncome).toBe(1000); // the 40 % allowance is added back, like the official simulator
  });
});
