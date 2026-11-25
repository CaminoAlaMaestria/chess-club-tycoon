import { createFileRoute, Link } from "@tanstack/react-router";
import { GameLayout } from "@/components/game/Layout";
import { Interior } from "@/components/game/Interior";
import { useGame } from "@/game/store";
import { filialDivisionLabel, filialStandings } from "@/game/engine";
import { filialMinRankLabel } from "@/game/staff";
import type { Filial } from "@/game/types";

export const Route = createFileRoute("/liga-filiales")({
  head: () => ({
    meta: [
      { title: "Ligas de filiales — Interclubs Manager 26" },
      {
        name: "description",
        content:
          "Clasificación, calendario y resultados por tablero de las ligas de los equipos filiales B, C y D de tu club de ajedrez.",
      },
      { property: "og:title", name: "Ligas de filiales — Interclubs Manager 26" },
      { property: "og:description", content: "Los filiales compiten en su propia categoría, jornada a jornada." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <GameLayout>
      <Interior id="pabellon" active="/liga-filiales" />
      <FilialLeagues />
    </GameLayout>
  ),
});

function FilialLeagues() {
  const { state } = useGame();
  if (!state) return null;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl leading-none">Ligas de filiales</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Cada filial juega su propia liga de 8 equipos, en una categoría siempre por debajo del primer equipo. La
            alineación es automática: entran los jugadores del ranking que marca cada letra hacia abajo, sin los citados
            con el primer equipo.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/liga" className="wood-sign px-3 py-1.5 font-display text-base tracking-wide brass-text">
            LIGA
          </Link>
          <Link to="/categorias" className="wood-sign px-3 py-1.5 font-display text-base tracking-wide brass-text">
            CATEGORÍAS
          </Link>
        </div>
      </div>

      {state.filiales.length === 0 && (
        <div className="panel mt-6 p-5">
          <p className="text-sm">
            Todavía no tienes equipos filiales. Se inscriben desde{" "}
            <Link to="/categorias" className="text-primary underline">
              Categorías y filiales
            </Link>
            , y necesitan antes su técnico en el{" "}
            <Link to="/tecnico" className="text-primary underline">
              departamento técnico
            </Link>
            .
          </p>
        </div>
      )}

      <div className="mt-6 space-y-8">
        {state.filiales.map((f) => (
          <FilialCard key={f.id} f={f} />
        ))}
      </div>
    </div>
  );
}

function FilialCard({ f }: { f: Filial }) {
  const { state } = useGame();
  if (!state) return null;
  if (f.legacySeason) return (
    <section className="panel p-4">
      <h2 className="font-display text-2xl">Filial {f.letter} · {filialDivisionLabel(state, f)}</h2>
      <p>{f.played} PJ · {f.won} G · {f.drawn} E · {f.lost} P · {f.pts} puntos</p>
      <p className="mt-2 text-sm">Se conserva el sistema de puntos de esta temporada. La liga completa con calendario y rivales comenzará la próxima temporada.</p>
    </section>
  );
  return <CurrentFilialCard f={f} />;
}

function CurrentFilialCard({ f }: { f: Filial }) {
  const { state } = useGame();
  if (!state) return null;
  const table = filialStandings(state, f);
  const myPos = table.findIndex((r) => r.team.isUser) + 1;
  const lastRound = state.round - 1;
  const results = (f.results ?? []).filter((r) => r.round === lastRound);
  const mine = results.find((r) => r.homeId === `f${f.letter}` || r.awayId === `f${f.letter}`);
  const nameOf = (id: string) => table.find((r) => r.team.id === id)?.team.short ?? id.toUpperCase();

  return (
    <section className="panel overflow-hidden">
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-4 pt-4">
        <h2 className="font-display text-2xl leading-none">
          Filial {f.letter} · {filialDivisionLabel(state, f)}
        </h2>
        <span className="text-sm text-muted-foreground">
          {myPos > 0 ? `${myPos}º de ${table.length}` : "sin clasificar"} · {f.pts} pts · {f.won}G {f.drawn}E {f.lost}P ·
          alineables desde el {filialMinRankLabel(f.letter)} del ranking
        </span>
      </div>

      <div className="mt-3 grid gap-4 p-4 pt-0 lg:grid-cols-3">
        <div className="overflow-x-auto lg:col-span-2">
          <table className="w-full text-sm">
            <thead className="text-left text-[10px] uppercase tracking-widest text-muted-foreground">
              <tr className="border-b border-border">
                <th className="px-3 py-2">#</th>
                <th className="px-3 py-2">Equipo</th>
                <th className="px-2 py-2">PJ</th>
                <th className="px-2 py-2">G</th>
                <th className="px-2 py-2">E</th>
                <th className="px-2 py-2">P</th>
                <th className="px-2 py-2">TAB.</th>
                <th className="px-3 py-2">PTS</th>
              </tr>
            </thead>
            <tbody>
              {table.map((r, i) => (
                <tr
                  key={r.team.id}
                  className={`border-b border-border/60 last:border-0 ${r.team.isUser ? "bg-secondary/60 text-primary" : ""}`}
                >
                  <td className="px-3 py-1.5 tabular-nums">{r.played === 0 ? "–" : i + 1}</td>
                  <td className="px-3 py-1.5">
                    {r.team.name}
                    {r.team.isBot ? " 🤖" : ""}
                  </td>
                  <td className="px-2 py-1.5 tabular-nums">{r.played}</td>
                  <td className="px-2 py-1.5 tabular-nums">{r.won}</td>
                  <td className="px-2 py-1.5 tabular-nums">{r.drawn}</td>
                  <td className="px-2 py-1.5 tabular-nums">{r.lost}</td>
                  <td className="px-2 py-1.5 tabular-nums">
                    {r.gf}-{r.ga}
                  </td>
                  <td className="px-3 py-1.5 font-display text-lg">{r.pts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <aside>
          <h3 className="text-lg leading-none">Jornada {lastRound > 0 ? lastRound : "—"}</h3>
          {results.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">Su liga aún no ha empezado.</p>
          ) : (
            <ul className="mt-2 space-y-1 text-sm">
              {results.map((r) => (
                <li
                  key={`${r.homeId}-${r.awayId}`}
                  className={`flex items-center justify-between gap-2 rounded border border-border px-2 py-1 ${
                    r.homeId === `f${f.letter}` || r.awayId === `f${f.letter}` ? "bg-secondary/50 text-primary" : ""
                  }`}
                >
                  <span>
                    {nameOf(r.homeId)} {r.homeScore} - {r.awayScore} {nameOf(r.awayId)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {mine && (
            <div className="mt-3 rounded border border-border p-2">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Acta de tu filial</div>
              <ul className="mt-1 space-y-0.5 text-[11px] text-muted-foreground">
                {mine.boards.map((b) => (
                  <li key={b.board}>
                    T{b.board}: {b.homePlayer} {b.score} - {1 - b.score} {b.awayPlayer}
                  </li>
                ))}
                {mine.boards.length === 0 && <li>Sin acta: incomparecencia.</li>}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
