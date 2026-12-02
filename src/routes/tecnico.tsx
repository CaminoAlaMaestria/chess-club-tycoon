import { createFileRoute } from "@tanstack/react-router";
import { GameLayout } from "@/components/game/Layout";
import { Interior } from "@/components/game/Interior";
import { StaffContract } from "@/components/game/StaffContract";
import { useGame, useUserTeam } from "@/game/store";
import {
  STAFF_ROLES,
  hired,
  candidatesFor,
  staffEffectsSummary,
  autoTrainingCost,
  filialMinRankLabel,
} from "@/game/staff";
import { scoutingLabel } from "@/game/scouting";

export const Route = createFileRoute("/tecnico")({
  head: () => ({
    meta: [
      { title: "Departamento técnico — Interclubs Manager 26" },
      {
        name: "description",
        content: "Contratos, renovaciones, secretaría técnica y mercado semanal de profesionales.",
      },
    ],
  }),
  component: () => (
    <GameLayout>
      <Interior id="taberna" active="/tecnico" />
      <Staff />
    </GameLayout>
  ),
});
function Staff() {
  const { state, toggleAutoTraining } = useGame();
  const club = useUserTeam();
  if (!state || !club) return null;
  return (
    <div>
      <h1 className="text-4xl">Departamento técnico</h1>
      <p className="mt-2 text-sm">
        Presupuesto {club.budget.toLocaleString("es-ES")} €. Nuevos técnicos cada semana de liga
        completada: 70 % nivel 42–59, 23 % nivel 60–74, 6,5 % nivel 75–89 y 0,5 % nivel 90–93. En
        una semana concreta la distribución puede variar.
      </p>
      <p className="mt-2 text-sm">
        Los contratos vencen al cambiar de temporada y los técnicos se jubilan a los 70 años.
        Renueva con antelación. También puedes negociar con empleados rivales pagando su cláusula,
        que no es negociable.
      </p>
      <section className="panel my-5 p-4">
        <h2 className="text-2xl">Lo que aporta tu cuerpo técnico</h2>
        <ul className="my-3 grid gap-2 sm:grid-cols-2">
          {staffEffectsSummary(state).map((e) => (
            <li key={e.label}>
              {e.label}: <strong>{e.value}</strong> · {hired(state, e.role)?.name ?? "Sin cubrir"}
            </li>
          ))}
        </ul>
        <p className="text-sm">
          Secretaría técnica: {scoutingLabel(state)} Consulta los informes en Preparar alineación,
          antes de jugar.
        </p>
        <button
          className="wood-sign mt-3 px-3 py-2 disabled:opacity-40"
          disabled={!hired(state, "primer")}
          onClick={toggleAutoTraining}
        >
          {state.autoTraining ? "Desactivar" : "Activar"} entrenamiento automático (
          {autoTrainingCost(state).toLocaleString("es-ES")} €/jornada)
        </button>
      </section>
      {STAFF_ROLES.map((role) => {
        const current = hired(state, role.id);
        const rivals = (state.rivalStaff ?? []).filter((x) => x.candidate.role === role.id);
        return (
          <section key={role.id} className="my-8">
            <h2 className="border-b border-border pb-2 text-2xl">{role.label}</h2>
            <p className="my-2 text-sm">{role.effect}</p>
            {role.id.startsWith("filial") && (
              <p className="mb-2 text-xs">
                Alineables desde el {filialMinRankLabel(role.id.replace("filial", ""))} del ranking,
                fuera del equipo A.
              </p>
            )}
            {current ? (
              <StaffContract key={current.id} candidate={current} renewal />
            ) : (
              <div className="grid gap-3 lg:grid-cols-2">
                {candidatesFor(state, role.id).map((c) => (
                  <StaffContract key={c.id} candidate={c} />
                ))}
              </div>
            )}
            {!current && (
              <details className="mt-3">
                <summary className="cursor-pointer font-semibold">
                  Buscar en otros clubes ({rivals.length}) · cláusula de rescisión
                </summary>
                <div className="mt-3 grid gap-3 lg:grid-cols-2">
                  {rivals.map((x) => (
                    <StaffContract key={x.candidate.id} candidate={x.candidate} rival={x} />
                  ))}
                </div>
              </details>
            )}
          </section>
        );
      })}
    </div>
  );
}
