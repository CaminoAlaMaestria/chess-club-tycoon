import { createFileRoute, Link } from "@tanstack/react-router";
import { GameLayout } from "@/components/game/Layout";
import { Interior } from "@/components/game/Interior";
import { useGame } from "@/game/store";
import { divisionName, standings } from "@/game/engine";
import { filialMinRankLabel } from "@/game/staff";
import { filialDivisionLabel } from "@/game/engine";

export const Route = createFileRoute("/liga")({
  head: () => ({
    meta: [
      { title: "Liga Interclubs 2026 — Clasificación y resultados" },
      {
        name: "description",
        content: "Clasificación, calendario y resultados por tablero de la liga de clubes de ajedrez Interclubs 2026.",
      },
      { property: "og:title", content: "Liga Interclubs 2026" },
      { property: "og:description", content: "Clasificación y resultados jornada a jornada." },
    ],
  }),
  component: () => (
    <GameLayout>
      <Interior id="pabellon" active="/liga" />
      <League />
    </GameLayout>
  ),
});

function League() {
  const { state } = useGame();
  if (!state) return null;
  const table = standings(state);
  const userShort = state.teams.find((t) => t.isUser)?.short ?? "";
  const lastRound = state.round - 1;
  const results = state.results.filter((r) => r.round === lastRound);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="panel overflow-x-auto lg:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4">
          <h1 className="text-3xl leading-none">Clasificación</h1>
          <div className="flex flex-wrap gap-2">
            <Link to="/liga-cantera" className="wood-sign px-3 py-1.5 font-display text-base tracking-wide brass-text">
              LIGA CANTERA
            </Link>
            {state.filiales.length > 0 && (
              <Link to="/liga-filiales" className="wood-sign px-3 py-1.5 font-display text-base tracking-wide brass-text">
                LIGAS FILIALES
              </Link>
            )}
            <Link to="/ligas" className="wood-sign px-3 py-1.5 font-display text-base tracking-wide brass-text">
              TODAS LAS LIGAS
            </Link>
            <Link to="/categorias" className="wood-sign px-3 py-1.5 font-display text-base tracking-wide brass-text">
              CATEGORÍAS
            </Link>
          </div>
        </div>
        <table className="mt-3 w-full text-sm">
          <thead className="text-left text-[10px] uppercase tracking-widest text-muted-foreground">
            <tr className="border-b border-border">
              <th className="px-4 py-2">#</th>
              <th className="px-4 py-2">Club</th>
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
                <td className="px-4 py-2">{r.team.name}{r.team.isBot && <span title="Club de relleno" className="ml-1 text-xs opacity-60">🤖</span>}</td>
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

      <aside className="space-y-6">
      <section className="panel p-4">
        <h2 className="text-2xl">Categorías inferiores</h2>
        {state.filiales.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            Aún no tienes equipos B, C o D. Ficha a su entrenador en el departamento técnico e inscríbelos desde
            Categorías.
          </p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {state.filiales.map((f) => (
              <li key={f.id} className="rounded-md border border-border bg-background/40 p-2">
                <div className="font-semibold">
                  {userShort} {f.letter} · {filialDivisionLabel(state, f)}
                </div>
                <div className="text-xs text-muted-foreground">
                  {f.played} PJ · {f.won}G {f.drawn}E {f.lost}P · {f.pts} pts · alineables desde el{" "}
                  {filialMinRankLabel(f.letter)} del ranking
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel p-4">
        <h2 className="text-2xl">Jornada {lastRound > 0 ? lastRound : "—"}</h2>
        {results.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Aún no se ha disputado ninguna jornada.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {results.map((r, i) => (
              <li key={i} className="rounded-md border border-border bg-background/40 p-2">
                {state.teams.find((t) => t.id === r.homeId)!.short} {r.homeScore} - {r.awayScore}{" "}
                {state.teams.find((t) => t.id === r.awayId)!.short}
              </li>
            ))}
          </ul>
        )}
      </section>
      </aside>
    </div>
  );
}
