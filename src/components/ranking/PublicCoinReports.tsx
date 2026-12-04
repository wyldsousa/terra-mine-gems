import { useEffect, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, ChevronDown, Coins, Wallet } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { currentPublicCoinReports, publicCoinMonth, untilNextCoinMonth, type PublicCoinMonthRow } from "@/lib/publicCoinReports";

const fmt = (v: number) => Number(v).toLocaleString("pt-BR", { maximumFractionDigits: 6 });
const label = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" });
const currencies = [
  { code: "AB", name: "Atlas Bucks", game: "Atlas Earth" },
  { code: "FC", name: "Fortune Coins", game: "Fortune World" },
  { code: "TB", name: "Terra Bucks", game: "TerraMine" },
] as const;

/** Consent-controlled totals; refresh only on profile entry or a calendar month change. */
export function PublicCoinReports({ userId }: { userId: string }) {
  const [month, setMonth] = useState(publicCoinMonth);
  const [result, setResult] = useState<{ userId: string; month: string; rows: PublicCoinMonthRow[] } | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const checkMonth = () => {
      setMonth(publicCoinMonth());
      clearTimeout(timer);
      // Long months exceed the browser timeout limit; intermediate checks never fetch data.
      timer = setTimeout(checkMonth, Math.min(untilNextCoinMonth() + 50, 2_147_483_647));
    };
    const onVisible = () => { if (document.visibilityState === "visible") checkMonth(); };
    checkMonth();
    document.addEventListener("visibilitychange", onVisible);
    return () => { clearTimeout(timer); document.removeEventListener("visibilitychange", onVisible); };
  }, []);
  useEffect(() => {
    let active = true;
    setFailed(false);
    const load = async () => {
      try {
        const { data, error } = await supabase.rpc("public_coin_monthly", { p_user: userId });
        if (!active) return;
        if (error) setFailed(true);
        else setResult({ userId, month, rows: (data ?? []) as PublicCoinMonthRow[] });
      } catch { if (active) setFailed(true); }
    };
    void load();
    return () => { active = false; };
  }, [userId, month]);
  if (failed || result?.userId !== userId || result.month !== month || result.rows.length === 0) return null;
  const reports = currentPublicCoinReports(result.rows, month);
  return <details className="group/coins border-t border-border pt-3 text-sm">
    <summary className="flex cursor-pointer list-none items-center gap-2 font-semibold">
      <Coins className="h-4 w-4 shrink-0 text-primary" />
      <span className="flex-1">Relatórios de moedas</span>
      <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground group-open/coins:rotate-180" />
    </summary>
    <section className="mt-3 space-y-3" aria-label="Relatório de moedas do mês atual">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-medium capitalize">{label(month)}</h3>
        <span className="text-xs text-muted-foreground">Mês atual</span>
      </div>
      {reports.length === 0 && <p className="text-xs text-muted-foreground">Não há movimentações disponibilizadas neste mês.</p>}
      <div className="grid gap-3">
        {currencies.map(currency => {
          const report = reports.find(row => row.currency === currency.code);
          const balanceColor = report && report.saldo < 0 ? "text-destructive" : "text-primary";
          return <article key={currency.code} aria-label={`Relatório de ${currency.name}`} className="min-w-0 overflow-hidden rounded-lg border border-border bg-card text-card-foreground">
            <div className="p-3.5">
              <header className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-secondary font-display text-sm font-bold">{currency.code}</span>
                <div className="min-w-0"><h4 className="text-sm font-semibold">{currency.name}</h4><p className="text-xs text-muted-foreground">{currency.game}</p></div>
              </header>
              <dl className="mt-3 grid grid-cols-2 gap-3">
                <div className="min-w-0"><dt className="flex items-center gap-1 text-xs text-muted-foreground"><ArrowDownLeft className="h-3.5 w-3.5 shrink-0 text-success" />Entradas</dt><dd className="num mt-1 break-words text-sm font-medium text-success">{report ? `+${fmt(report.entradas)}` : <span className="font-sans text-xs font-normal text-muted-foreground">Não disponibilizado</span>}</dd></div>
                <div className="min-w-0"><dt className="flex items-center gap-1 text-xs text-muted-foreground"><ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-destructive" />Saídas</dt><dd className="num mt-1 break-words text-sm font-medium text-destructive">{report ? `−${fmt(report.saidas)}` : <span className="font-sans text-xs font-normal text-muted-foreground">Não disponibilizado</span>}</dd></div>
              </dl>
            </div>
            <div className="border-t border-border bg-muted/40 px-3.5 py-3">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Wallet className="h-3.5 w-3.5" />Saldo final do mês</p>
              {report ? <p className={`num mt-1 break-words text-2xl font-bold ${balanceColor}`}>{fmt(report.saldo)} <span className="font-sans text-xs font-medium text-muted-foreground">{currency.code}</span></p> : <p className="mt-1 text-sm text-muted-foreground">Não disponibilizado</p>}
            </div>
          </article>;
        })}
      </div>
    </section>
  </details>;
}
