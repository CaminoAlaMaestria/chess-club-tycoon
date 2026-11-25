import { createFileRoute } from "@tanstack/react-router";
import { GameLayout } from "@/components/game/Layout";
import { Interior } from "@/components/game/Interior";
import { useGame } from "@/game/store";
import { YOUTH_BOARDS, legacyYouthLeague, standings, youthDivisionName, YOUTH_DIVISIONS } from "@/game/engine";

export const Route = createFileRoute("/liga-cantera")({
  head: () => ({
    meta: [
      { title: "Liga de canteras 2026 — Interclubs Manager 26" },
      {
        name: "description",
        content:
          "Clasificación y resultados de la liga juvenil de canteras: tres tableros por eliminatoria entre academias de clubes de ajedrez.",
      },
      { property: "og:title", content: "Liga de canteras 2026" },
      { property: "og:description", content: "Sigue el rendimiento de tus jóvenes promesas jornada a jornada." },
    ],
  }),
  component: () => (
    <GameLayout>
      <Interior id="escuela" active="/liga-cantera" />
      <YouthLeague />
    </GameLayout>
  ),
});

function YouthLeague() {
  const { state } = useGame();
  if (!state) return null;
  const table = standings(state, "youth");
  const lastRound = state.round - 1;
  const results = state.youthResults.filter((r) => r.round === lastRound);
  const palmares = [...(state.youthPalmares ?? [])].sort((a, b) => b.season - a.season);

  const shortOf = (id: string) => {
    if (id === "y0") return state.teams.find((t) => t.id === "y0")?.short ?? "TÚ";
    const pool = [...state.teams, ...(state.youthRivals ?? [])];
    return pool.find((t) => t.id === id)?.short ?? id.toUpperCase();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="panel overflow-x-auto lg:col-span-2">
        <h1 className="px-4 pt-4 text-3xl leading-none">Liga de canteras</h1>
        <p className="px-4 pt-1 text-sm text-muted-foreground">
          Competición paralela e independiente del primer equipo ·{" "}
          <strong>{legacyYouthLeague(state) ? "Liga de cantera anterior" : youthDivisionName(state.youthDivision ?? YOUTH_DIVISIONS.length - 1)}</strong> · {legacyYouthLeague(state) ? 3 : YOUTH_BOARDS} tableros
          por enfrentamiento, alineaciones automáticas por fuerza. La cantera sube y baja por lo que hace en su propia
          liga: no depende de la categoría del equipo senior.
        </p>
        {legacyYouthLeague(state) && <p className="px-4 pt-2 text-sm">Esta temporada conserva la liga y los resultados anteriores. La nueva liga independiente comenzará en la siguiente temporada.</p>}
        <table className="mt-3 w-full text-sm">
          <thead className="text-left text-[10px] uppercase tracking-widest text-muted-foreground">
            <tr className="border-b border-border">
              <th className="px-4 py-2">#</th>
              <th className="px-4 py-2">Academia</th>
              <th className="px-2 py-2">PJ</th>
              <th className="px-2 py-2">G</th>
              <th className="px-2 py-2">E</th>
              <th className="px-2 py-2">P</th>
              <th className="px-2 py-2">Tab.</th>
              <th className="px-4 py-2">Pts</th>
            </tr>
          </thead>
          <tbody>
            {table.map((r, i) => (
              <tr
                key={r.team.id}
                className={`border-b border-border/60 last:border-0 ${r.team.isUser ? "bg-secondary/60 text-primary" : ""}`}
              >
                <td className="px-4 py-2 tabular-nums">{i + 1}</td>
                <td className="px-4 py-2">{r.team.name}</td>
                <td className="px-2 py-2 tabular-nums">{r.played}</td>
                <td className="px-2 py-2 tabular-nums">{r.won}</td>
                <td className="px-2 py-2 tabular-nums">{r.drawn}</td>
                <td className="px-2 py-2 tabular-nums">{r.lost}</td>
                <td className="px-2 py-2 tabular-nums">
                  {r.gf}-{r.ga}
                </td>
                <td className="px-4 py-2 font-display text-lg">{r.pts}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <aside className="panel p-4">
        <h2 className="text-2xl">Jornada {lastRound > 0 ? lastRound : "—"}</h2>
        {results.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">La cantera aún no ha competido.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {results.map((r, i) => (
              <li key={i} className="rounded-md border border-border bg-background/40 p-2">
                <div>
                  {shortOf(r.homeId)} {r.homeScore} - {r.awayScore} {shortOf(r.awayId)}
                </div>
                <ul className="mt-1 space-y-0.5 text-[11px] text-muted-foreground">
                  {(r.boards ?? []).map((b) => (
                    <li key={b.board}>
                      T{b.board}: {b.homePlayer} {b.score} - {1 - b.score} {b.awayPlayer}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </aside>

      {palmares.length > 0 && (
        <section className="parchment-card mt-4 p-4 lg:col-span-2">
          <h2 className="text-2xl">Palmarés de la cantera</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {palmares.map((h, i) => (
              <li key={i} className="flex flex-wrap items-baseline gap-2 border-b border-border/60 py-1 last:border-0">
                <strong className="font-display text-lg tabular-nums">{h.season}</strong>
                <span>{youthDivisionName(h.division)}</span>
                <span className="text-muted-foreground">
                  {h.position}º
                  {h.movement ? ` · ${h.movement}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
