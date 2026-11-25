import { createFileRoute, Link } from "@tanstack/react-router";
import { GameLayout } from "@/components/game/Layout";
import { Interior } from "@/components/game/Interior";
import { useGame, useUserTeam } from "@/game/store";
import { formatShort, preseasonDate, roundDate } from "@/game/calendar";
import { play } from "@/game/sound";
import { useState } from "react";
import { MatchLive } from "@/components/game/MatchLive";

export const Route = createFileRoute("/temporada")({
  head: () => ({
    meta: [
      { title: "Temporada y calendario — Interclubs Manager 26" },
      {
        name: "description",
        content:
          "Calendario de la temporada: amistosos de pretemporada y jornadas de la liga interclubs con sus fechas y alineaciones.",
      },
      { property: "og:title", content: "Temporada — Interclubs Manager 26" },
      { property: "og:description", content: "Consulta el calendario de torneos y prepara cada alineación." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <GameLayout>
      <Interior id="sede" active="/temporada" />
      <Season />
    </GameLayout>
  ),
});

function Season() {
  const { state, next, beginLeague, newSeason } = useGame();
  const team = useUserTeam();
  const [live, setLive] = useState(false);
  if (!state || !team) return null;

  const preseason = state.phase === "pretemporada";
  const totalRounds = Math.max(1, ...state.fixtures.map(f => f.round));
  const seasonOver = state.round > totalRounds;
  const rounds = Array.from({ length: totalRounds }, (_, i) => i + 1);

  return (
    <div>
      {live && (
        <MatchLive state={state} onClose={() => setLive(false)} onFinish={(d, sc) => { next(d, sc); setLive(false); }} />
      )}
      <h1 className="text-4xl leading-none">Temporada {state.season}</h1>
      <p className="mt-1 text-sm opacity-75">
        Calendario de torneos. Los alineados suman fatiga, moral y mejoras; los suplentes pierden moral cada semana.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Link to="/pretemporada" className="wood-sign px-4 py-3 text-center font-display text-xl brass-text">
          PRETEMPORADA
        </Link>
        <Link to="/alineacion" className="wood-sign px-4 py-3 text-center font-display text-xl brass-text">
          ALINEACIÓN
        </Link>
        {preseason ? (
          <button
            onClick={() => { play("bell"); beginLeague(); }}
            className="wood-sign px-4 py-3 font-display text-xl brass-text"
          >
            EMPEZAR LA LIGA
          </button>
        ) : seasonOver ? (
          <button
            onClick={() => { play("bell"); newSeason(); }}
            className="wood-sign px-4 py-3 font-display text-xl brass-text"
          >
            TEMPORADA {state.season + 1}
          </button>
        ) : (
          <button
            onClick={() => { play("clock"); setLive(true); }}
            className="wood-sign px-4 py-3 font-display text-xl brass-text"
          >
            JUGAR JORNADA
          </button>
        )}
      </div>

      <h2 className="mt-8 text-2xl">Calendario</h2>
      <ul className="mt-3 space-y-2 text-sm">
        <li className="flex items-center gap-3 border-b border-current/20 pb-2">
          <span className="w-20 shrink-0 font-semibold">{formatShort(preseasonDate(state.season, 1))}</span>
          <span className="flex-1">Amistosos de pretemporada y fiestas del pueblo</span>
          <span className="text-xs uppercase tracking-widest opacity-70">{preseason ? "En curso" : "Jugado"}</span>
        </li>
        {rounds.map((r) => {
          const fx = state.fixtures.find((f) => f.round === r && (f.homeId === team.id || f.awayId === team.id));
          const rivalId = fx ? (fx.homeId === team.id ? fx.awayId : fx.homeId) : null;
          const rival = state.teams.find((t) => t.id === rivalId);
          const res = state.results.find((x) => x.round === r && (x.homeId === team.id || x.awayId === team.id));
          const home = fx?.homeId === team.id;
          return (
            <li key={r} className="flex items-center gap-3 border-b border-current/20 pb-2">
              <span className="w-20 shrink-0 font-semibold">{formatShort(roundDate(state.season, r))}</span>
              <span className="flex-1">
                J{r} · {home ? "Local" : "Visitante"} vs {rival?.name ?? "—"}
              </span>
              <span className="text-xs font-bold tabular-nums">
                {res
                  ? `${res.homeScore} - ${res.awayScore}`
                  : !preseason && r === state.round
                    ? "Próximo"
                    : "—"}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
