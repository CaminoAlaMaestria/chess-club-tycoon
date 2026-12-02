import { RivalPlayerReport } from "@/components/game/RivalReport";
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { GameLayout } from "@/components/game/Layout";
import { Interior } from "@/components/game/Interior";
import { useGame } from "@/game/store";
import { standings, START_TIER, TIERS, tierOf, worldStandings } from "@/game/engine";
import { canScoutWorld } from "@/game/staff";
import type { Team } from "@/game/types";

export const Route = createFileRoute("/ligas")({
  head: () => ({
    meta: [
      { title: "Todas las ligas — Interclubs Manager 26" },
      {
        name: "description",
        content:
          "Consulta la clasificación de todas las categorías del juego, de Segunda Provincial a Primera División, y las plantillas de cada club.",
      },
      { property: "og:title", content: "Todas las ligas del juego" },
      {
        property: "og:description",
        content: "Clasificaciones y plantillas de cada categoría, jornada a jornada.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <GameLayout>
      <Interior id="pabellon" active="/ligas" />
      <AllLeagues />
    </GameLayout>
  ),
});

function SquadPeek({ team }: { team: Team }) {
  const { state } = useGame();
  if (!state) return null;
  return (
    <ul className="mt-1 space-y-0.5 pl-3 text-xs">
      {[...team.players]
        .sort((a, b) => b.elo - a.elo)
        .map((p) => (
          <li key={p.id}>
            <RivalPlayerReport state={state} player={p} />
          </li>
        ))}
    </ul>
  );
}

function AllLeagues() {
  const { state } = useGame();
  const [open, setOpen] = useState<string | null>(null);
  if (!state) return null;
  const scout = canScoutWorld(state);

  // Todas las categorías de todas las escaleras, agrupadas por escalera. La del
  // primer equipo sale del estado y el resto del mundo simulado. La cantera y
  // los filiales van aparte, con su propio enlace.
  const mine = { tier: (state.tier ?? START_TIER) as string, division: state.division };
  const world = state.world ?? [];
  const seen = new Set<string>();

  // Todas las categorías de todas las escaleras, de la mejor a la peor. Las que
  // se juegan de verdad (tu categoría y el resto del mundo simulado) salen del
  // estado; las que aún no tienen liga creada se listan igualmente, vacías, para
  // que la escalera no tenga agujeros.
  const leagues = TIERS.map((tier) => {
    const divisions = tier.divisions
      .map((div, division) => {
        const w = world.find(
          (l) => l.division === division && (l.tier ?? "valenciana") === tier.id,
        );
        const own = division === mine.division && tier.id === mine.tier;
        if (own) {
          seen.add(`${tier.id}-${division}`);
          return {
            division,
            name: div.name,
            teams: state.teams,
            rows: standings(state),
            own: true,
          };
        }
        if (w) {
          seen.add(`${tier.id}-${division}`);
          return {
            division,
            name: div.name,
            teams: w.teams,
            rows: worldStandings(w),
            own: Boolean(w.own),
          };
        }
        return {
          division,
          name: div.name,
          teams: [] as Team[],
          rows: [] as ReturnType<typeof standings>,
          own: false,
        };
      })
      .reverse(); // dentro de una escalera, la mejor categoría primero
    return { tier, divisions };
  });

  const totalLigas = TIERS.reduce((n, t) => n + t.divisions.length, 0);
  const jugadas = seen.size;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-4xl leading-none">Todas las ligas</h1>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/liga"
            className="wood-sign px-3 py-1.5 font-display text-base tracking-wide brass-text"
          >
            MI LIGA
          </Link>
          <Link
            to="/liga-cantera"
            className="wood-sign px-3 py-1.5 font-display text-base tracking-wide brass-text"
          >
            LIGA CANTERA
          </Link>
          {state.filiales.length > 0 && (
            <Link
              to="/liga-filiales"
              className="wood-sign px-3 py-1.5 font-display text-base tracking-wide brass-text"
            >
              LIGAS FILIALES
            </Link>
          )}
        </div>
      </div>
      <p className="mt-1 text-sm">
        {jugadas < totalLigas
          ? `De la escalera baja a la alta: ${jugadas} de ${totalLigas} categorías tienen liga creada; el resto se estrena al ascender. `
          : "Toda la escalera está en juego. "}
        {scout
          ? "Tu secretario técnico te pasa las plantillas de todos los clubes: pulsa un equipo para verlas."
          : "Ficha a un secretario técnico en el departamento técnico para ver las plantillas de estos clubes."}
      </p>

      <div className="mt-6 space-y-10">
        {leagues.map((group) => (
          <div key={group.tier.id} className="space-y-6">
            <h2 className="border-b border-border pb-1 font-display text-2xl leading-none brass-text">
              {group.tier.name} · {group.tier.scope}
            </h2>
            {group.divisions.map((l) => (
              <section key={`${group.tier.id}-${l.division}`}>
                <h3 className="text-xl">
                  {l.name} {l.own ? "· tu categoría" : ""}
                </h3>
                {l.rows.length === 0 ? (
                  <p className="mt-1 text-sm italic text-muted-foreground">
                    Sin liga creada todavía: se estrena cuando subas a esta categoría.
                  </p>
                ) : (
                  <table className="mt-2 w-full text-sm">
                    <thead className="text-left text-[10px] uppercase tracking-widest">
                      <tr className="border-b border-current/30">
                        <th className="py-1 pr-2">#</th>
                        <th className="py-1 pr-2">Club</th>
                        <th className="py-1 pr-2">PJ</th>
                        <th className="py-1 pr-2">Tab.</th>
                        <th className="py-1">Pts</th>
                      </tr>
                    </thead>
                    <tbody>
                      {l.rows.map((r, i) => (
                        <tr
                          key={r.team.id}
                          className="border-b border-current/15 last:border-0 align-top"
                        >
                          <td className="py-1 pr-2 tabular-nums">{i + 1}</td>
                          <td className="py-1 pr-2">
                            <button
                              type="button"
                              disabled={!scout}
                              onClick={() => setOpen(open === r.team.id ? null : r.team.id)}
                              className={`text-left ${r.team.isUser ? "font-semibold text-primary" : ""} ${scout ? "underline-offset-2 hover:underline" : "cursor-default"}`}
                            >
                              {r.team.name}
                              {r.team.isBot && (
                                <span title="Club de relleno" className="ml-1 text-xs opacity-60">
                                  🤖
                                </span>
                              )}
                            </button>
                            {scout && open === r.team.id ? <SquadPeek team={r.team} /> : null}
                          </td>
                          <td className="py-1 pr-2 tabular-nums">{r.played}</td>
                          <td className="py-1 pr-2 tabular-nums">
                            {r.gf}-{r.ga}
                          </td>
                          <td className="py-1 font-display text-lg">{r.pts}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
