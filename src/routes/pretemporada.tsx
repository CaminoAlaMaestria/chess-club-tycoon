import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { GameLayout } from "@/components/game/Layout";
import { Interior } from "@/components/game/Interior";
import { useGame, useUserTeam } from "@/game/store";
import { FATIGUE_LIMIT } from "@/game/engine";

export const Route = createFileRoute("/pretemporada")({
  head: () => ({
    meta: [
      { title: "Pretemporada — Interclubs Manager 26" },
      {
        name: "description",
        content:
          "Acepta invitaciones de otros pueblos para mejorar todos los rasgos de tu club y organiza el torneo de las fiestas para fichar gratis.",
      },
      { property: "og:title", content: "Pretemporada — Interclubs Manager 26" },
      {
        property: "og:description",
        content: "Amistosos por los pueblos, gestión de fatiga y torneo de fiestas con fichajes gratuitos.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <GameLayout>
      <Interior id="sede" active="/pretemporada" />
      <Preseason />
    </GameLayout>
  ),
});

function Preseason() {
  const { state, acceptInvite, holdFestival, beginLeague } = useGame();
  const team = useUserTeam();
  const navigate = useNavigate();
  const [called, setCalled] = useState<Record<string, string[]>>({});
  if (!state || !team) return null;

  const pre = state.preseason;
  const inLeague = state.phase === "liga";
  const avgFatigue = Math.round(team.players.reduce((a, p) => a + p.fatigue, 0) / team.players.length);
  const burned = team.players.filter((p) => p.fatigue > FATIGUE_LIMIT).length;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="panel p-6 lg:col-span-2">
        <h1 className="text-4xl leading-none">Pretemporada {state.season}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Los pueblos vecinos invitan a tu club a sus torneos de verano. Cada amistoso mejora todos los rasgos, pero
          acumula fatiga: por encima de {FATIGUE_LIMIT} los jugadores pierden moral y −1 en todos sus porcentajes.
        </p>

        <div className="mt-5 grid grid-cols-3 gap-3">
          {[
            ["Fatiga media", String(avgFatigue)],
            ["Sobrecargados", String(burned)],
            ["Amistosos", `${pre.invites.filter((i) => i.done).length}/${pre.invites.length}`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg border border-border bg-background/40 p-3">
              <div className="font-display text-2xl text-primary">{v}</div>
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{k}</div>
            </div>
          ))}
        </div>

        <h2 className="mt-8 text-2xl">Invitaciones de los pueblos</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Elige a quién convocas: solo los convocados mejoran sus rasgos y acumulan fatiga.
        </p>
        <ul className="mt-3 space-y-3">
          {pre.invites.map((inv) => (
            <li key={inv.id} className="rounded-lg border border-border bg-background/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-lg leading-none">{inv.town}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{inv.detail}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Caché: +{inv.fee.toLocaleString("es-ES")} €
                  </p>
                </div>
                <button
                  disabled={inv.done || inLeague || (called[inv.id]?.length ?? 0) === 0}
                  onClick={() => acceptInvite(inv.id, called[inv.id] ?? team.players.map((p) => p.id))}
                  className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-40"
                >
                  {inv.done ? "Disputado" : "Aceptar"}
                </button>
              </div>
              {!inv.done && !inLeague ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {team.players.map((p) => {
                    const list = called[inv.id] ?? team.players.map((x) => x.id);
                    const on = list.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        onClick={() =>
                          setCalled((c) => ({
                            ...c,
                            [inv.id]: on ? list.filter((id) => id !== p.id) : [...list, p.id],
                          }))
                        }
                        className={`rounded-md border px-2.5 py-1 text-xs ${
                          on ? "border-accent bg-accent/20 font-semibold" : "border-border opacity-60"
                        }`}
                      >
                        {p.name} · {p.fatigue}f
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </li>
          ))}
        </ul>

        <h2 className="mt-8 text-2xl">Fiestas de tu pueblo</h2>
        <div className="mt-3 rounded-lg border border-border bg-background/40 p-4">
          <p className="text-sm text-muted-foreground">
            Organiza tu propio torneo: 80% de probabilidad de que un jugador se enamore del club y firme gratis, con un
            5% de que sea una estrella de máximo nivel.
          </p>
          <button
            disabled={pre.festivalDone || inLeague}
            onClick={holdFestival}
            className="mt-4 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-40"
          >
            {pre.festivalDone ? "Torneo celebrado" : "Celebrar el torneo de las fiestas"}
          </button>
        </div>

        {!inLeague ? (
          <button
            onClick={() => {
              beginLeague();
              void navigate({ to: "/" });
            }}
            className="mt-8 rounded-md bg-primary px-4 py-2 font-display text-lg tracking-wide text-primary-foreground"
          >
            EMPEZAR LA LIGA {state.season}
          </button>
        ) : (
          <p className="mt-8 text-sm text-muted-foreground">La liga {state.season} ya está en marcha.</p>
        )}
      </section>

      <aside className="panel p-6">
        <h2 className="text-2xl">Diario de pretemporada</h2>
        {pre.log.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Aún no hay actividad.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {pre.log.map((l, i) => (
              <li key={i} className="border-l-2 border-accent pl-3">
                {l}
              </li>
            ))}
          </ul>
        )}

        <h2 className="mt-8 text-2xl">Palmarés</h2>
        {state.palmares.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Todavía sin temporadas completadas.</p>
        ) : (
          <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
            {state.palmares.map((p) => (
              <li key={p.season}>
                Temporada {p.season}: {p.position}º con {p.points} pts
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  );
}
