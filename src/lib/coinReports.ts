export interface CoinRow { currency: string; amount: number | string; kind: string; earned_at: string }
export interface MonthReport { month: string; byCurrency: Record<string, { in: number; out: number; net: number }> }

export const monthKey = (iso: string) => { const d = new Date(iso); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };

/** Per-month entradas/saídas/saldo per currency, newest month first. */
export function buildMonthlyReports(rows: CoinRow[]): MonthReport[] {
  const map = new Map<string, MonthReport>();
  for (const r of rows) {
    const k = monthKey(r.earned_at);
    const m = map.get(k) ?? { month: k, byCurrency: {} };
    const c = m.byCurrency[r.currency] ?? { in: 0, out: 0, net: 0 };
    const v = Number(r.amount) || 0;
    if (r.kind === "saida") c.out += v; else c.in += v;
    c.net = c.in - c.out;
    m.byCurrency[r.currency] = c;
    map.set(k, m);
  }
  return [...map.values()].sort((a, b) => b.month.localeCompare(a.month));
}
