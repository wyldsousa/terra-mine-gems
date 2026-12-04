import { describe, expect, it } from "vitest";
import { currentPublicCoinReports, publicCoinMonth, untilNextCoinMonth } from "./publicCoinReports";

describe("current-month public coin reports", () => {
  it("shows only the current month without changing past records", () => {
    const rows = [
      { month: "2026-11", currency: "AB", entradas: 100, saidas: 30 },
      { month: "2026-12", currency: "AB", entradas: 25, saidas: 5 },
      { month: "2027-01", currency: "AB", entradas: 50, saidas: 10 },
    ];
    const original = structuredClone(rows);
    expect(currentPublicCoinReports(rows, "2026-12")).toEqual([
      { currency: "AB", entradas: 25, saidas: 5, saldo: 20 },
    ]);
    expect(rows).toEqual(original);
  });

  it("keeps AB, FC and TB separate and preserves unrounded balances", () => {
    expect(currentPublicCoinReports([
      { month: "2026-12", currency: "AB", entradas: "10.1234567", saidas: "3.0000001" },
      { month: "2026-12", currency: "FC", entradas: 4, saidas: 8 },
      { month: "2026-12", currency: "TB", entradas: 6, saidas: 6 },
    ], "2026-12")).toEqual([
      { currency: "AB", entradas: 10.1234567, saidas: 3.0000001, saldo: 10.1234567 - 3.0000001 },
      { currency: "FC", entradas: 4, saidas: 8, saldo: -4 },
      { currency: "TB", entradas: 6, saidas: 6, saldo: 0 },
    ]);
  });

  it("does not invent zero totals for an unavailable current month", () => {
    expect(currentPublicCoinReports([
      { month: "2026-11", currency: "AB", entradas: 10, saidas: 2 },
    ], "2026-12")).toEqual([]);
  });

  it("switches months automatically at the UTC year boundary", () => {
    const before = new Date("2026-12-31T23:59:59.999Z");
    const after = new Date(before.getTime() + untilNextCoinMonth(before));
    expect(untilNextCoinMonth(before)).toBe(1);
    expect(publicCoinMonth(before)).toBe("2026-12");
    expect(publicCoinMonth(after)).toBe("2027-01");
    const rows = [
      { month: "2026-12", currency: "TB", entradas: 12, saidas: 1 },
      { month: "2027-01", currency: "TB", entradas: 7, saidas: 2 },
    ];
    expect(currentPublicCoinReports(rows, publicCoinMonth(after))).toEqual([
      { currency: "TB", entradas: 7, saidas: 2, saldo: 5 },
    ]);
  });

  it("uses the same UTC month regardless of device timezone and handles February", () => {
    expect(publicCoinMonth(new Date("2026-12-31T22:00:00-03:00"))).toBe("2027-01");
    expect(untilNextCoinMonth(new Date("2028-02-29T23:59:59Z"))).toBe(1000);
  });
});