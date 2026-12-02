import { useState } from "react";
import { useGame } from "@/game/store";
import { hireCost, renewCost, type StaffCandidate } from "@/game/staff";
import { latestBargain } from "@/game/bargaining";
import { staffClause, type RivalStaff } from "@/game/staffManagement";

export function StaffContract({
  candidate: c,
  renewal = false,
  rival,
}: {
  candidate: StaffCandidate;
  renewal?: boolean;
  rival?: RivalStaff | undefined;
}) {
  const { state, hireStaff, renewStaff, fireStaff } = useGame();
  const initialYears = Math.min(5, 70 - c.age, Math.max(2, state?.staffContracts[c.role] ?? 1));
  const [years, setYears] = useState(Math.max(1, initialYears));
  const [wage, setWage] = useState(renewal ? Math.ceil(c.wage * (1 + c.renewPct / 100)) : c.wage);
  const [fee, setFee] = useState(
    renewal ? renewCost(c, Math.max(1, initialYears)) : hireCost(c, Math.max(1, initialYears)),
  );
  const [message, setMessage] = useState("");
  if (!state) return null;
  const b = latestBargain(state, renewal ? "staff-renew" : "staff-hire", c.id);
  const blocked = b?.status === "accepted" || b?.status === "closed";
  const origin = rival && state.teams.find((t) => t.id === rival.clubId);
  return (
    <article className="parchment-card min-w-0 p-4" aria-label={`Contrato de ${c.name}`}>
      <div className="flex gap-3">
        <img
          src={c.photo}
          alt=""
          width={64}
          height={64}
          className="h-16 w-16 rounded object-cover"
          loading="lazy"
        />
        <div>
          <h3 className="text-xl">{c.name}</h3>
          <p className="text-sm">
            Nivel {c.quality} · {c.age} años
          </p>
          <p className="text-xs">{c.detail}</p>
        </div>
      </div>
      <p className="my-2 text-sm">
        {renewal
          ? `En tu club · ${state.staffContracts[c.role] ?? 0} temporada(s) restante(s)`
          : origin
            ? `Empleado de ${origin.name} · ${rival!.years} temporada(s) restante(s)`
            : "Libre en el mercado semanal"}
      </p>
      <p className="text-xs">
        Sueldo actual/referencia: {c.wage.toLocaleString("es-ES")} €/jornada. Jubilación a los 70
        años.{renewal && ` Al renovar pide al menos un ${c.renewPct}% más de sueldo.`}
      </p>
      {rival && (
        <p className="my-2 font-semibold">
          Cláusula fija al club de origen: {staffClause(rival).toLocaleString("es-ES")} € (además de
          la prima).
        </p>
      )}
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <label className="text-xs">
          Sueldo / jornada (€)
          <input
            className="mt-1 w-full rounded border border-border bg-background/60 p-2"
            type="number"
            min={100}
            step={10}
            value={wage}
            onChange={(e) => setWage(Number(e.target.value))}
          />
        </label>
        <label className="text-xs">
          Duración total (años)
          <input
            className="mt-1 w-full rounded border border-border bg-background/60 p-2"
            type="number"
            min={1}
            max={Math.min(5, 70 - c.age)}
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
          />
        </label>
        <label className="text-xs">
          Prima negociable (€)
          <input
            className="mt-1 w-full rounded border border-border bg-background/60 p-2"
            type="number"
            min={0}
            step={100}
            value={fee}
            onChange={(e) => setFee(Number(e.target.value))}
          />
        </label>
      </div>
      <p className="mt-2 text-xs">
        La renovación sustituye la duración restante, no la suma. Hasta tres propuestas esta semana.
        Se comprueba prima, cláusula y compromiso anual de toda la plantilla y técnicos.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          className="wood-sign px-3 py-2 disabled:opacity-40"
          disabled={blocked}
          onClick={() =>
            setMessage(
              (renewal
                ? renewStaff(c.role, years, { wage, years, fee })
                : hireStaff(c.id, years, { wage, years, fee })
              ).message,
            )
          }
        >
          {renewal ? "Proponer renovación" : "Proponer incorporación"}
        </button>
        {renewal && (
          <button
            className="wood-sign px-3 py-2"
            onClick={() => {
              if (
                window.confirm(
                  `¿Despedir a ${c.name}? Perderás sus efectos y el puesto quedará vacío.`,
                )
              )
                fireStaff(c.role);
            }}
          >
            Despedir
          </button>
        )}
      </div>
      {b?.status === "counter" && (
        <div className="mt-3 rounded border border-current/30 p-2">
          <p className="text-sm">{b.message}</p>
          <button
            className="wood-sign mt-2 px-3 py-2"
            onClick={() => {
              setWage(b.counter.salary);
              setYears(b.counter.years);
              setFee(b.counter.fee ?? 0);
            }}
          >
            Usar condiciones solicitadas
          </button>
        </div>
      )}
      {(message || b?.message) && (
        <p role="status" className="mt-3 text-sm">
          {message || b?.message}
        </p>
      )}
    </article>
  );
}
