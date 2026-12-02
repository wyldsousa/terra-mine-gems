import { buildMonthlyReports, monthKey, type CoinRow, type MonthReport } from "@/lib/coinReports";

const CUR = ["AB", "FC", "TB"] as const;
export const monthLabel = (k: string) => { const [y, m] = k.split("-").map(Number); const s = new Date(y ?? 2000, (m ?? 1) - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" }); return s.charAt(0).toUpperCase() + s.slice(1); };
export function groupByMonth<T extends { earned_at: string }>(rows: T[]): [string, T[]][] {
  const map = new Map<string, T[]>();
  for (const r of rows) { const k = monthKey(r.earned_at); map.set(k, [...(map.get(k) ?? []), r]); }
  return [...map.entries()];
}
const n = (v: number) => v.toLocaleString("pt-BR", { maximumFractionDigits: 4 });

export function MonthlyReportList({ reports }: { reports: MonthReport[] }) {
  if (!reports.length) return <p className="text-sm text-muted-foreground">Nenhum relatório ainda.</p>;
  return <div className="space-y-2">{reports.map((m, i) => (
    <details key={m.month} open={i === 0} className="rounded-lg border border-border">
      <summary className="cursor-pointer px-3 py-2 text-sm font-semibold">{monthLabel(m.month)}</summary>
      <table className="w-full text-xs"><thead><tr className="text-muted-foreground"><th className="px-3 py-1 text-left font-normal">Moeda</th><th className="text-right font-normal">Entradas</th><th className="text-right font-normal">Saídas</th><th className="px-3 text-right font-normal">Saldo</th></tr></thead>
        <tbody>{CUR.filter((c) => m.byCurrency[c]).map((c) => { const v = m.byCurrency[c]!; return <tr key={c} className="border-t border-border">
          <td className="px-3 py-1.5 font-medium">{c}</td><td className="num text-right text-primary">+{n(v.in)}</td><td className="num text-right text-destructive">−{n(v.out)}</td><td className="num px-3 text-right font-semibold">{n(v.net)}</td></tr>; })}</tbody></table>
    </details>))}</div>;
}

export function MonthlyReports({ rows }: { rows: CoinRow[] }) {
  return <section className="panel space-y-3 p-5"><h2 className="font-semibold">📑 Relatórios mensais</h2><MonthlyReportList reports={buildMonthlyReports(rows)} /></section>;
}
