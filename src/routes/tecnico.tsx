import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { GameLayout } from "@/components/game/Layout";
import { Interior } from "@/components/game/Interior";
import { useGame, useUserTeam } from "@/game/store";
import {
  STAFF_ROLES,
  autoTrainingCost,
  candidatesFor,
  filialMinRankLabel,
  hireCost,
  hired,
  renewCost,
  type StaffRole,
} from "@/game/staff";
import { staffEffectsSummary } from "@/game/staff";

export const Route = createFileRoute("/tecnico")({
  head: () => ({
    meta: [
      { title: "Departamento técnico — Interclubs Manager 26" },
      {
        name: "description",
        content:
          "Ficha entrenadores, director deportivo, marketing, redes sociales, psicólogo y médico para hacer crecer a tu club de ajedrez.",
      },
      { property: "og:title", content: "Departamento técnico — Interclubs Manager 26" },
      { property: "og:description", content: "Cuerpo técnico completo: cada ficha mejora una parcela del club." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <GameLayout>
      <Interior id="taberna" active="/tecnico" />
      <Staff />
    </GameLayout>
  ),
});

const eur = (n: number) => `${n.toLocaleString("es-ES")} €`;
const YEARS = [1, 2, 3, 4, 5];

function Staff() {
  const { state, hireStaff, renewStaff, fireStaff, toggleAutoTraining } = useGame();
  const team = useUserTeam();
  const [msg, setMsg] = useState<string | null>(null);
  const [hireYears, setHireYears] = useState<Record<string, number>>({});
  const [renewYears, setRenewYears] = useState<Record<string, number>>({});
  if (!state || !team) return null;

  return (
    <div>
      <h1 className="text-4xl leading-none">Departamento técnico</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Presupuesto {eur(team.budget)} · la cartera de técnicos se renueva cada jornada con nuevos nombres y precios ·
        cada técnico cobra una ficha de entrada y un sueldo por jornada.
      </p>

      {/* Lo que aporta ahora mismo el cuerpo técnico */}
      <div className="parchment-card mt-4 p-4">
        <h2 className="text-xl leading-none">Lo que aporta tu cuerpo técnico</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Los técnicos empujan el entrenamiento, la forma, la moral y la recuperación de la plantilla. Sin técnico en un
          puesto, ese efecto es 0.
        </p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {staffEffectsSummary(state).map((e) => {
            const tech = hired(state, e.role);
            return (
              <li key={e.label} className="rounded-md border border-border bg-background/50 px-3 py-2 text-sm">
                <span className="block text-[11px] uppercase tracking-widest text-muted-foreground">{e.label}</span>
                <strong className="font-display text-lg">{e.value}</strong>
                <span className="ml-2 text-xs text-muted-foreground">
                  {tech ? `${tech.name} (calidad ${tech.quality})` : "sin cubrir"}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="parchment-card mt-4 flex flex-wrap items-center gap-3 p-4">
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl leading-tight">Entrenamiento automático</p>
          <p className="text-xs opacity-80">
            {hired(state, "primer")
              ? `El entrenador reparte los entrenos cada jornada por ${eur(autoTrainingCost(state))}. Cuanto mejor sea, más barato y más efectivo.`
              : "Necesitas un entrenador del primer equipo para activarlo."}
          </p>
        </div>
        <button
          onClick={toggleAutoTraining}
          disabled={!hired(state, "primer")}
          className="wood-sign px-4 py-2 font-display text-lg tracking-wide brass-text disabled:opacity-40"
        >
          {state.autoTraining ? "DESACTIVAR" : "ACTIVAR"}
        </button>
      </div>

      {msg && <p className="mt-3 text-xs text-muted-foreground">{msg}</p>}

      <div className="mt-6 space-y-6">
        {STAFF_ROLES.map((role) => {
          const current = hired(state, role.id as StaffRole);
          return (
            <section key={role.id}>
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-current/30 pb-1">
                <h2 className="font-display text-2xl leading-none">{role.label}</h2>
                <span className="text-xs opacity-75">{role.effect}</span>
              </div>
              {role.id.startsWith("filial") && (
                <p className="mt-1 text-xs opacity-75">
                  Alineables: del {filialMinRankLabel(role.id.replace("filial", ""))} del ranking Elo hacia abajo, entre
                  los que no juegan en el equipo A.
                </p>
              )}
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {current && (
                  <div className="parchment-card flex gap-3 p-3 ring-2 ring-primary">
                    <img
                      src={current.photo}
                      alt={`Retrato de ${current.name}`}
                      loading="lazy"
                      width={512}
                      height={512}
                      className="h-20 w-20 shrink-0 rounded-md object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-lg leading-tight">{current.name}</p>
                      <p className="text-xs opacity-80">{current.detail}</p>
                      <p className="mt-1 text-xs">
                        Nivel <span className="font-display text-base">{current.quality}</span> · {current.age} años ·{" "}
                        {eur(current.wage)}/jornada
                      </p>
                      <p className="text-xs opacity-75">
                        Contrato: {state.staffContracts?.[role.id] ?? 0}{" "}
                        {(state.staffContracts?.[role.id] ?? 0) === 1 ? "año" : "años"} restante
                        {(state.staffContracts?.[role.id] ?? 0) === 1 ? "" : "s"}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <label className="text-xs">
                          Años
                          <select
                            value={renewYears[role.id] ?? 2}
                            onChange={(e) => setRenewYears((y) => ({ ...y, [role.id]: Number(e.target.value) }))}
                            className="ml-1 rounded-md border border-border bg-background/60 px-1.5 py-0.5 text-xs"
                          >
                            {YEARS.map((n) => (
                              <option key={n} value={n}>
                                {n}
                              </option>
                            ))}
                          </select>
                        </label>
                        <button
                          onClick={() => setMsg(renewStaff(role.id as StaffRole, renewYears[role.id] ?? 2).message)}
                          disabled={team.budget < renewCost(current, renewYears[role.id] ?? 2)}
                          className="wood-sign px-3 py-1 text-xs font-semibold brass-text disabled:opacity-40"
                        >
                          Renovar +{current.renewPct}% ({eur(renewCost(current, renewYears[role.id] ?? 2))})
                        </button>
                        <button
                          onClick={() => fireStaff(role.id as StaffRole)}
                          className="wood-sign rounded-md px-3 py-1 text-xs font-semibold brass-text"
                        >
                          Despedir
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                {candidatesFor(state, role.id as StaffRole)
                  .filter((c) => c.id !== current?.id)
                  .map((c) => {
                    const y = hireYears[c.id] ?? 2;
                    const cost = hireCost(c, y);
                    return (
                      <div key={c.id} className="parchment-card flex gap-3 p-3">
                        <img
                          src={c.photo}
                          alt={`Retrato de ${c.name}`}
                          loading="lazy"
                          width={512}
                          height={512}
                          className="h-20 w-20 shrink-0 rounded-md object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-lg leading-tight">{c.name}</p>
                          <p className="text-xs opacity-80">{c.detail}</p>
                          <p className="mt-1 text-xs">
                            Nivel <span className="font-display text-base">{c.quality}</span> · {c.age} años · ficha{" "}
                            {eur(cost)} · {eur(c.wage)}/jornada
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <label className="text-xs">
                              Años
                              <select
                                value={y}
                                onChange={(e) => setHireYears((v) => ({ ...v, [c.id]: Number(e.target.value) }))}
                                className="ml-1 rounded-md border border-border bg-background/60 px-1.5 py-0.5 text-xs"
                              >
                                {YEARS.map((n) => (
                                  <option key={n} value={n}>
                                    {n}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <button
                              onClick={() => setMsg(hireStaff(c.id, y).message)}
                              disabled={team.budget < cost}
                              className="gold-button rounded-md px-3 py-1 text-xs font-semibold disabled:opacity-40"
                            >
                              Fichar
                            </button>
                            {y > 1 && <span className="text-xs opacity-60">cada año extra sube un 22% la ficha</span>}
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
