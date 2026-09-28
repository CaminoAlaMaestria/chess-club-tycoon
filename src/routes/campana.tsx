import { createFileRoute, Link } from "@tanstack/react-router";
import { GameLayout } from "@/components/game/Layout";
import { Interior } from "@/components/game/Interior";
import { useGame, useUserTeam } from "@/game/store";
import { objectiveProgress, trainingLabel } from "@/game/engine";
import type { CampaignObjective } from "@/game/types";

export const Route = createFileRoute("/campana")({
  head: () => ({
    meta: [
      { title: "Campaña de entrenamientos — Interclubs Manager 26" },
      {
        name: "description",
        content:
          "Objetivos semanales por rasgo ajedrecístico, progreso en vivo y recompensas económicas para tu club en Interclubs Manager 26.",
      },
      { property: "og:title", content: "Campaña de entrenamientos — Interclubs Manager 26" },
      { property: "og:description", content: "Cumple retos semanales de aperturas, finales, táctica y piezas." },
    ],
  }),
  component: () => (
    <GameLayout>
      <Interior id="academia" active="/campana" />
      <Campaign />
    </GameLayout>
  ),
});

const TYPE_LABEL: Record<CampaignObjective["type"], string> = {
  gain: "Progreso",
  assign: "Planificación",
  avg: "Nivel",
};

function Campaign() {
  const { state } = useGame();
  const team = useUserTeam();
  if (!state || !team) return null;
  const c = state.campaign;

  return (
    <div className="space-y-8">
      <header className="panel flex flex-wrap items-end justify-between gap-4 p-5">
        <div>
          <h1 className="text-3xl leading-none">Campaña de entrenamientos</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Semana {c.week} · los objetivos se evalúan al jugar la jornada.
          </p>
        </div>
        <div className="flex gap-6 text-right">
          <div>
            <div className="font-display text-2xl brass-text">{c.totalEarned.toLocaleString("es-ES")} €</div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Recompensas</div>
          </div>
          <div>
            <div className="font-display text-2xl text-primary">{c.completed}</div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Retos logrados</div>
          </div>
          <div>
            <div className="font-display text-2xl text-primary">
              {c.streak} <span className="text-sm text-muted-foreground">/ {c.bestStreak}</span>
            </div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Racha / récord</div>
          </div>
        </div>
      </header>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl">Objetivos de esta semana</h2>
          <Link to="/entrenamiento" className="text-sm text-primary hover:underline">
            Ajustar entrenamientos →
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {c.objectives.map((o) => {
            const value = objectiveProgress(o, team, state.training);
            const pct = Math.min(100, Math.round((value / o.target) * 100));
            const pending = o.type === "gain";
            return (
              <article key={o.id} className="panel space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
                      {TYPE_LABEL[o.type]}
                    </span>
                    <h3 className="text-lg leading-tight">{o.title}</h3>
                  </div>
                  <span className="shrink-0 rounded bg-secondary px-2 py-0.5 text-xs text-primary">
                    +{o.reward.toLocaleString("es-ES")} €
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{o.detail}</p>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${pct}%`, background: pct >= 100 ? "var(--success)" : "var(--primary)" }}
                  />
                </div>
                <div className="flex justify-between text-xs tabular-nums text-muted-foreground">
                  <span>
                    {pending ? "Se mide al jugar la jornada" : `Actual ${value}`}
                  </span>
                  <span>Objetivo {o.target}</span>
                </div>
              </article>
            );
          })}
        </div>
        <p className="text-xs text-muted-foreground">
          Bonus de +10.000 € si cumples los tres objetivos en la misma semana. Cada objetivo logrado da +2 de moral a la
          plantilla.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl">Historial</h2>
        {c.history.length === 0 ? (
          <p className="text-sm text-muted-foreground">Todavía no se ha cerrado ninguna semana de campaña.</p>
        ) : (
          <div className="panel divide-y divide-border">
            {c.history.map((w) => (
              <div key={w.week} className="p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg">Semana {w.week}</h3>
                  <span className={w.earned > 0 ? "text-sm text-primary" : "text-sm text-muted-foreground"}>
                    +{w.earned.toLocaleString("es-ES")} €
                  </span>
                </div>
                <ul className="mt-2 space-y-1 text-xs">
                  {w.objectives.map((o) => (
                    <li key={o.id} className="flex justify-between gap-3">
                      <span className={o.done ? "text-success" : "text-muted-foreground"}>
                        {o.done ? "✓" : "✗"} {o.title} ({trainingLabel(o.key)})
                      </span>
                      <span className="tabular-nums text-muted-foreground">
                        {o.result}/{o.target}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
