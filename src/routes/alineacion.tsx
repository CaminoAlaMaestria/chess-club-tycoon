import { RivalReport } from "@/components/game/RivalReport";
import { available } from "@/game/life";
import { createFileRoute } from "@tanstack/react-router";
import { GameLayout } from "@/components/game/Layout";
import { Interior } from "@/components/game/Interior";
import { useGame, useUserTeam } from "@/game/store";
import { BOARDS, strength } from "@/game/engine";
import { PlayerTraits } from "@/components/game/PlayerTraits";

export const Route = createFileRoute("/alineacion")({
  head: () => ({
    meta: [
      { title: "Alineación a 4 tableros — Interclubs Manager 26" },
      {
        name: "description",
        content:
          "Elige quién juega cada tablero según forma, fatiga y especialidad antes del match interclubs.",
      },
      { property: "og:title", content: "Alineación — Interclubs Manager 26" },
      {
        property: "og:description",
        content: "Ordena tus tableros y decide quién descansa esta jornada.",
      },
    ],
  }),
  component: () => (
    <GameLayout>
      <Interior id="sede" active="/alineacion" />
      <Lineup />
    </GameLayout>
  ),
});

function Lineup() {
  const { state, setLineup } = useGame();
  const team = useUserTeam();
  if (!state || !team) return null;

  const fixture = state.fixtures.find(
    (f) => f.round === state.round && (f.homeId === team.id || f.awayId === team.id),
  );
  const rival =
    fixture &&
    state.teams.find(
      (t) => t.id === (fixture.homeId === team.id ? fixture.awayId : fixture.homeId),
    );
  const lineup = state.lineup.filter((id) => team.players.some((p) => p.id === id && available(p)));
  const setBoard = (index: number, id: string) => {
    const next = [...lineup];
    const existing = next.indexOf(id);
    if (existing >= 0) next[existing] = next[index] ?? id;
    next[index] = id;
    setLineup(next);
  };

  const autoFill = () =>
    setLineup(
      team.players
        .filter(available)
        .sort((a, b) => strength(b) - strength(a))
        .slice(0, BOARDS)
        .map((p) => p.id),
    );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-4xl leading-none">Alineación</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Cuatro tableros. El tablero 1 se enfrenta al mejor del rival.
          </p>
        </div>
        <button
          onClick={autoFill}
          className="rounded-md border border-border px-3 py-2 text-sm hover:bg-secondary"
        >
          Alineación automática
        </button>
      </div>

      {rival && <RivalReport state={state} team={rival} />}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {Array.from({ length: BOARDS }).map((_, i) => {
          const player = team.players.find((p) => p.id === lineup[i]);
          return (
            <div key={i} className="panel p-4">
              <div className="flex items-center justify-between">
                <span className="font-display text-2xl text-primary">TABLERO {i + 1}</span>
                {player ? (
                  <span className="text-xs text-muted-foreground">
                    Fatiga {Math.round(player.fatigue)} · Forma {Math.round(player.form)}
                  </span>
                ) : null}
              </div>
              <select
                value={lineup[i] ?? ""}
                onChange={(e) => setBoard(i, e.target.value)}
                className="mt-3 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary"
              >
                <option value="">— Elegir jugador —</option>
                {team.players.map((p) => (
                  <option key={p.id} value={p.id} disabled={!available(p)}>
                    {p.name} ({p.elo}){!available(p) ? " — baja médica" : ""}
                  </option>
                ))}
              </select>
              {player ? <PlayerTraits player={player} /> : null}
            </div>
          );
        })}
      </div>

      <div className="panel mt-6 p-4">
        <h2 className="text-2xl">Suplentes</h2>
        <ul className="mt-2 grid gap-1 text-sm text-muted-foreground sm:grid-cols-2">
          {team.players
            .filter((p) => !lineup.includes(p.id))
            .map((p) => (
              <li key={p.id} className="pb-2">
                {p.name} · Elo {p.elo}
                <PlayerTraits player={p} />
              </li>
            ))}
        </ul>
      </div>
    </div>
  );
}
