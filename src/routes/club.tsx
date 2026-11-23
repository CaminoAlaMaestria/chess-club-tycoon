import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { GameLayout } from "@/components/game/Layout";
import { useGame, useUserTeam } from "@/game/store";
import {
  EQUIPMENT,
  EVENT_COST,
  EVENT_KINDS,
  GRANTS,
  SPONSORS,
  clubIncome,
  comfortScore,
  ownedCount,
} from "@/game/club";

export const Route = createFileRoute("/club")({
  head: () => ({
    meta: [
      { title: "Sala de juego y vitrina — Interclubs Manager 26" },
      {
        name: "description",
        content:
          "Vitrina de trofeos, compra de material, patrocinios y subvenciones locales, autonómicas y nacionales para tu club de ajedrez.",
      },
      { property: "og:title", content: "Sala de juego y vitrina — Interclubs Manager 26" },
      {
        property: "og:description",
        content: "Llena la vitrina de trofeos, compra material y consigue patrocinios y subvenciones.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <GameLayout>
      <ClubRoom />
    </GameLayout>
  ),
});

const eur = (n: number) => `${n.toLocaleString("es-ES")} €`;

function ClubRoom() {
  const { state, buyEquipment, signSponsor, holdEvent, claimGrant } = useGame();
  const team = useUserTeam();
  const [eventKind, setEventKind] = useState(EVENT_KINDS[0]!);
  if (!state || !team) return null;

  const club = state.club;
  const comfort = comfortScore(club);
  const income = clubIncome(club);
  const sponsor = SPONSORS.find((s) => s.id === club.sponsorId) ?? null;
  const shelves = [0, 1, 2];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-4xl leading-none">Sala de juego</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {team.name} · {club.trophies.length} trofeos · atractivo {comfort} · ingresos por jornada {eur(income)}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-background/40 px-4 py-2 text-right">
          <div className={`font-display text-2xl ${team.budget < 0 ? "text-destructive" : "text-primary"}`}>
            {eur(team.budget)}
          </div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Presupuesto</div>
        </div>
      </header>

      {/* Vitrina */}
      <section className="panel overflow-hidden">
        <div className="checker-strip h-1 w-full opacity-70" />
        <div className="p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-2xl">Vitrina de trofeos</h2>
            <Link to="/trofeos" className="wood-sign px-3 py-1.5 text-xs font-semibold">
              SALA DE TROFEOS →
            </Link>
          </div>
          <p className="text-sm text-muted-foreground">
            Cada título de liga, ascenso, campeonato de cantera o placa social ocupa su hueco en la vitrina.
          </p>
          <div className="mt-5 space-y-4">
            {shelves.map((row) => {
              const items = club.trophies.slice(row * 6, row * 6 + 6);
              return (
                <div key={row}>
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                    {Array.from({ length: 6 }).map((_, i) => {
                      const t = items[i];
                      return (
                        <div
                          key={i}
                          title={t ? `${t.title} · ${t.detail}` : "Hueco libre"}
                          className={`flex aspect-square flex-col items-center justify-center rounded-md border p-2 text-center ${
                            t
                              ? "border-primary/60 bg-background/50 shadow-[0_0_28px_-14px_var(--primary)]"
                              : "border-dashed border-border/70 bg-background/20"
                          }`}
                        >
                          <span className={`text-3xl ${t ? "" : "opacity-20"}`}>{t?.icon ?? "▫"}</span>
                          {t ? (
                            <>
                              <span className="mt-1 line-clamp-2 text-[10px] leading-tight text-foreground">
                                {t.title}
                              </span>
                              <span className="text-[10px] text-muted-foreground">{t.season}</span>
                            </>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-1 h-2 rounded-b-md border-x border-b border-border bg-[image:var(--gradient-brass)] opacity-60" />
                </div>
              );
            })}
          </div>
          {club.trophies.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Todavía no hay títulos. Gana tu liga o asciende de categoría para estrenar la vitrina.
            </p>
          ) : null}
        </div>
      </section>

      {/* Material */}
      <section>
        <h2 className="text-2xl">Material del club</h2>
        <p className="text-sm text-muted-foreground">
          El material mejora entrenamientos, reduce fatiga, sube la moral y hace el club más atractivo.
        </p>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {EQUIPMENT.map((item) => {
            const owned = ownedCount(club, item.id);
            const full = owned >= item.max;
            const canBuy = !full && team.budget >= item.price;
            return (
              <div key={item.id} className="panel flex items-start gap-4 p-4">
                <span className="text-3xl">{item.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl leading-none">{item.name}</h3>
                    <span className="rounded-full border border-border px-2 py-0.5 text-[10px] uppercase tracking-widest text-muted-foreground">
                      {item.category}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{item.detail}</p>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="text-sm tabular-nums text-muted-foreground">
                      {owned}/{item.max} · {eur(item.price)}
                    </span>
                    <button
                      onClick={() => buyEquipment(item.id)}
                      disabled={!canBuy}
                      className="gold-button rounded-md px-3 py-1.5 font-display text-base tracking-wide disabled:opacity-40"
                    >
                      {full ? "COMPLETO" : "COMPRAR"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Patrocinios */}
      <section>
        <h2 className="text-2xl">Patrocinios</h2>
        <p className="text-sm text-muted-foreground">
          Atractivo actual del club: {comfort}. {sponsor ? `Patrocinador: ${sponsor.name}.` : "Sin patrocinador."}
        </p>
        <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {SPONSORS.map((s) => {
            const locked = comfort < s.minComfort;
            const active = club.sponsorId === s.id;
            return (
              <div
                key={s.id}
                className={`panel p-4 ${active ? "shadow-[0_0_28px_-12px_var(--accent)]" : ""}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xl leading-none">{s.name}</h3>
                  <span className="rounded-full border border-border px-2 py-0.5 text-[10px] uppercase tracking-widest text-muted-foreground">
                    {s.tier}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{s.detail}</p>
                <p className="mt-2 text-sm">
                  <span className="text-primary">{eur(s.signing)}</span> a la firma ·{" "}
                  <span className="text-accent">{eur(s.perRound)}</span> por jornada
                </p>
                <button
                  onClick={() => signSponsor(s.id)}
                  disabled={locked || active}
                  className="mt-3 w-full rounded-md border border-border px-3 py-1.5 text-sm hover:bg-secondary disabled:opacity-40"
                >
                  {active ? "Patrocinador actual" : locked ? `Requiere atractivo ${s.minComfort}` : "Firmar contrato"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Eventos y subvenciones */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="panel p-5">
          <h2 className="text-2xl">Eventos del club</h2>
          <p className="text-sm text-muted-foreground">
            Organizar actividades cuesta {eur(EVENT_COST)}, sube la moral y da acceso a las subvenciones.
          </p>
          <p className="mt-3 font-display text-3xl text-primary">{club.eventsHeld}</p>
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Eventos esta temporada</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <select
              value={eventKind}
              onChange={(e) => setEventKind(e.target.value)}
              className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm"
            >
              {EVENT_KINDS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
            <button
              onClick={() => holdEvent(eventKind)}
              disabled={team.budget < EVENT_COST}
              className="gold-button rounded-md px-4 py-2 font-display text-lg tracking-wide disabled:opacity-40"
            >
              ORGANIZAR
            </button>
          </div>
          <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
            {club.eventLog.map((l, i) => (
              <li key={i} className="border-l-2 border-accent pl-3">
                {l}
              </li>
            ))}
          </ul>
        </div>

        <div className="panel p-5">
          <h2 className="text-2xl">Subvenciones</h2>
          <p className="text-sm text-muted-foreground">
            Se solicitan una vez por temporada según los eventos organizados.
          </p>
          <ul className="mt-3 space-y-2">
            {GRANTS.map((g) => {
              const claimed = club.grantsClaimed.includes(g.id);
              const ready = club.eventsHeld >= g.events;
              return (
                <li key={g.id} className="rounded-md border border-border bg-background/40 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm">{g.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {g.scope} · {g.events} eventos · {g.detail}
                      </p>
                    </div>
                    <button
                      onClick={() => claimGrant(g.id)}
                      disabled={claimed || !ready}
                      className="shrink-0 rounded-md border border-border px-3 py-1.5 text-sm hover:bg-secondary disabled:opacity-40"
                    >
                      {claimed ? "Concedida" : ready ? `Cobrar ${eur(g.reward)}` : `${club.eventsHeld}/${g.events}`}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
}
