import { describe, expect, test } from "vitest";

import { tax2026 } from "@/features/tax-engine/test-helpers";

describe("rental income", () => {
  test("micro-foncier: 30 % allowance", () => {
    expect(tax2026({ "4BE": 10000 }).netRentalIncome).toBe(7000);
  });

  test("micro-foncier: past losses (4BD) come after the allowance", () => {
    expect(tax2026({ "4BE": 10000, "4BD": 2000 }).netRentalIncome).toBe(5000);
  });

  test("régime réel: loss on the global income (4BC) and loss carried forward (4BB)", () => {
    const result = tax2026({ "4BC": 10700, "4BB": 7300, "1AJ": 50000 });
    expect(result.deductibleRentalLoss).toBe(10700);
    expect(result.rentalLossCarriedForward).toBe(7300);
    expect(result.taxableIncome).toBe(45000 - 10700);
    // 4BC is first set off against the income 4BA
    const other = tax2026({ "4BA": 1000, "4BC": 3000 });
    expect(other.deductibleRentalLoss).toBe(2000);
    expect(other.netRentalIncome).toBe(0);
  });

  test("régime réel: past losses (4BD) are set off against the rental income", () => {
    expect(tax2026({ "4BA": 8000, "4BD": 3000 }).netRentalIncome).toBe(5000);
    const result = tax2026({ "4BA": 2000, "4BD": 3000 });
    expect(result.netRentalIncome).toBe(0);
    expect(result.rentalLossCarriedForward).toBe(1000);
  });
});
