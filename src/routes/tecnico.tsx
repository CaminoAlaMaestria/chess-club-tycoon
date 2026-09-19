import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { GameLayout } from "@/components/game/Layout";
import { useGame, useUserTeam } from "@/game/store";
import {
  STAFF_ROLES,
  autoTrainingCost,
  candidatesFor,
  filialMinRankLabel,
  hired,
  type StaffRole,
} from "@/game/staff";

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
      <Staff />
    </GameLayout>
  ),
});

const eur = (n: number) => `${n.toLocaleString("es-ES")} €`;

function Staff() {
  const { state, hireStaff, fireStaff, toggleAutoTraining } = useGame();
  const team = useUserTeam();
  const [msg, setMsg] = useState<string | null>(null);
  const [years, setYears] = useState<Record<string, number>>({});
  if (!state || !team) return null;

  return (
    <div>
      <h1 className="text-4xl leading-none">Departamento técnico</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Presupuesto {eur(team.budget)} · cada técnico cobra una ficha de entrada y un sueldo por jornada.
      </p>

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
                {candidatesFor(role.id as StaffRole).map((c) => {
                  const isHired = current?.id === c.id;
                  return (
                    <div
                      key={c.id}
                      className={`parchment-card flex gap-3 p-3 ${isHired ? "ring-2 ring-primary" : ""}`}
                    >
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
                          Nivel <span className="font-display text-base">{c.quality}</span> · ficha {eur(c.hire)} ·{" "}
                          {eur(c.wage)}/jornada
                        </p>
                        <div className="mt-2 flex gap-2">
                          {isHired ? (
                            <>
                              <span className="self-center text-xs">
                                Contrato: {state.staffContracts?.[role.id] ?? 1}{" "}
                                {(state.staffContracts?.[role.id] ?? 1) === 1 ? "año" : "años"}
                              </span>
                            <button
                              onClick={() => fireStaff(role.id as StaffRole)}
                              className="rounded-md border border-border px-3 py-1 text-xs font-semibold"
                            >
                              Despedir
                            </button>
                            </>
                          ) : (
                            <>
                            <label className="self-center text-xs">
                              Años
                              <select
                                value={years[c.id] ?? 2}
                                onChange={(e) => setYears((y) => ({ ...y, [c.id]: Number(e.target.value) }))}
                                className="ml-1 rounded-md border border-border bg-background/60 px-1.5 py-0.5 text-xs"
                              >
                                {[1, 2, 3, 4, 5].map((n) => (
                                  <option key={n} value={n}>
                                    {n}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <button
                              onClick={() => setMsg(hireStaff(c.id, years[c.id] ?? 2).message)}
                              disabled={team.budget < c.hire}
                              className="rounded-md bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground disabled:opacity-40"
                            >
                              Fichar
                            </button>
                            </>
                          )}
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
