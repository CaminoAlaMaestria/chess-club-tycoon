import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useGame, useUserTeam } from "@/game/store";
import { divisionName } from "@/game/engine";
import { currentDate, formatLong } from "@/game/calendar";
import { NewGameScreen } from "./NewGameScreen";
import icTemporada from "@/assets/icons/temporada.png";
import icPlantilla from "@/assets/icons/plantilla.png";
import icEntreno from "@/assets/icons/entrenamiento.png";
import icMercado from "@/assets/icons/mercado.png";
import icCantera from "@/assets/icons/cantera.png";
import icClub from "@/assets/icons/club.png";
import icLiga from "@/assets/icons/liga.png";
import icLogros from "@/assets/icons/logros.png";
import icCampana from "@/assets/icons/campana.png";
import icCategorias from "@/assets/icons/categorias.png";

const SECTIONS = [
  { to: "/temporada", label: "Temporada", icon: icTemporada },
  { to: "/plantilla", label: "Plantilla", icon: icPlantilla },
  { to: "/entrenamiento", label: "Entrenamiento", icon: icEntreno },
  { to: "/campana", label: "Campaña", icon: icCampana },
  { to: "/mercado", label: "Mercado", icon: icMercado },
  { to: "/cantera", label: "Cantera", icon: icCantera },
  { to: "/club", label: "Club", icon: icClub },
  { to: "/liga", label: "Liga", icon: icLiga },
  { to: "/categorias", label: "Categorías", icon: icCategorias },
  { to: "/logros", label: "Logros", icon: icLogros },
] as const;

export function GameLayout({ children }: { children: ReactNode }) {
  const { state, reset } = useGame();
  const team = useUserTeam();

  if (!state || !team) return <NewGameScreen />;

  const date = formatLong(currentDate(state));

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-5">
        <header className="flex flex-wrap items-center gap-3">
          <Link to="/" className="wood-sign px-5 py-2.5 font-display text-2xl leading-none brass-text">
            INTERCLUBS MANAGER 26
          </Link>
          <span className="rounded-md bg-[oklch(0.2_0.03_250_/_0.55)] px-3 py-1.5 text-xs text-foreground/90">
            {team.name} · {divisionName(state.division)} · Temporada {state.season} ·{" "}
            {state.phase === "pretemporada" ? "Pretemporada" : `Jornada ${Math.min(state.round, 14)}/14`}
          </span>
          <button onClick={reset} className="wood-sign ml-auto px-3 py-1.5 text-xs font-semibold hover:-translate-y-0.5">
            Nueva partida
          </button>
        </header>

        <nav className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5 lg:grid-cols-10">
          {SECTIONS.map((s) => (
            <Link
              key={s.to}
              to={s.to}
              className="wood-sign flex flex-col items-center gap-1.5 px-2 py-3 transition-transform hover:-translate-y-1"
              activeProps={{
                className:
                  "wood-sign wood-button-active flex flex-col items-center gap-1.5 px-2 py-3 transition-transform hover:-translate-y-1",
              }}
            >
              <img src={s.icon} alt="" loading="lazy" width={512} height={512} className="h-14 w-14 object-contain" />
              <span className="font-display text-base leading-none text-primary drop-shadow-[0_2px_0_oklch(0.18_0.04_45)]">
                {s.label}
              </span>

            </Link>
          ))}
        </nav>

        <main className="newspaper newspaper-page mt-6 p-5 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-4 border-double border-current/50 pb-2">
            <h2 className="font-display text-3xl leading-none">EL HERALDO DEL TABLERO</h2>
            <span className="text-xs font-semibold uppercase tracking-widest">{date}</span>
          </div>
          <div className="mt-5">{children}</div>
        </main>
      </div>
    </div>
  );
}
