import { describe, expect, test } from "vitest";

import { tax2026, tax2027 } from "@/features/tax-engine/test-helpers";

describe("household shares", () => {
  test("box T without a child has no effect", () => {
    const result = tax2026({ "0BT": true, otherIncome: 30000 });
    expect(result.shares).toBe(1);
    expect(result.cap).toBe(0);
  });

  test("couple with 3 children: 4 shares, cap of €7,228", () => {
    const result = tax2026({ familyStatus: "M", "0CF": 3, otherIncome: 50000 });
    expect(result.shares).toBe(4);
    expect(result.cap).toBe(7228);
  });

  test("married (M) and civil partners (O) are taxed together, divorced (D) and single (C) alone", () => {
    expect(tax2026({ familyStatus: "O" }).baseShares).toBe(2);
    expect(tax2026({ familyStatus: "D" }).baseShares).toBe(1);
  });

  test("widowed with one child: 2.5 shares, reference on 1 share, widow complement", () => {
    const result = tax2026({ familyStatus: "V", "0CF": 1, otherIncome: 60000 });
    expect(result.shares).toBe(2.5);
    expect(result.baseShares).toBe(1);
    // 3 half shares × 1,807 + 2,011
    expect(result.cap).toBe(5421 + 2011);
    expect(result.scaleTax).toBe(3410);
    // reference on 1 share: 11,104 − 7,432 = 3,672
    expect(result.netTax).toBe(3672);
    expect(result.marginalRate).toBe(30);
  });

  test("widowed without a dependant: 1 share", () => {
    expect(tax2026({ familyStatus: "V" }).shares).toBe(1);
  });

  test("box L: half share capped at €1,079", () => {
    const result = tax2026({ "0AL": true, otherIncome: 40000 });
    expect(result.shares).toBe(1.5);
    expect(result.cap).toBe(1079);
    expect(result.netTax).toBe(5104 - 1079);
  });

  test("boxes L and N: no half share", () => {
    expect(tax2026({ "0AL": true, "0AN": true }).shares).toBe(1);
  });

  test("box P (disability): half share and €1,801 complement", () => {
    const result = tax2026({ "0AP": true, otherIncome: 40000 });
    expect(result.shares).toBe(1.5);
    expect(result.cap).toBe(1807 + 1801);
  });

  test("box W (veteran over 74): half share, complement, senior allowance", () => {
    const result = tax2026({ "0AW": true, "0DA": 1945, otherIncome: 20000 });
    expect(result.shares).toBe(1.5);
    expect(result.cap).toBe(1807 + 1801);
    expect(result.seniorAllowance).toBe(1411);
    // too young: no half share
    expect(tax2026({ "0AW": true, "0DA": 1960 }).shares).toBe(1);
  });

  test("box S: couple with a member over 74", () => {
    const result = tax2026({ familyStatus: "M", "0AS": true, "0DA": 1948, "0DB": 1960 });
    expect(result.shares).toBe(2.5);
    expect(result.cap).toBe(1807 + 1801);
  });

  test("box G (war widow): half share", () => {
    expect(tax2026({ familyStatus: "V", "0AG": true }).shares).toBe(1.5);
  });

  test("shared custody: quarter share capped at €904", () => {
    const result = tax2026({ "0CH": 1 });
    expect(result.shares).toBe(1.25);
    expect(result.cap).toBe(904);
  });

  test("shared custody with box T: 1.5 shares, cap of €2,131", () => {
    const result = tax2026({ "0CH": 1, "0BT": true });
    expect(result.shares).toBe(1.5);
    expect(result.cap).toBe(2131);
  });

  test("couple, 2 children and 1 in shared custody: 3.5 shares", () => {
    const result = tax2026({ familyStatus: "M", "0CF": 2, "0CH": 1 });
    expect(result.shares).toBe(3.5);
    expect(result.cap).toBe(5421);
  });

  test("disabled child (0CG) and disabled person living in the home (0CR)", () => {
    expect(tax2026({ familyStatus: "M", "0CF": 1, "0CG": 1 }).shares).toBe(3);
    const result = tax2026({ "0CR": 1 });
    expect(result.shares).toBe(2);
    expect(result.cap).toBe(3614 + 1801);
  });

  test("an attached adult child (0DJ) counts as a child", () => {
    expect(tax2026({ "0DJ": 1 }).shares).toBe(1.5);
  });

  test("2027: amounts of the loi de finances", () => {
    expect(tax2027({ "0AL": true }).cap).toBe(1103);
    expect(tax2027({ "0AP": true }).cap).toBe(1847 + 1841);
    expect(tax2027({ familyStatus: "V", "0CF": 1 }).cap).toBe(1847 * 3 + 2055);
    expect(tax2027({ "0DN": 1, otherIncome: 20000 }).marriedChildrenAllowance).toBe(7006);
  });
});
