import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { GameLayout } from "@/components/game/Layout";
import { Interior } from "@/components/game/Interior";
import { useGame, useUserTeam } from "@/game/store";
import {
  TIERS,
  tierOf,
  START_TIER,
  divisionName,
  stateDivisionName,
  filialDivisionLabel,
  FILIAL_LETTERS,
  FILIAL_SQUAD_SLOTS,
  FILIAL_UPKEEP,
  FILIAL_YOUTH_SLOTS,
  YOUTH_DIVISION_NAME,
  nextFilialCost,
  squadLimit,
  youthLimit,
} from "@/game/engine";

export const Route = createFileRoute("/categorias")({
  head: () => ({
    meta: [
      { title: "Categorías y filiales — Interclubs Manager 26" },
      {
        name: "description",
        content:
          "Escalera de categorías del ajedrez por equipos: provinciales, autonómicas y las dos divisiones nacionales, con ascensos, descensos y equipos filiales B, C y D.",
      },
      { property: "og:title", content: "Categorías y filiales" },
      { property: "og:description", content: "Asciende desde Segunda Provincial hasta Primera División." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <GameLayout>
      <Interior id="pabellon" active="/categorias" />
      <Categories />
    </GameLayout>
  ),
});

const eur = (n: number) => `${n.toLocaleString("es-ES")} €`;

function Categories() {
  const { state, buyFilial } = useGame();
  const team = useUserTeam();
  const [msg, setMsg] = useState<string | null>(null);
  if (!state || !team) return null;

  const cost = nextFilialCost(state);
  const nextLetter = FILIAL_LETTERS[state.filiales.length];

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="panel p-4 lg:col-span-2">
        <h1 className="text-3xl leading-none">Categorías</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Se empieza en {tierOf(START_TIER).divisions.at(-1)!.name}. Ascienden los dos primeros y descienden los dos
          últimos de cada categoría. Ganar la última categoría de una escalera te sube a la siguiente: de la liga
          valenciana al <strong>Campeonato de España</strong>, y de ahí a Europa, al Mundial y a la Superliga.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="rounded border border-border px-2 py-0.5 text-xs uppercase tracking-widest">Escalera actual</span>
          <strong>{tierOf((state.tier ?? START_TIER) as never).name}</strong>
          <span className="text-muted-foreground">·</span>
          <span>{stateDivisionName(state)}</span>
        </div>
        <ul className="mt-4 space-y-1">
          {tierOf((state.tier ?? START_TIER) as never).divisions.map((_, i) => i).reverse().map((i) => {
            const d = tierOf((state.tier ?? START_TIER) as never).divisions[i]!;
            return (
            <li
              key={d.name}
              className={`flex flex-wrap items-center gap-3 rounded-md border border-border px-3 py-2 text-sm ${
                i === state.division ? "bg-secondary/70 text-primary" : "bg-background/40"
              }`}
            >
              <span className="font-display text-lg leading-none">{i + 1}º</span>
              <span className="font-semibold">{d.name}</span>
              <span className="text-xs uppercase tracking-widest text-muted-foreground">
                {tierOf((state.tier ?? START_TIER) as never).scope}
              </span>
              <span className="ml-auto text-xs text-muted-foreground">Premio hasta {eur(d.prize)}</span>
              {state.filiales
                .filter((f) => f.division === i && (f.tier ?? state.tier) === (state.tier ?? "valenciana"))
                .map((f) => (
                  <span key={f.id} className="rounded border border-border px-2 py-0.5 text-[11px]">
                    {team.short} {f.letter}
                  </span>
                ))}
              {i === state.division && <span className="text-xs font-semibold">Tu equipo</span>}
            </li>
            );
          })}
          <li className="flex items-center gap-3 rounded-md border border-dashed border-border px-3 py-2 text-sm text-muted-foreground">
            <span className="font-display text-lg leading-none">—</span>
            <span>{YOUTH_DIVISION_NAME}</span>
            <span className="ml-auto text-xs">Liga de canteras</span>
          </li>
        </ul>

        <h2 className="mt-6 text-2xl">Palmarés</h2>
        {state.palmares.length === 0 ? (
          <p className="mt-1 text-sm text-muted-foreground">Aún no has cerrado ninguna temporada.</p>
        ) : (
          <ul className="mt-2 space-y-1 text-sm">
            {state.palmares.map((p) => (
              <li key={p.season} className="rounded-md border border-border bg-background/40 px-3 py-2">
                {p.season} · {p.divisionName ?? divisionName(p.division ?? state.division)} · {p.position}º con{" "}
                {p.points} pts
                {p.movement ? ` · ${p.movement}` : ""}
              </li>
            ))}
          </ul>
        )}
      </section>

      <aside className="panel p-4">
        <h2 className="text-2xl">Filiales</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Cada filial (B, C, D) juega en una categoría inferior, amplía la plantilla en {FILIAL_SQUAD_SLOTS} plazas y la
          cantera en {FILIAL_YOUTH_SLOTS}, y cuesta {eur(FILIAL_UPKEEP)} por jornada de mantenimiento.
        </p>
        <p className="mt-3 text-sm">
          Plantilla {team.players.length}/{squadLimit(state)} · cantera {team.youth.length}/{youthLimit(state)}
        </p>
        <p className="text-sm text-muted-foreground">Presupuesto: {eur(team.budget)}</p>

        <ul className="mt-3 space-y-2 text-sm">
          {state.filiales.map((f) => (
            <li key={f.id} className="rounded-md border border-border bg-background/40 p-2">
              <div className="font-semibold">
                {team.name} {f.letter}
              </div>
              <div className="text-xs text-muted-foreground">
                {filialDivisionLabel(state, f)} · {f.played} PJ · {f.won}G {f.drawn}E {f.lost}P · {f.pts} pts
              </div>
              <Link to="/liga-filiales" className="text-xs text-primary underline">
                Ver su liga →
              </Link>
            </li>
          ))}
          {state.filiales.length === 0 && (
            <li className="text-sm text-muted-foreground">Todavía no tienes equipos filiales.</li>
          )}
        </ul>

        {cost !== null ? (
          <button
            onClick={() => setMsg(buyFilial().message)}
            disabled={team.budget < cost}
            className="gold-button mt-4 w-full rounded-md px-3 py-2 font-semibold disabled:opacity-40"
          >
            Inscribir equipo {nextLetter} · {eur(cost)}
          </button>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">Ya tienes los equipos B, C y D inscritos.</p>
        )}
        {msg && <p className="mt-2 text-xs text-muted-foreground">{msg}</p>}
      </aside>
    </div>
  );
}
