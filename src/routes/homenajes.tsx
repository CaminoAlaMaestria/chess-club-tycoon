import { createFileRoute } from "@tanstack/react-router";
import { GameLayout } from "@/components/game/Layout";
import { Interior } from "@/components/game/Interior";
import { useGame, useUserTeam } from "@/game/store";
import { TRIBUTE_COST } from "@/game/engine";

export const Route = createFileRoute("/homenajes")({
  head: () => ({
    meta: [
      { title: "Retiradas y homenajes — Interclubs Manager 26" },
      {
        name: "description",
        content:
          "Consulta los ajedrecistas retirados de tu club y organiza galas de homenaje que suben la moral de toda la plantilla.",
      },
      { property: "og:title", content: "Retiradas y homenajes — Interclubs Manager 26" },
      { property: "og:description", content: "Leyendas retiradas del club y galas de homenaje en la sala de juego." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <GameLayout>
      <Interior id="escuela" active="/homenajes" />
      <Tributes />
    </GameLayout>
  ),
});

function Tributes() {
  const { state, holdTribute } = useGame();
  const team = useUserTeam();
  if (!state || !team) return null;

  const retired = state.retired ?? [];
  const veterans = [...team.players].filter((p) => p.age >= 58).sort((a, b) => b.age - a.age);

  return (
    <div>
      <h1 className="text-4xl leading-none">Retiradas y homenajes</h1>
      <p className="mt-1 text-sm opacity-75">
        Cada gala cuesta {TRIBUTE_COST.toLocaleString("es-ES")} €, sube la moral de la plantilla y deja una placa en la
        vitrina.
      </p>

      <h2 className="mt-7 text-2xl">Leyendas retiradas</h2>
      {retired.length === 0 ? (
        <p className="mt-3 text-sm opacity-75">Todavía ningún jugador ha colgado las piezas.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {retired.map((r) => (
            <li key={r.id} className="parchment-card flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-display text-xl leading-none">{r.name}</p>
                <p className="mt-1 text-xs opacity-75">
                  Se retiró en {r.season} con {r.age} años · Elo {r.elo} · {r.games} partidas · {r.points} pts
                </p>
              </div>
              <button
                disabled={r.tribute || team.budget < TRIBUTE_COST}
                onClick={() => holdTribute(r.id)}
                className="wood-sign px-4 py-2 font-display text-base tracking-wide brass-text disabled:opacity-40"
              >
                {r.tribute ? "HOMENAJEADO" : "ORGANIZAR HOMENAJE"}
              </button>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-8 text-2xl">Cerca de la retirada</h2>
      {veterans.length === 0 ? (
        <p className="mt-3 text-sm opacity-75">Ningún jugador supera los 58 años.</p>
      ) : (
        <ul className="mt-3 space-y-2 text-sm">
          {veterans.map((p) => (
            <li key={p.id} className="flex items-center justify-between border-b border-current/20 pb-2">
              <span>
                {p.name} · {p.age} años
              </span>
              <span className="text-xs uppercase tracking-widest opacity-70">
                {p.age >= 60 ? "Puede retirarse este año" : "Últimas temporadas"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
