import { createFileRoute, Link } from "@tanstack/react-router";
import { GameLayout } from "@/components/game/Layout";
import { useGame } from "@/game/store";
import { ACHIEVEMENTS, achievementById, unlockedCount } from "@/game/achievements";

export const Route = createFileRoute("/logros")({
  head: () => ({
    meta: [
      { title: "Logros — Interclubs Manager 26" },
      {
        name: "description",
        content: "Colección de logros y hitos de tu carrera como manager de club de ajedrez.",
      },
      { property: "og:title", content: "Logros — Interclubs Manager 26" },
      {
        property: "og:description",
        content: "Desbloquea trofeos personales por victorias, fichajes, patrocinios, ascensos y más.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <GameLayout>
      <Achievements />
    </GameLayout>
  ),
});

function Achievements() {
  const { state } = useGame();
  if (!state) return null;

  const unlocked = new Set(state.achievements.map((a) => a.id));
  const total = ACHIEVEMENTS.length;
  const count = unlockedCount(state);
  const progress = Math.round((count / total) * 100);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-4xl leading-none">Logros del club</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Hitos personales que desbloqueas mientras diriges el club. Cada logro otorga una recompensa económica.
          </p>
        </div>
        <div className="rounded-lg border border-border bg-background/40 px-4 py-2 text-right">
          <div className="font-display text-2xl text-primary">
            {count}/{total}
          </div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Progreso {progress}%</div>
        </div>
      </header>

      <section className="panel p-5">
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Recompensas totales conseguidas: {" "}
          {state.achievements
            .reduce((sum, a) => sum + (achievementById(a.id)?.reward ?? 0), 0)
            .toLocaleString("es-ES")}{" "}
          €.
        </p>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ACHIEVEMENTS.map((a) => {
          const done = unlocked.has(a.id);
          const meta = state.achievements.find((x) => x.id === a.id);
          return (
            <div
              key={a.id}
              className={`panel p-4 transition-opacity ${done ? "" : "opacity-60"}`}
            >
              <div className="flex items-start gap-3">
                <span className="text-3xl">{done ? a.icon : "🔒"}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl leading-none">{a.title}</h3>
                    {done ? (
                      <span className="rounded-full bg-success/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-success">
                        Logrado
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{a.detail}</p>
                  <p className="mt-2 text-sm text-primary">+{a.reward.toLocaleString("es-ES")} €</p>
                  {meta ? (
                    <p className="mt-1 text-[10px] uppercase tracking-widest text-muted-foreground">
                      Temporada {meta.season} · Jornada {meta.round}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {count === total ? (
        <div className="panel p-6 text-center">
          <p className="text-4xl">👑</p>
          <h2 className="mt-2 text-2xl">Leyenda del club</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Has completado todos los logros disponibles. Tu nombre quedará en la historia del club.
          </p>
        </div>
      ) : null}
    </div>
  );
}
