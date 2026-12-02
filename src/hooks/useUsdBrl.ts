import { useEffect, useState } from "react";

const KEY = "usd-brl-auto-v1";
interface Stored { rate: number; at: number }

/** Fetches USD→BRL automatically; keeps the last valid rate when offline. */
export function useUsdBrl() {
  const [data, setData] = useState<Stored | null>(null);
  const [stale, setStale] = useState(false);
  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setData(JSON.parse(raw)); } catch { /* ignore */ }
    const get = (url: string) => fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(new Error("http")))) as Promise<{ rates?: { BRL?: number } }>;
    get("https://api.frankfurter.dev/v1/latest?base=USD&symbols=BRL")
      .catch(() => get("https://open.er-api.com/v6/latest/USD"))
      .then((j) => {
        const rate = j.rates?.BRL;
        if (!rate || !Number.isFinite(rate)) throw new Error("bad");
        const next = { rate, at: Date.now() };
        localStorage.setItem(KEY, JSON.stringify(next));
        setData(next); setStale(false);
      })
      .catch(() => setStale(true));
  }, []);
  return { rate: data?.rate ?? null, updatedAt: data?.at ?? null, stale };
}

export const fmtBrl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2, maximumFractionDigits: v !== 0 && Math.abs(v) < 0.01 ? 6 : 2 });
