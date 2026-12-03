import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Row { month: string; currency: string; entradas: number; saidas: number }
const fmt = (v: number) => Number(v).toLocaleString("pt-BR", { maximumFractionDigits: 6 });
const label = (m: string) => { const [y, mo] = m.split("-"); return new Date(Number(y), Number(mo) - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" }); };

/** Monthly coin totals a ranking participant chose to share (loaded once when the profile opens). */
export function PublicCoinReports({ userId }: { userId: string }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    setRows(null); setFailed(false);
    void supabase.rpc("public_coin_monthly", { p_user: userId }).then(({ data, error }) => {
      if (!active) return;
      if (error) setFailed(true); else setRows((data ?? []) as Row[]);
    });
    return () => { active = false; };
  }, [userId]);
  if (failed || rows === null || rows.length === 0) return null;
  const months = [...new Set(rows.map((r) => r.month))].slice(0, 6);
  return <details className="border-t border-border pt-3 text-xs">
    <summary className="cursor-pointer font-semibold">🪙 Relatórios de moedas</summary>
    <div className="mt-2 space-y-2">{months.map((m) => <div key={m}>
      <p className="capitalize text-muted-foreground">{label(m)}</p>
      {rows.filter((r) => r.month === m).map((r) => <p key={r.currency} className="num flex justify-between gap-2"><span>{r.currency}</span><span>+{fmt(r.entradas)} · −{fmt(r.saidas)} · saldo {fmt(Number(r.entradas) - Number(r.saidas))}</span></p>)}
    </div>)}</div>
  </details>;
}
