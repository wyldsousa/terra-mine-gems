import { useEffect, useState, type ReactNode } from "react";
import { useAppState } from "@/hooks/useAppState";

/** Covers the app (inline-styled so it renders before CSS) until state, theme and fonts are ready. */
export function LoadingGate({ children }: { children: ReactNode }) {
  const { hydrated } = useAppState();
  const [fonts, setFonts] = useState(false);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const done = () => setFonts(true);
    const t = setTimeout(done, 2500);
    document.fonts?.ready.then(done, done);
    return () => clearTimeout(t);
  }, []);
  const ready = hydrated && fonts;
  useEffect(() => { if (!ready) return undefined; const t = setTimeout(() => setGone(true), 250); return () => clearTimeout(t); }, [ready]);
  return <>
    {children}
    {!gone && <div role="status" aria-label="Carregando" style={{ position: "fixed", inset: 0, zIndex: 9999, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, background: "#0b0a09", color: "#f5e9d4", fontFamily: "system-ui, sans-serif", transition: "opacity .25s", opacity: ready ? 0 : 1 }}>
      <div style={{ fontSize: 44 }}>⛏️</div>
      <div style={{ width: 40, height: 40, borderRadius: "50%", border: "3px solid rgba(245,180,80,.25)", borderTopColor: "#f5b450", animation: "tm-spin 0.8s linear infinite" }} />
      <p style={{ fontSize: 14, opacity: .8, margin: 0 }}>Carregando calculadora…</p>
      <style>{"@keyframes tm-spin{to{transform:rotate(360deg)}}"}</style>
    </div>}
  </>;
}
