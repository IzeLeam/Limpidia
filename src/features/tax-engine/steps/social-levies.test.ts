import { describe, expect, test } from "vitest";

import { tax2026 } from "@/features/tax-engine/test-helpers";

describe("social levies", () => {
  test("rents: 9.7 % + 7.5 % of the net income, €61 threshold", () => {
    const micro = tax2026({ "4BE": 10000 }); // net 7,000
    expect(micro.rentalCsgCrds).toBe(679);
    expect(micro.solidarityLevy).toBe(525);
    expect(micro.socialLevies).toBe(1204);
    expect(micro.nextYearDeductibleCsg).toBe(476);
    // régime réel: 4BA − 4BB − 4BC − 4BD
    expect(tax2026({ "4BA": 20000, "4BB": 2000, "4BC": 3000, "4BD": 1000 }).socialLevies).toBe(
      1358 + 1050,
    );
    expect(tax2026({ "4BA": 5000, "4BC": 8000 }).socialLevies).toBe(0);
    const small = tax2026({ "4BE": 300 }); // 20 + 16 < 61
    expect(small.socialLevies).toBe(0);
    expect(small.nextYearDeductibleCsg).toBe(0);
  });

  test("instalments (8HX, 8IX) net of the refunds (8HZ, 8IZ)", () => {
    const result = tax2026({ "4BE": 10000, "8HX": 1000, "8HZ": 100, "8IX": 50, "8IZ": 80 });
    expect(result.leviesAlreadyPaid).toBe(870);
    expect(result.leviesBalance).toBe(1204 - 870);
    // under €61 nothing is due and the instalment is given back in full (official simulator 2026)
    const small = tax2026({ "4BE": 300, "8HX": 50 });
    expect(small.socialLevies).toBe(0);
    expect(small.leviesBalance).toBe(-50);
  });

  test("capital gains and annuities: 11.1 % + 7.5 % (official simulator 2026)", () => {
    const result = tax2026({ "1AJ": 40000, "4BA": 5000, "3VG": 3333, "1CW": 2222 });
    expect([result.rentalCsgCrds, result.investmentCsgCrdsDue, result.solidarityLevy]).toEqual([
      485, 469, 692,
    ]);
    expect(tax2026({ "3VG": 300 }).socialLevies).toBe(0); // 33 + 23 < 61
    expect(tax2026({ "3VG": 300, "8HX": 20 }).leviesBalance).toBe(-20);
    expect(tax2026({ "3VG": 5000 }).nextYearDeductibleCsg).toBe(0);
    expect(tax2026({ "3VG": 5000, "2OP": true }).nextYearDeductibleCsg).toBe(340);
  });
});
