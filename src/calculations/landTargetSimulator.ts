import type { LandState } from "@/data/landGames";
import { calculateLandIncome, totalUnits } from "./landGameCalculator";

/** Rarity mix used to grow a portfolio: current lands, else reference probabilities, else equal. */
export function rarityMix(s: LandState): Record<string, number> {
  const total = totalUnits(s);
  const rs = s.params.rarities;
  const raw = total > 0 ? rs.map((r) => Number(s.counts[r.id]) || 0) : rs.map((r) => r.probability ?? 0);
  const sum = raw.reduce((a, b) => a + b, 0);
  return Object.fromEntries(rs.map((r, i) => [r.id, sum > 0 ? (raw[i] ?? 0) / sum : 1 / rs.length]));
}

export interface TargetEstimate { units: number; monthly: number; additional: number; reachable: boolean }

/**
 * Smallest land count whose real monthly projection (tiers, badge bonus, boost hours, events)
 * reaches `targetMonthly` (in the game's own currency). Badges stay as configured.
 */
export function estimateUnitsForMonthly(s: LandState, targetMonthly: number, maxUnits = 200_000, now = Date.now()): TargetEstimate {
  const current = totalUnits(s);
  if (!(targetMonthly > 0)) return { units: 0, monthly: 0, additional: 0, reachable: true };
  const mix = rarityMix(s);
  const perUnitBase = s.params.rarities.reduce((a, r) => a + (mix[r.id] ?? 0) * r.perSecond, 0);
  if (!(perUnitBase > 0)) return { units: 0, monthly: 0, additional: 0, reachable: false };
  // Monthly income is linear in base per-second for a fixed tier; cache the ratio per tier.
  const ratio = new Map<number, number>();
  const ratioFor = (n: number) => {
    const probe = { ...s, counts: { ...s.counts } };
    for (const r of s.params.rarities) probe.counts[r.id] = (mix[r.id] ?? 0) * n;
    const inc = calculateLandIncome(probe, now);
    const key = inc.multiplier * 1000 + inc.bonusPercent;
    if (!ratio.has(key)) ratio.set(key, inc.basePerSecond > 0 ? inc.monthly / inc.basePerSecond : 0);
    return ratio.get(key) ?? 0;
  };
  const tierStarts = new Set<number>([1]);
  for (const t of [...s.params.boostTiers, ...(s.params.bonusSource === "units" ? s.params.bonusTiers : [])]) tierStarts.add(Math.max(1, t.min));
  const starts = [...tierStarts].sort((a, b) => a - b);
  for (let i = 0; i < starts.length; i++) {
    const from = starts[i] ?? 1;
    const to = Math.min((starts[i + 1] ?? maxUnits + 1) - 1, maxUnits);
    const k = ratioFor(from);
    if (!(k > 0)) continue;
    const need = Math.max(from, Math.ceil(targetMonthly / (k * perUnitBase) - 1e-9));
    if (need <= to) return { units: need, monthly: need * perUnitBase * k, additional: Math.max(0, need - current), reachable: true };
  }
  return { units: maxUnits, monthly: 0, additional: 0, reachable: false };
}
