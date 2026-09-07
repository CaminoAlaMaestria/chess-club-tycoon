import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useGame, useUserTeam } from "@/game/store";
import { divisionName } from "@/game/engine";
import { NewGameScreen } from "./NewGameScreen";

const NAV = [
  { to: "/", label: "Oficina" },
  { to: "/club", label: "Sala de juego" },
  { to: "/pretemporada", label: "Pretemporada" },
  { to: "/plantilla", label: "Plantilla" },
  { to: "/entrenamiento", label: "Entrenamiento" },
  { to: "/campana", label: "Campaña" },
  { to: "/alineacion", label: "Alineación" },
  { to: "/mercado", label: "Mercado" },
  { to: "/cantera", label: "Cantera" },
  { to: "/liga", label: "Liga" },
  { to: "/liga-cantera", label: "Liga cantera" },
  { to: "/categorias", label: "Categorías" },
  { to: "/logros", label: "Logros" },
] as const;


export function GameLayout({ children }: { children: ReactNode }) {
  const { state, reset } = useGame();
  const team = useUserTeam();

  if (!state || !team) return <NewGameScreen />;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur">
        <div className="checker-strip h-1 w-full opacity-70" />
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
          <Link to="/" className="font-display text-2xl leading-none brass-text">
            INTERCLUBS MANAGER 26
          </Link>
          <nav className="flex flex-wrap gap-1 text-sm">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="rounded-md px-3 py-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                activeProps={{ className: "rounded-md px-3 py-1.5 bg-secondary text-primary font-semibold" }}
                activeOptions={{ exact: n.to === "/" }}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3 text-xs text-muted-foreground">
            <span className="hidden sm:inline">
              {team.name} · {divisionName(state.division)} · Temporada {state.season} ·{" "}
              {state.phase === "pretemporada" ? "Pretemporada" : `Jornada ${Math.min(state.round, 14)}/14`}
            </span>

            <button onClick={reset} className="rounded-md border border-border px-2 py-1 hover:bg-secondary">
              Nueva partida
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
