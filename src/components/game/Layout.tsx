import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useGame, useUserTeam } from "@/game/store";
import { stateDivisionName } from "@/game/engine";
import { currentDate, formatLong } from "@/game/calendar";
import { NewGameScreen } from "./NewGameScreen";
import icTemporada from "@/assets/icons/temporada.png";
import icPlantilla from "@/assets/icons/plantilla.png";
import icEntreno from "@/assets/icons/entrenamiento.png";
import icMercado from "@/assets/icons/mercado.png";
import icTecnico from "@/assets/icons/tecnico.png";
import icLiga from "@/assets/icons/liga.png";
import icCampana from "@/assets/icons/campana.png";
import { SoundToggle } from "./SoundToggle";
import { play } from "@/game/sound";

const SECTIONS = [
  { to: "/temporada", label: "Temporada", icon: icTemporada },
  { to: "/plantilla", label: "Plantilla", icon: icPlantilla },
  { to: "/entrenamiento", label: "Entrenamiento", icon: icEntreno },
  { to: "/mercado", label: "Mercado", icon: icMercado },
  { to: "/tecnico", label: "Dpto. técnico", icon: icTecnico },
  { to: "/liga", label: "Liga", icon: icLiga },
] as const;

export function GameLayout({ children }: { children: ReactNode }) {
  const { state, reset } = useGame();
  const team = useUserTeam();

  if (!state || !team) return <NewGameScreen />;

  const date = formatLong(currentDate(state));
  const totalRounds = Math.max(1, Math.max(...state.fixtures.map((f) => f.round)));

  return (
    <div className="relative z-[1] min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-5">

        <header className="flex flex-wrap items-center gap-3">
          <Link to="/" className="wood-sign px-5 py-2.5 font-display text-2xl leading-none brass-text">
            INTERCLUBS MANAGER 26
          </Link>
          <span className="rounded-md bg-[oklch(0.2_0.03_250_/_0.55)] px-3 py-1.5 text-xs text-foreground/90">
            {team.name} · {stateDivisionName(state)} · Temporada {state.season} ·{" "}
            {state.phase === "pretemporada" ? "Pretemporada" : `Jornada ${Math.min(state.round, totalRounds)}/${totalRounds}`}
          </span>
          <SoundToggle className="ml-auto text-xl" />
          <Link to="/pueblo" onClick={() => play("door")} className="wood-sign px-3 py-1.5 text-xs font-semibold hover:-translate-y-0.5">
            Vista mapa
          </Link>
          <Link
            to="/minijuegos"
            onClick={() => play("page")}
            className="wood-sign flex items-center gap-2 px-3 py-1.5 text-xs font-semibold hover:-translate-y-0.5"
            title="Minijuegos del club: Alfil, Dama, medio juego, táctica…"
          >
            <img src={icCampana} alt="" width={512} height={512} className="h-5 w-5 object-contain" />
            Minijuegos
          </Link>
          <button type="button" className="wood-sign px-3 py-1.5 text-xs font-semibold hover:-translate-y-0.5" onClick={() => {
            const data = localStorage.getItem("interclubs-manager-26");
            if (!data) return;
            const url = URL.createObjectURL(new Blob([data], { type: "application/json" }));
            const link = document.createElement("a"); link.href = url; link.download = "partida-interclubs.json"; link.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
          }} title="Descargar una copia de la partida guardada">Copia de partida</button>
          <button onClick={reset} className="wood-sign px-3 py-1.5 text-xs font-semibold hover:-translate-y-0.5">
            Nueva partida
          </button>

        </header>

        <nav className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {SECTIONS.map((s) => (
            <Link
              key={s.to}
              to={s.to}
              onClick={() => play("page")}
              className="main-menu-item flex flex-col items-center gap-1.5 px-2 py-3 transition-transform hover:-translate-y-1"
              activeProps={{
                className:
                  "main-menu-item main-menu-item-active flex flex-col items-center gap-1.5 px-2 py-3 transition-transform hover:-translate-y-1",
              }}
            >
              <img src={s.icon} alt="" loading="lazy" width={512} height={512} className="h-14 w-14 object-contain" />
              <span className="font-display text-base leading-none text-[oklch(0.99_0_0)] drop-shadow-[0_2px_6px_oklch(0_0_0_/_0.8)]">
                {s.label}
              </span>

            </Link>
          ))}
        </nav>

        <main className="newspaper newspaper-page newspaper-clear mt-6 p-5 sm:p-8">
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
