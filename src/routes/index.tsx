import { createFileRoute, Link } from "@tanstack/react-router";
import { GameLayout } from "@/components/game/Layout";
import { useGame, useUserTeam } from "@/game/store";
import { standings } from "@/game/engine";
import { clubIncome } from "@/game/club";
import { ACHIEVEMENTS, unlockedCount } from "@/game/achievements";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Interclubs Manager 26 — Manager de clubes de ajedrez" },
      {
        name: "description",
        content:
          "Dirige tu club de ajedrez: entrena aperturas, finales, táctica y control de piezas, y gana la liga interclubs a cuatro tableros.",
      },
      { property: "og:title", content: "Interclubs Manager 26" },
      {
        property: "og:description",
        content: "Manager de clubes de ajedrez: plantilla, entrenamientos por rasgo y liga a cuatro tableros.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <GameLayout>
      <Office />
    </GameLayout>
  );
}

function Office() {
  const { state, next, newSeason } = useGame();
  const team = useUserTeam();
  if (!state || !team) return null;

  const table = standings(state);
  const pos = table.findIndex((r) => r.team.id === team.id) + 1;
  const nextFixture = state.fixtures.find(
    (f) => f.round === state.round && (f.homeId === team.id || f.awayId === team.id),
  );
  const rival = nextFixture
    ? state.teams.find((t) => t.id === (nextFixture.homeId === team.id ? nextFixture.awayId : nextFixture.homeId))
    : null;
  const last = [...state.results].reverse().find((r) => r.homeId === team.id || r.awayId === team.id);
  const avgElo = Math.round(team.players.reduce((a, p) => a + p.elo, 0) / team.players.length);
  const seasonOver = state.round > 14;
  const preseason = state.phase === "pretemporada";

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="lg:col-span-2">
        <div className="wood-sign inline-block px-6 py-3">
          <h1 className="text-4xl leading-none brass-text">OFICINA DEL CLUB</h1>
        </div>
        <p className="mt-2 rounded-md bg-[oklch(0.2_0.03_250_/_0.5)] px-3 py-1.5 text-sm text-foreground/90">
          {team.name} · {team.city} · Manager {state.managerName} · Temporada {state.season}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Posición", pos ? `${pos}º` : "—", "🏆"],
            ["Elo medio", String(avgElo), "♟"],
            ["Jugadores", String(team.players.length), "👥"],
            ["Presupuesto", `${(team.budget / 1000).toFixed(0)}k €`, "💰"],
          ].map(([k, v, icon]) => (
            <div key={k} className="parchment-card flex items-center gap-2 p-3">
              <div className="min-w-0 flex-1">
                <div className="font-display text-2xl leading-none">{v}</div>
                <div className="mt-1 text-[10px] font-bold uppercase tracking-widest opacity-70">{k}</div>
              </div>
              <span className="text-2xl">{icon}</span>
            </div>
          ))}
        </div>

        <Link
          to="/logros"
          className="parchment-card mt-4 flex items-center justify-between px-4 py-3 transition-transform hover:-translate-y-0.5"
        >
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-70">Logros desbloqueados</p>
            <p className="font-display text-2xl">
              {unlockedCount(state)}/{ACHIEVEMENTS.length}
            </p>
          </div>
          <span className="text-sm font-bold">Ver logros →</span>
        </Link>


        <div className="mt-6 rounded-lg border border-border p-4">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
            {preseason
              ? `Pretemporada ${state.season}`
              : seasonOver
                ? "Temporada finalizada"
                : `Jornada ${state.round}`}
          </p>
          <p className="mt-1 text-lg">
            {preseason
              ? "Amistosos por los pueblos y fiestas antes de arrancar la liga."
              : seasonOver
                ? `${team.name} termina ${pos}º de la Interclubs ${state.season}.`
                : `${team.name} vs ${rival?.name}`}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {preseason ? (
              <Link
                to="/pretemporada"
                className="rounded-md bg-primary px-4 py-2 font-display text-lg tracking-wide text-primary-foreground"
              >
                IR A PRETEMPORADA
              </Link>
            ) : seasonOver ? (
              <button
                onClick={newSeason}
                className="rounded-md bg-primary px-4 py-2 font-display text-lg tracking-wide text-primary-foreground"
              >
                EMPEZAR TEMPORADA {state.season + 1}
              </button>
            ) : (
              <button
                onClick={next}
                className="rounded-md bg-primary px-4 py-2 font-display text-lg tracking-wide text-primary-foreground"
              >
                JUGAR JORNADA
              </button>
            )}
            <Link to="/alineacion" className="rounded-md border border-border px-4 py-2 text-sm hover:bg-secondary">
              Preparar alineación
            </Link>
          </div>
        </div>


        {last ? (
          <div className="mt-6">
            <h2 className="text-2xl">Último encuentro</h2>
            <p className="text-sm text-muted-foreground">
              Jornada {last.round}: {state.teams.find((t) => t.id === last.homeId)!.name} {last.homeScore} -{" "}
              {last.awayScore} {state.teams.find((t) => t.id === last.awayId)!.name}
            </p>
            <ul className="mt-3 space-y-2">
              {last.boards.map((b) => (
                <li key={b.board} className="rounded-md border border-border bg-background/40 p-3 text-sm">
                  <span className="mr-2 font-display text-primary">T{b.board}</span>
                  {b.homePlayer} {b.score === 1 ? "1-0" : b.score === 0.5 ? "½-½" : "0-1"} {b.awayPlayer}
                  <p className="mt-1 text-xs text-muted-foreground">{b.story}</p>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      <aside className="space-y-6">
      <section className="panel p-6">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-2xl">Vitrina</h2>
          <Link to="/club" className="text-xs text-accent hover:underline">
            Sala de juego
          </Link>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {Array.from({ length: 8 }).map((_, i) => {
            const t = state.club.trophies[i];
            return (
              <div
                key={i}
                title={t ? `${t.title} (${t.season})` : "Hueco libre"}
                className={`flex aspect-square items-center justify-center rounded-md border text-2xl ${
                  t ? "border-primary/60 bg-background/50" : "border-dashed border-border/70 opacity-25"
                }`}
              >
                {t?.icon ?? "▫"}
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          {state.club.trophies.length} trofeos · ingresos del club {clubIncome(state.club).toLocaleString("es-ES")} € por
          jornada
        </p>
      </section>

      <section className="panel p-6">
        <h2 className="text-2xl">Sala de prensa</h2>
        <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
          {state.news.map((n, i) => (
            <li key={i} className="border-l-2 border-accent pl-3">
              {n}
            </li>
          ))}
        </ul>
      </section>
      </aside>
    </div>
  );
}
