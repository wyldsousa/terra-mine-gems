import { describe, expect, it } from "vitest";
import { DEFAULT_LAND_PARAMS } from "@/data/landGames";
import { calculateLandIncome } from "./landGameCalculator";
import { estimateUnitsForMonthly } from "./landTargetSimulator";

describe("target simulator", () => {
  it("finds the minimum land count reaching the target with real tiers", () => {
    const base = { counts: { common: 238, rare: 156, epic: 66, legendary: 21 }, badges: 17, boostHoursPerDay: 24, events: [], goals: [], balance: 0, params: DEFAULT_LAND_PARAMS.atlas } as never;
    const est = estimateUnitsForMonthly(base, 10, 200_000, 0);
    expect(est.reachable).toBe(true);
    expect(est.monthly).toBeGreaterThanOrEqual(10);
    const below = estimateUnitsForMonthly(base, est.monthly * 0.999999, 200_000, 0);
    expect(below.units).toBeLessThanOrEqual(est.units);
    const counts = { common: est.units * 238 / 481, rare: est.units * 156 / 481, epic: est.units * 66 / 481, legendary: est.units * 21 / 481 };
    expect(calculateLandIncome({ ...(base as object), counts } as never, 0).monthly).toBeCloseTo(est.monthly, 6);
  });
  it("returns zero for no target", () => {
    const base = { counts: {}, badges: 0, boostHoursPerDay: 0, events: [], goals: [], balance: 0, params: DEFAULT_LAND_PARAMS.fortune } as never;
    expect(estimateUnitsForMonthly(base, 0).units).toBe(0);
  });
});
