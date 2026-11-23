import { createFileRoute, Link } from "@tanstack/react-router";
import { GameLayout } from "@/components/game/Layout";
import { Interior } from "@/components/game/Interior";
import { useGame, useUserTeam } from "@/game/store";
import { PIECE_KEYS, PIECE_LABEL, SKILL_KEYS, SKILL_LABEL, type TrainingKey } from "@/game/types";

export const Route = createFileRoute("/entrenamiento")({
  head: () => ({
    meta: [
      { title: "Entrenamientos — Interclubs Manager 26" },
      {
        name: "description",
        content: "Asigna un plan de entrenamiento semanal a cada jugador: táctica, finales, problemas o control de piezas.",
      },
      { property: "og:title", content: "Entrenamientos — Interclubs Manager 26" },
      { property: "og:description", content: "Planes semanales por rasgo para hacer crecer a tus ajedrecistas." },
    ],
  }),
  component: () => (
    <GameLayout>
      <Interior id="academia" active="/entrenamiento" />
      <Training />
    </GameLayout>
  ),
});

function Training() {
  const { state, setTraining } = useGame();
  const team = useUserTeam();
  if (!state || !team) return null;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-4xl leading-none">Entrenamiento</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Cada jornada disputada aplica una sesión. La mejora depende del potencial restante del jugador.
          </p>
        </div>
        <div className="flex gap-2">
        <Link to="/minijuegos" className="wood-sign px-4 py-2 font-display text-lg tracking-wide brass-text">
          MINIJUEGOS
        </Link>
        <Link to="/recompensas" className="wood-sign px-4 py-2 font-display text-lg tracking-wide brass-text">
          CANJEAR QR
        </Link>
        <Link to="/campana" className="wood-sign px-4 py-2 font-display text-lg tracking-wide brass-text">
          CAMPAÑA DE OBJETIVOS
        </Link>
        </div>
      </div>

      <div className="panel mt-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-[10px] uppercase tracking-widest text-muted-foreground">
            <tr className="border-b border-border">
              <th className="px-4 py-3">Jugador</th>
              <th className="px-4 py-3">Elo</th>
              <th className="px-4 py-3">Pot.</th>
              <th className="px-4 py-3">Fatiga</th>
              <th className="px-4 py-3">Plan semanal</th>
            </tr>
          </thead>
          <tbody>
            {[...team.players]
              .sort((a, b) => b.elo - a.elo)
              .map((p) => (
                <tr key={p.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3">{p.name}</td>
                  <td className="px-4 py-3 tabular-nums text-primary">{p.elo}</td>
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">{p.potential}</td>
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">{Math.round(p.fatigue)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={state.training[p.id] ?? "medioJuego"}
                      onChange={(e) => setTraining(p.id, e.target.value as TrainingKey)}
                      className="training-select rounded-md border-2 px-2 py-1.5 text-sm font-semibold outline-none"
                    >
                      <optgroup label="Rasgos">
                        {SKILL_KEYS.map((k) => (
                          <option key={k} value={k}>
                            {SKILL_LABEL[k]}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Control de piezas">
                        {PIECE_KEYS.map((k) => (
                          <option key={k} value={k}>
                            {PIECE_LABEL[k]}
                          </option>
                        ))}
                      </optgroup>
                    </select>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
