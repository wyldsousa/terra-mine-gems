import { describe, expect, it } from "vitest";
import { buildMonthlyReports } from "./coinReports";

describe("monthly coin reports", () => {
  it("separates months and computes in, out and balance per currency", () => {
    const r = buildMonthlyReports([
      { currency: "AB", amount: 100, kind: "entrada", earned_at: "2026-11-10T12:00:00" },
      { currency: "AB", amount: "30", kind: "saida", earned_at: "2026-11-20T12:00:00" },
      { currency: "AB", amount: 5, kind: "entrada", earned_at: "2026-12-01T12:00:00" },
    ]);
    expect(r.map((m) => m.month)).toEqual(["2026-12", "2026-11"]);
    expect(r[1]?.byCurrency["AB"]).toEqual({ in: 100, out: 30, net: 70 });
  });
});
