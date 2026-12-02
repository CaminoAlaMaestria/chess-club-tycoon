import { latestBargain } from "@/game/bargaining";
import { useState } from "react";
import { useGame } from "@/game/store";
import type { Player } from "@/game/types";
import { annualPay, lifeLabel, lifeOf, type OutsideOffer } from "@/game/life";

export function ContractForm({
  player,
  offer,
  signing = false,
}: {
  player: Player;
  offer?: OutsideOffer | undefined;
  signing?: boolean;
}) {
  const { state, negotiateOffer, renewPlayer, signPlayer } = useGame();
  const [salary, setSalary] = useState(player.salary);
  const [years, setYears] = useState(Math.max(2, player.contractYears));
  const [teachingPay, setTeachingPay] = useState(lifeOf(player).benefits.teachingPay);
  const [flexibleSchedule, setFlexibleSchedule] = useState(
    lifeOf(player).benefits.flexibleSchedule,
  );
  const [message, setMessage] = useState("");
  const bargain = state
    ? latestBargain(
        state,
        signing ? "player-hire" : offer ? "player-retain" : "player-renew",
        offer?.id ?? player.id,
      )
    : undefined;
  const blocked =
    bargain?.status === "closed" || bargain?.status === "accepted" || !!offer?.attempted;
  const target = state?.teams.find((t) => t.id === offer?.clubId);
  const club = state?.teams.find((t) => t.isUser);
  const commitment =
    (club?.players.filter((p) => p.id !== player.id).reduce((sum, p) => sum + annualPay(p), 0) ??
      0) +
    salary +
    teachingPay;
  const submit = () => {
    const proposal = { salary, years, teachingPay, flexibleSchedule };
    const result = signing
      ? signPlayer(player.id, years, proposal)
      : offer
        ? negotiateOffer(offer.id, proposal)
        : renewPlayer(player.id, proposal);
    setMessage(result.message);
  };
  return (
    <details className="rounded border border-border p-3" open={offer ? true : undefined}>
      <summary className="cursor-pointer font-semibold">
        {player.name} ·{" "}
        {signing
          ? "Negociar incorporación"
          : offer
            ? "Oferta de otro club"
            : "Contrato y condiciones"}
      </summary>
      <p className="mt-2 text-xs text-muted-foreground">{lifeLabel(player)}</p>
      <p className="mt-2 text-sm">
        Actual: {player.salary.toLocaleString("es-ES")} €/temporada · {player.contractYears} año(s)
        de contrato.
      </p>
      {offer && (
        <p className="my-2 rounded bg-secondary p-2 text-sm">
          {target?.name ?? "Otro club"} ofrece {offer.salary.toLocaleString("es-ES")} €/temporada
          durante {offer.years} años, docencia {offer.teachingPay.toLocaleString("es-ES")} € y{" "}
          {offer.flexibleSchedule ? "flexibilidad familiar" : "horario habitual"}. Motivo:{" "}
          {offer.reason}. Decide antes de terminar J{offer.deadline % 100}. Si no alcanza un acuerdo
          contigo, puede marcharse.
        </p>
      )}
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <label className="text-sm">
          Sueldo anual (€)
          <input
            className="mt-1 w-full rounded border border-border bg-background p-2"
            type="number"
            min={100}
            step="100"
            value={salary}
            onChange={(e) => setSalary(Number(e.target.value))}
          />
        </label>
        <label className="text-sm">
          Duración (años)
          <input
            className="mt-1 w-full rounded border border-border bg-background p-2"
            type="number"
            min="1"
            max="5"
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
          />
        </label>
        <label className="text-sm">
          Clases en el colegio (€/año)
          <input
            className="mt-1 w-full rounded border border-border bg-background p-2"
            type="number"
            min="0"
            max="50000"
            step="500"
            value={teachingPay}
            onChange={(e) => setTeachingPay(Number(e.target.value))}
          />
        </label>
      </div>
      <label className="mt-3 flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={flexibleSchedule}
          onChange={(e) => setFlexibleSchedule(e.target.checked)}
        />
        Flexibilidad horaria para conciliar con pareja y familia
      </label>
      <p className="mt-2 text-xs text-muted-foreground">
        Compromiso anual de plantilla: {Math.round(commitment).toLocaleString("es-ES")} € /
        presupuesto {club?.budget.toLocaleString("es-ES")} €. Hay dos plazas de docencia; dar clases
        añade carga de trabajo.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          className="wood-sign px-3 py-2 disabled:opacity-40"
          disabled={blocked}
          onClick={submit}
        >
          {signing ? "Proponer contrato" : offer ? "Presentar contraoferta" : "Negociar renovación"}
        </button>
        {offer && (
          <button
            className="rounded border border-border px-3 py-2"
            onClick={() => {
              if (
                window.confirm(
                  `¿Permitir que ${player.name} cambie de club? Podrías quedarte sin suficientes jugadores para el encuentro.`,
                )
              )
                setMessage(negotiateOffer(offer.id, "release").message);
            }}
          >
            Permitir la salida
          </button>
        )}
      </div>
      {bargain?.status === "counter" && (
        <div className="mt-3 rounded border border-border p-3">
          <p className="text-sm">{bargain.message}</p>
          <button
            type="button"
            className="wood-sign mt-2 px-3 py-2"
            onClick={() => {
              setSalary(bargain.counter.salary);
              setYears(bargain.counter.years);
              setTeachingPay(bargain.counter.teachingPay);
              setFlexibleSchedule(bargain.counter.flexibleSchedule);
            }}
          >
            Usar condiciones solicitadas
          </button>
        </div>
      )}
      {!message && bargain && bargain.status !== "counter" && (
        <p role="status" className="mt-2">
          {bargain.message}
        </p>
      )}
      <p className="mt-2 text-xs opacity-75">
        Hasta tres propuestas por negociación. Las contraofertas se conservan al recargar.
        Renovación firmada: una por temporada; si no hay acuerdo, podrás volver a tratarla otra
        semana.
      </p>
      {message && (
        <p role="status" className="mt-2 text-sm">
          {message}
        </p>
      )}
    </details>
  );
}
export function ClubLifePanel() {
  const { state } = useGame();
  if (!state) return null;
  const club = state.teams.find((t) => t.isUser)!;
  const offers = state.outsideOffers?.filter((o) => o.status === "pending") ?? [];
  const ids = new Set(club.players.map((p) => p.id));
  return (
    <section className="panel my-6 p-4" aria-labelledby="club-life-title">
      <h2 id="club-life-title" className="text-3xl">
        Vida del club y contratos
      </h2>
      <p className="my-2 text-sm text-muted-foreground">
        La salud, las relaciones y la convivencia afectan temporalmente al rendimiento, no al Elo
        permanente. Los sucesos son ficticios y aparecen al terminar jornadas.
      </p>
      {offers.length > 0 && (
        <p role="status" className="mb-3 font-semibold">
          Tienes {offers.length} negociación(es) pendiente(s).
        </p>
      )}
      <div className="space-y-3">
        {club.players.map((p) => {
          const offer = offers.find((o) => o.playerId === p.id);
          return <ContractForm key={offer?.id ?? p.id} player={p} offer={offer} />;
        })}
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer">Diario personal del club</summary>
        <ul className="mt-2 space-y-2 text-sm">
          {(state.lifeLog ?? [])
            .filter((e) => ids.has(e.playerId))
            .slice(0, 20)
            .map((e) => (
              <li key={e.id}>
                T{e.season} · J{e.round}: {e.text}
              </li>
            ))}
        </ul>
        {!state.lifeLog?.length && (
          <p className="mt-2 text-sm">Todavía no hay acontecimientos personales.</p>
        )}
      </details>
      <p className="mt-3 text-xs text-muted-foreground">
        Piezas Chessnut de Alexis Luengas, Apache-2.0. Conjunto disponible en Lichess; sin
        afiliación con Lichess.
      </p>
    </section>
  );
}
