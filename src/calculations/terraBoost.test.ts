import { describe, expect, it } from "vitest";
import { DEFAULT_PARAMS } from "@/data/defaults";
import { calculateExpansionImpact, calculatePortfolioIncome, terraBoost } from "./terraMineCalculator";

describe("TerraMine new land boost", () => {
  it.each([
    [1, 50, 1, 5], [51, 150, 2, 7.5], [151, 300, 3, 10],
    [301, 600, 4, 12], [601, 1200, 5, 14], [1201, 2500, 6, 16],
    [2501, 5000, 7, 18], [5001, 10000, 8, 20],
  ])("lands %i–%i select level %i and multiplier %i", (min, max, level, multiplier) => {
    expect(terraBoost(min)).toMatchObject({ level, multiplier });
    expect(terraBoost(max)).toMatchObject({ level, multiplier });
  });
  it("replaces old saved multiplier without changing base rates or mine levels", () => {
    const mines = Array.from({ length: 51 }, () => ({ type: "gold" as const, level: 11 }));
    const result = calculatePortfolioIncome(mines, { ...DEFAULT_PARAMS, boostMultiplier: 99 }, 24);
    expect(result.withoutBoost.perMonth).toBeCloseTo(51 * 0.005702 * 1.1, 12);
    expect(result.withBoost.perMonth).toBeCloseTo(51 * 0.005702 * 1.1 * 7.5, 12);
    expect(calculatePortfolioIncome(mines.slice(0, 50), DEFAULT_PARAMS, 24).withBoost.perMonth).toBeCloseTo(50 * 0.005702 * 1.1 * 5, 12);
  });
  it("expansion applies the new tier to existing and newly added mines", () => {
    const mines = Array.from({ length: 50 }, () => ({ type: "gold" as const, level: 1 }));
    const result = calculateExpansionImpact(mines, [{ type: "gold", quantity: 1, level: 1 }], DEFAULT_PARAMS, 24);
    expect(result.currentMonthly).toBeCloseTo(50 * 0.005702 * 5, 12);
    expect(result.newMonthly).toBeCloseTo(51 * 0.005702 * 7.5, 12);
  });
  it("ignores obsolete saved tiers and preserves individual hours and calendar settings", () => {
    const params = { ...DEFAULT_PARAMS, daysPerMonth: 31, daysPerYear: 366, boostHoursPerDay: 12, boostTiers: [{ level: 1, maxLands: null, multiplier: 99 }] };
    const mines = Array.from({ length: 151 }, () => ({ type: "gold" as const, level: 11 }));
    const r = calculatePortfolioIncome(mines, params).withBoost;
    const daily = 151 * 0.005702 * 1.1 / 31 * 5.5;
    expect(terraBoost(151, params).multiplier).toBe(10);
    expect(r.perDay).toBeCloseTo(daily, 12);
    expect(r.perWeek).toBeCloseTo(daily * 7, 12);
    expect(r.perMonth).toBeCloseTo(daily * 31, 12);
    expect(r.perYear).toBeCloseTo(daily * 366, 12);
  });
});