import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { GameLayout } from "@/components/game/Layout";
import { Interior } from "@/components/game/Interior";
import { Vitrina, TrophySprite } from "@/components/game/Vitrina";
import { useGame, useUserTeam } from "@/game/store";
import { divisionName, youthDivisionName } from "@/game/engine";

export const Route = createFileRoute("/trofeos")({
  head: () => ({
    meta: [
      { title: "Sala de trofeos — Interclubs Manager 26" },
      {
        name: "description",
        content:
          "La sala de trofeos de tu club: títulos de liga, ascensos, campeonatos de cantera y de filiales, más el palmarés temporada a temporada.",
      },
      { property: "og:title", name: "Sala de trofeos — Interclubs Manager 26" },
      { property: "og:description", content: "Todos los títulos de tu club, con su hueco en la vitrina." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <GameLayout>
      <Interior id="trofeos" active="/trofeos" chrome={false} />
      <TrophyRoom />
    </GameLayout>
  ),
});

const KINDS = [
  { id: "liga", label: "Ligas" },
  { id: "ascenso", label: "Ascensos" },
  { id: "cantera", label: "Cantera" },
  { id: "filial", label: "Filiales" },
  { id: "evento", label: "Club" },
] as const;

function TrophyRoom() {
  const { state } = useGame();
  const team = useUserTeam();
  const [filter, setFilter] = useState<string>("todos");
  if (!state || !team) return null;

  const all = state.club.trophies;
  const shown = filter === "todos" ? all : all.filter((t) => t.kind === filter);
  const count = (k: string) => all.filter((t) => t.kind === k).length;
  const palmares = [...state.palmares].sort((a, b) => b.season - a.season);
  const youth = [...(state.youthPalmares ?? [])].sort((a, b) => b.season - a.season);

  return (
    <div className="trophy-glass">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-white/85 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
          {team.name} · {all.length} {all.length === 1 ? "trofeo" : "trofeos"} ·{" "}
          {state.palmares.length} {state.palmares.length === 1 ? "temporada jugada" : "temporadas jugadas"}
        </p>
        <div className="flex items-center gap-4">
          <Link to="/club" className="wood-sign px-3 py-1.5 font-display text-base tracking-wide brass-text">
            SALA DE JUEGO
          </Link>
          <Link
            to="/pueblo"
            className="text-xs font-bold uppercase tracking-widest text-white/75 hover:text-white"
          >
            ← Salir a la calle
          </Link>
        </div>
      </div>

      {/* Contadores por tipo */}
      <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
        <button
          onClick={() => setFilter("todos")}
          className={`parchment-card p-3 text-left ${filter === "todos" ? "ring-2 ring-primary" : ""}`}
        >
          <div className="font-display text-2xl leading-none">{all.length}</div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Todos</div>
        </button>
        {KINDS.map((k) => (
          <button
            key={k.id}
            onClick={() => setFilter(filter === k.id ? "todos" : k.id)}
            className={`trophy-card p-3 text-left ${filter === k.id ? "ring-2 ring-primary" : ""}`}
          >
            <div className="flex items-center gap-1.5 font-display text-2xl leading-none">
              {count(k.id)} <TrophySprite kind={k.id} className="h-7 w-auto" />
            </div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{k.label}</div>
          </button>
        ))}
      </div>

      {/* Vitrina */}
      <section className="trophy-card mt-6 overflow-hidden">
        <div className="checker-strip h-1 w-full opacity-70" />
        <div className="grid gap-6 p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,16rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
          <div>
            <p className="mb-2 text-center text-[11px] font-bold uppercase tracking-widest text-white/70">
              La vitrina, de cerca
            </p>
            <Vitrina trophies={shown} />
          </div>

          <div>
            <h2 className="text-2xl leading-none">Los títulos, uno a uno</h2>
            {shown.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">
                {all.length === 0
                  ? "Todavía no hay títulos. Gana tu liga o asciende de categoría para estrenar la vitrina."
                  : "No hay trofeos de ese tipo todavía."}
              </p>
            ) : (
              <ul className="mt-3 space-y-1.5 text-sm">
                {[...shown]
                  .sort((a, b) => b.season - a.season)
                  .map((t) => (
                    <li
                      key={t.id}
                      className="flex items-baseline gap-2 border-b border-border/60 pb-1.5 last:border-0"
                    >
                      <TrophySprite kind={t.kind} className="h-6 w-auto shrink-0" />
                      <span className="flex-1">
                        <span className="block leading-tight">{t.title}</span>
                        <span className="block text-[11px] text-muted-foreground">{t.detail}</span>
                      </span>
                      <span className="font-display text-base tabular-nums">{t.season}</span>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Palmarés */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="trophy-card overflow-x-auto p-4 lg:col-span-2">
          <h2 className="text-2xl leading-none">Palmarés del primer equipo</h2>
          {palmares.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">Aún no has terminado ninguna temporada.</p>
          ) : (
            <table className="mt-3 w-full text-sm">
              <thead className="text-left text-[10px] uppercase tracking-widest text-muted-foreground">
                <tr className="border-b border-border">
                  <th className="py-2 pr-2">Año</th>
                  <th className="py-2 pr-2">Categoría</th>
                  <th className="py-2 pr-2">Pos.</th>
                  <th className="py-2 pr-2">Pts</th>
                  <th className="py-2">Qué pasó</th>
                </tr>
              </thead>
              <tbody>
                {palmares.map((p, i) => (
                  <tr key={`${p.season}-${i}`} className="border-b border-border/60 align-top last:border-0">
                    <td className="py-1.5 pr-2 font-display text-lg tabular-nums">{p.season}</td>
                    <td className="py-1.5 pr-2">
                      {p.divisionName ?? divisionName(p.division)}
                      {p.tier ? <span className="block text-[11px] text-muted-foreground">{p.tier}</span> : null}
                    </td>
                    <td className="py-1.5 pr-2 tabular-nums">{p.position}º</td>
                    <td className="py-1.5 pr-2 tabular-nums">{p.points}</td>
                    <td className="py-1.5 text-xs text-muted-foreground">{p.movement ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <aside className="space-y-6">
          <div className="trophy-card p-4">
            <h2 className="text-2xl leading-none">Cantera</h2>
            {youth.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">La cantera aún no ha cerrado temporada.</p>
            ) : (
              <ul className="mt-2 space-y-1 text-sm">
                {youth.map((h, i) => (
                  <li key={i} className="border-b border-border/60 pb-1 last:border-0">
                    <span className="font-display text-lg tabular-nums">{h.season}</span>{" "}
                    <span className="text-muted-foreground">{youthDivisionName(h.division)}</span>
                    <span className="block text-xs">
                      {h.position}º · {h.movement}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {state.filiales.length > 0 && (
            <div className="trophy-card p-4">
              <h2 className="text-2xl leading-none">Filiales</h2>
              <ul className="mt-2 space-y-1 text-sm">
                {state.filiales.map((f) => (
                  <li key={f.id} className="flex items-baseline justify-between gap-2 border-b border-border/60 py-1 last:border-0">
                    <span>
                      Equipo <strong>{f.letter}</strong>
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {f.pts} pts · {f.won}G {f.drawn}E {f.lost}P
                    </span>
                  </li>
                ))}
              </ul>
              <Link to="/liga-filiales" className="mt-2 inline-block text-xs text-primary underline">
                Ver sus ligas →
              </Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
