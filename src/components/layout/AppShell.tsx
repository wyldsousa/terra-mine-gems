import { AdSlot, AD_SLOTS } from "@/components/ads/AdSlot";
import { ChatAI } from "@/components/chat/ChatAI";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { BarChart3, Calculator, Gauge, Pickaxe, Settings, Trophy, User, MessageCircle } from "lucide-react";
import { GAME_INFO, type GameMode } from "@/data/landGames";
import { useGameMode } from "@/hooks/useGameMode";
import type { ReactNode } from "react";
import { useAppState } from "@/hooks/useAppState";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { LandRentIcon } from "@/components/land/LandRentIcon";

const ICONS = { dashboard: Gauge, mines: Pickaxe, calculator: Calculator, stats: BarChart3, settings: Settings, profile: User, ranking: Trophy };

export const NAV = [
  { to: "/", key: "dashboard" as const },
  { to: "/minas", key: "mines" as const },
  { to: "/calculadora", key: "calculator" as const },
  { to: "/estatisticas", key: "stats" as const },
  { to: "/configuracoes", key: "settings" as const },
  { to: "/ranking", key: "ranking" as const },
  { to: "/perfil", key: "profile" as const },
] as const;
const label = (t: { nav: Record<string, string> }, k: string, pt: boolean, mode: GameMode) =>
  k === "profile" ? (pt ? "Perfil" : "Profile") : k === "ranking" ? "Ranking" : k === "mines" && mode !== "terramine" ? (mode === "atlas" ? "Terrenos" : "Parcelas") : t.nav[k];

export function AppShell({ children }: { children: ReactNode }) {
  const { t, state } = useAppState();
  const { mode, setMode } = useGameMode();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const selectGame = (g: GameMode) => {
    setMode(g);
    if (pathname === "/land-rents") navigate({ to: "/" });
  };

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl text-lg", mode === "land-rents" ? "bg-secondary" : "ember-bg")}>{mode === "land-rents" ? <LandRentIcon /> : GAME_INFO[mode].emoji}</span>
            <span className="hidden flex-col leading-tight sm:flex">
              <span className="font-display text-sm font-semibold">{mode === "terramine" ? t.appName : mode === "land-rents" ? "Land Rent" : `${GAME_INFO[mode].name} Calculator`}</span>
            </span>
          </Link>

          <div className="flex rounded-xl border border-border p-0.5" role="group" aria-label="Jogo">
            {(["terramine", "fortune", "atlas", "land-rents"] as GameMode[]).map((g) => (
              <Button
                key={g}
                size="sm"
                variant="ghost"
                onClick={() => selectGame(g)}
                aria-pressed={mode === g}
                aria-label={GAME_INFO[g].name}
                title={GAME_INFO[g].name}
                className={cn("h-auto rounded-lg px-2 py-1 text-xs font-semibold transition-colors", mode === g ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
              >
                {g === "land-rents" ? <LandRentIcon /> : GAME_INFO[g].emoji}<span className="ml-1 hidden lg:inline">{GAME_INFO[g].name}</span>
              </Button>
            ))}
          </div>

          <nav className="ml-auto hidden items-center gap-1 md:flex md:flex-wrap">
            {NAV.filter((item) => item.key !== "profile").map((item) => {
              const Icon = ICONS[item.key];
              const active = pathname === item.to || (mode === "land-rents" && pathname === "/land-rents" && item.key === "dashboard");
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                    active ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label(t as never, item.key, state.language === "pt", mode)}
                </Link>
              );
            })}
          </nav>

          <ChatAI />
          <Link to="/perfil" aria-label="Perfil" title="Perfil"
            className={cn("ml-auto flex h-9 w-9 items-center justify-center rounded-full border border-border transition-colors md:ml-2", pathname === "/perfil" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
          >
            <User className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <AdSlot slot={AD_SLOTS.top} className="pt-3" />
      <main className="mx-auto w-full max-w-6xl px-4 py-5">{children}</main>
      <AdSlot slot={AD_SLOTS.bottom} className="pb-4" />
      <footer className="mx-auto w-full max-w-6xl border-t border-border px-4 pb-24 pt-5 text-xs leading-relaxed text-muted-foreground md:pb-8">
        <p><strong className="text-foreground">TerraMine Calculator</strong> é uma calculadora gratuita de rendimentos para TerraMine, Atlas Earth, Fortune World e Land Rent. Cadastre suas minas, terrenos ou parcelas e veja projeções diárias, semanais, mensais e anuais com boosts, emblemas, eventos e taxas de saque. Os valores são estimativas; projeto independente, sem vínculo com os jogos.</p>
        <nav className="mt-3 flex flex-wrap gap-x-4 gap-y-1" aria-label="Informações">
          <Link to="/guia" className="hover:text-foreground">Guia e FAQ</Link>
          <Link to="/sobre" className="hover:text-foreground">Sobre</Link>
          <Link to="/privacidade" className="hover:text-foreground">Privacidade</Link>
        </nav>
      </footer>

      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-background/95 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-lg items-stretch">
          {NAV.filter((item) => item.key !== "profile").map((item) => {
            const Icon = ICONS[item.key];
            const active = pathname === item.to || (mode === "land-rents" && pathname === "/land-rents" && item.key === "dashboard");
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex flex-1 flex-col items-center gap-1 px-1 py-2.5 text-[10px] transition-colors",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                <Icon className="h-5 w-5" />
                <span className="truncate">{label(t as never, item.key, state.language === "pt", mode)}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
