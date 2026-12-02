import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { MonthlyReports, groupByMonth, monthLabel } from "@/components/coins/MonthlyReports";
import { NumericInput, parseDecimal } from "@/components/common/NumericInput";
import { COIN_LABELS } from "@/components/chat/MonthlyEarnings";
import { CURRENCY_BY_GAME, coinBalances, monthlyEarnings, type CoinGame } from "@/lib/chatActions";

export const Route = createFileRoute("/moedas")({
  head: () => ({
    meta: [
      { title: "Minhas moedas — entradas e saídas" },
      { name: "description", content: "Saldos e histórico de Atlas Bucks, Fortune Coins e Terra Bucks." },
      { property: "og:title", content: "Minhas moedas — entradas e saídas" },
      { property: "og:description", content: "Saldos e histórico de Atlas Bucks, Fortune Coins e Terra Bucks." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CoinsPage,
});

const GAMES: { id: CoinGame; label: string }[] = [{ id: "atlas", label: "🌎 Atlas Earth (AB)" }, { id: "fortune", label: "🍀 Fortune World (FC)" }, { id: "terramine", label: "⛏️ Terra Mine (TB)" }];
const PAGE = 10;

function CoinsPage() {
  const { user } = useAuth();
  if (!user) return <div className="panel p-5 text-sm">Entre na sua conta para ver suas moedas. <Link to="/auth" className="text-primary">Entrar</Link></div>;
  return <Wallet userId={user.id} />;
}

function Wallet({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const [game, setGame] = useState<CoinGame>("atlas");
  const [amountText, setAmount] = useState("");
  const [source, setSource] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const all = useQuery({
    queryKey: ["coin-earnings", userId, "all-full"],
    queryFn: async () => {
      const { data, error } = await supabase.from("coin_earnings").select("game,currency,amount,source,earned_at,kind").eq("user_id", userId).limit(10000);
      if (error) throw error;
      return data;
    },
  });
  const hist = useInfiniteQuery({
    queryKey: ["coin-earnings", userId, "history"],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const { data, error } = await supabase.from("coin_earnings").select("id,game,currency,amount,source,earned_at,kind").eq("user_id", userId).order("earned_at", { ascending: false }).order("id").range(pageParam, pageParam + PAGE - 1);
      if (error) throw error;
      return data;
    },
    getNextPageParam: (last, pages) => (last.length === PAGE ? pages.length * PAGE : undefined),
  });
  const rows = all.data ?? [];
  const bal = coinBalances(rows);
  const month = monthlyEarnings(rows);
  const monthOut: Record<string, number> = { AB: 0, FC: 0, TB: 0 };
  const now = new Date();
  for (const r of rows) { const d = new Date(r.earned_at); if (r.kind === "saida" && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) monthOut[r.currency] = (monthOut[r.currency] ?? 0) + Number(r.amount); }

  const move = async (kind: "entrada" | "saida") => {
    const amount = parseDecimal(amountText);
    if (busy || !(amount > 0)) { setMsg("Informe uma quantidade maior que zero."); return; }
    const cur = CURRENCY_BY_GAME[game];
    if (kind === "saida" && amount > (bal[cur] ?? 0)) { setMsg("Saldo insuficiente."); return; }
    setBusy(true); setMsg("");
    const { error } = await supabase.from("coin_earnings").insert({ user_id: userId, game, currency: cur, amount, kind, source: source.trim().toLowerCase() || "manual", dedupe_key: crypto.randomUUID() });
    setBusy(false);
    if (error) { setMsg("Não foi possível salvar. Tente novamente."); return; }
    setAmount(""); setSource("");
    await qc.invalidateQueries({ queryKey: ["coin-earnings"] });
  };

  const [editing, setEditing] = useState<{ id: string; amount: string; source: string; kind: "entrada" | "saida" } | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ["coin-earnings"] });
  const saveEdit = async () => {
    if (!editing || busy) return;
    const amount = parseDecimal(editing.amount);
    if (!(amount > 0)) { toast.error("Informe uma quantidade maior que zero."); return; }
    setBusy(true);
    const { error } = await supabase.from("coin_earnings").update({ amount, kind: editing.kind, source: editing.source.trim().toLowerCase() || "manual" }).eq("id", editing.id).eq("user_id", userId);
    setBusy(false);
    if (error) { toast.error("Não foi possível salvar a edição."); return; }
    setEditing(null); toast.success("Movimentação atualizada"); await refresh();
  };
  const confirmDelete = async () => {
    if (!deleting || busy) return;
    setBusy(true);
    const { error } = await supabase.from("coin_earnings").delete().eq("id", deleting).eq("user_id", userId);
    setBusy(false);
    if (error) { toast.error("Não foi possível excluir."); return; }
    setDeleting(null); toast.success("Movimentação excluída"); await refresh();
  };
  const list = hist.data?.pages.flat() ?? [];
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">🏦 Minhas moedas</h1>
      <section className="grid gap-3 sm:grid-cols-3">
        {COIN_LABELS.map(([c, l]) => (
          <div key={c} className="panel p-4">
            <p className="text-xs text-muted-foreground">{l}</p>
            <p className="num text-lg font-semibold">{bal[c]} {c}</p>
            <p className="text-xs text-muted-foreground">Mês: +{month.totals[c]} / −{monthOut[c]}</p>
          </div>
        ))}
      </section>
      <section className="panel space-y-3 p-5">
        <h2 className="font-semibold">Nova movimentação</h2>
        <select className="w-full rounded-md border border-border bg-background p-2 text-sm" value={game} onChange={(e) => setGame(e.target.value as CoinGame)} aria-label="Jogo">
          {GAMES.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
        </select>
        <NumericInput value={amountText} onChange={(e) => setAmount(e.target.value)} placeholder="Quantidade" aria-label="Quantidade" />
        <Input value={source} maxLength={60} onChange={(e) => setSource(e.target.value)} placeholder="Origem / motivo (opcional)" aria-label="Origem" />
        <div className="grid grid-cols-2 gap-2">
          <Button disabled={busy} onClick={() => move("entrada")}>+ Adicionar</Button>
          <Button disabled={busy} variant="outline" onClick={() => move("saida")}>− Remover</Button>
        </div>
        {msg && <p className="text-xs text-destructive">{msg}</p>}
      </section>
      <MonthlyReports rows={rows} />
      <section className="panel space-y-3 p-5">
        <h2 className="font-semibold">Histórico de movimentações</h2>
        {!list.length && <p className="text-sm text-muted-foreground">Nenhuma movimentação ainda.</p>}
        {groupByMonth(list).map(([mk, items]) => (
          <div key={mk} className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{monthLabel(mk)}</p>
            <ul className="divide-y divide-border rounded-lg border border-border">
              {items.map((r) => (
                <li key={r.id} className="flex items-center gap-3 px-3 py-2 text-sm">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${r.kind === "saida" ? "bg-destructive/15 text-destructive" : "bg-primary/15 text-primary"}`}>{r.kind === "saida" ? "↓" : "↑"}</span>
                  <div className="min-w-0 flex-1"><p className="truncate font-medium capitalize">{r.source}</p><p className="text-xs text-muted-foreground">{r.kind === "saida" ? "Saída" : "Entrada"} · {new Date(r.earned_at).toLocaleDateString("pt-BR")} {new Date(r.earned_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</p></div>
                  <span className={`num whitespace-nowrap font-semibold ${r.kind === "saida" ? "text-destructive" : "text-primary"}`}>{r.kind === "saida" ? "−" : "+"}{Number(r.amount).toLocaleString("pt-BR")} {r.currency}</span>
                  <Button size="icon" variant="ghost" aria-label="Editar movimentação" onClick={() => setEditing({ id: r.id, amount: String(Number(r.amount)).replace(".", ","), source: r.source, kind: r.kind as "entrada" | "saida" })}><Pencil className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" aria-label="Excluir movimentação" onClick={() => setDeleting(r.id)}><Trash2 className="h-4 w-4" /></Button>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {hist.hasNextPage && <Button variant="outline" size="sm" className="w-full" disabled={hist.isFetchingNextPage} onClick={() => hist.fetchNextPage()}>Ver mais</Button>}
      </section>
      <Dialog open={!!editing} onOpenChange={(o) => { if (!o) setEditing(null); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Editar movimentação</DialogTitle></DialogHeader>
          {editing && <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Button variant={editing.kind === "entrada" ? "default" : "outline"} onClick={() => setEditing({ ...editing, kind: "entrada" })}>Entrada</Button>
              <Button variant={editing.kind === "saida" ? "default" : "outline"} onClick={() => setEditing({ ...editing, kind: "saida" })}>Saída</Button>
            </div>
            <NumericInput aria-label="Quantidade" value={editing.amount} onChange={(e) => setEditing({ ...editing, amount: e.target.value })} />
            <Input aria-label="Origem" maxLength={60} value={editing.source} onChange={(e) => setEditing({ ...editing, source: e.target.value })} />
            <Button className="w-full" disabled={busy} onClick={saveEdit}>Salvar alterações</Button>
          </div>}
        </DialogContent>
      </Dialog>
      <Dialog open={!!deleting} onOpenChange={(o) => { if (!o) setDeleting(null); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Excluir movimentação?</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Esta ação não pode ser desfeita.</p>
          <div className="grid grid-cols-2 gap-2"><Button variant="outline" onClick={() => setDeleting(null)}>Cancelar</Button><Button variant="destructive" disabled={busy} onClick={confirmDelete}>Excluir</Button></div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
