import { rivalReport, scoutingLabel } from "@/game/scouting";
import type { GameState, Player, Team } from "@/game/types";

export function RivalPlayerReport({ state, player }: { state: GameState; player: Player }) {
  const rows = rivalReport(state, player);
  return (
    <div className="mt-2 text-sm">
      <p className="font-semibold">
        {player.name} · {player.age} años · Elo {player.elo}
      </p>
      {rows.length > 0 && (
        <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {rows.map((r) => (
            <div key={r.label}>
              <dt className="text-xs opacity-70">{r.label}</dt>
              <dd>{r.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
export function RivalReport({ state, team }: { state: GameState; team: Team }) {
  return (
    <section className="panel my-5 p-4" aria-label="Informe del próximo rival">
      <h2 className="text-2xl">Estudio del rival · {team.name}</h2>
      <p className="my-2 text-sm">{scoutingLabel(state)}</p>
      <p className="text-xs opacity-75">
        Plantilla conocida; la alineación rival puede cambiar. Los intervalos son aproximados, no
        una garantía de rendimiento.
      </p>
      {[...team.players]
        .sort((a, b) => b.elo - a.elo)
        .map((p) => (
          <details key={p.id} className="mt-2 rounded border border-border p-2">
            <summary className="cursor-pointer">
              {p.name} · Elo {p.elo}
            </summary>
            <RivalPlayerReport state={state} player={p} />
          </details>
        ))}
    </section>
  );
}
