import type { GameState, Player } from "./types";
import {
  annualPay,
  lifeOf,
  migrateLife,
  offerUtility,
  respondToOffer,
  renewPlayerContract,
  type ContractProposal,
} from "./life";
import {
  bargainId,
  bargainMessage,
  latestBargain,
  saveBargain,
  validTerms,
  MAX_BARGAIN_ATTEMPTS,
  type Bargain,
} from "./bargaining";
import { staffWages } from "./staff";

export function negotiatePlayer(
  s0: GameState,
  targetId: string,
  kind: "player-hire" | "player-renew" | "player-retain",
  p: ContractProposal,
  fee = 0,
  squadMax = 99,
) {
  const fail = (message: string) => ({ state: s0, ok: false, message });
  const club = s0.teams.find((t) => t.isUser)!;
  const offer =
    kind === "player-retain"
      ? s0.outsideOffers?.find((o) => o.id === targetId && o.status === "pending")
      : undefined;
  const playerId = offer?.playerId ?? targetId;
  const player =
    kind === "player-hire"
      ? s0.market.find((x) => x.id === playerId)
      : club.players.find((x) => x.id === playerId);
  if (!player || (kind === "player-retain" && !offer))
    return fail("El jugador o la oferta ya no está disponible.");
  if (!validTerms(p) || !Number.isFinite(fee) || fee < 0)
    return fail(
      "Condiciones inválidas: sueldo desde 100 €, de 1 a 5 años y docencia de 0 a 50.000 €.",
    );
  if (
    kind === "player-retain" &&
    (offer!.deadline < s0.season * 100 + s0.round || offer!.attempted)
  )
    return fail("La negociación externa ya está cerrada o ha vencido.");
  if (
    kind === "player-renew" &&
    s0.outsideOffers?.some((o) => o.playerId === player.id && o.status === "pending")
  )
    return fail("Responde primero a la oferta del otro club.");
  if (kind === "player-hire" && club.players.length >= squadMax)
    return fail("No hay plazas en la plantilla.");
  if (kind !== "player-hire" && p.years < player.contractYears)
    return fail("No puedes acortar el contrato vigente al renovarlo.");
  if (
    p.teachingPay > 0 &&
    club.players.filter((x) => x.id !== player.id && lifeOf(x).benefits.teachingPay > 0).length >= 2
  )
    return fail("Las dos plazas remuneradas de docencia están ocupadas.");
  const annual =
    club.players.filter((x) => x.id !== player.id).reduce((sum, x) => sum + annualPay(x), 0) +
    p.salary +
    p.teachingPay +
    staffWages(s0) * 14;
  if (fee + annual > club.budget)
    return fail("Presupuesto insuficiente: ficha y compromiso anual de jugadores y técnicos.");
  const prev = latestBargain(s0, kind, targetId);
  if (prev?.status === "accepted") return fail("Este contrato ya se ha firmado esta temporada.");
  if (prev?.status === "closed")
    return fail("Negociación cerrada: has agotado las tres propuestas.");
  const minYears = kind === "player-hire" ? 2 : Math.max(2, player.contractYears);
  const base: ContractProposal = {
    salary: Math.ceil(player.salary * (kind === "player-hire" ? 1.1 : 1.08)),
    years: Math.min(5, minYears),
    ...lifeOf(player).benefits,
  };
  // When retaining, the reservation utility must also beat the rival's package.
  const floor = Math.max(
    offerUtility(player, base, false),
    offer ? offerUtility(player, offer, false) - 7 - player.morale * 0.04 : -Infinity,
  );
  let demand: ContractProposal = prev?.counter
    ? { ...prev.counter }
    : { ...base, salary: Math.ceil(base.salary * 1.08) };
  if (offer && !prev) {
    demand = { ...offer, years: Math.max(offer.years, player.contractYears) };
    // Leave a genuine bargaining margin above the competing package.
    demand.salary = Math.ceil(demand.salary * 1.06);
    if (
      demand.teachingPay > 0 &&
      club.players.filter((x) => x.id !== player.id && lifeOf(x).benefits.teachingPay > 0).length >=
        2
    ) {
      demand.salary += demand.teachingPay;
      demand.teachingPay = 0;
    }
  }
  // Ensure the displayed counteroffer meets the reservation utility, even if benefits differ.
  while (offerUtility(player, demand, false) < floor && demand.salary < 1e8)
    demand.salary = Math.ceil(demand.salary * 1.05);
  const accepted =
    offerUtility(player, p, false) + 1e-8 >= Math.max(floor, offerUtility(player, demand, false)) &&
    (kind === "player-hire" || p.salary >= player.salary);
  const attempts = (prev?.attempts ?? 0) + 1;
  const closed = !accepted && attempts >= MAX_BARGAIN_ATTEMPTS;
  const counter = { ...demand, salary: Math.max(base.salary, Math.ceil(demand.salary * 0.98)) };
  while (offerUtility(player, counter, false) < floor && counter.salary < 1e8)
    counter.salary = Math.ceil(counter.salary * 1.01);
  const message = accepted
    ? `${player.name} acepta las condiciones.`
    : closed
      ? `${player.name} cierra esta negociación tras tres propuestas.`
      : `${player.name} contraoferta: ${bargainMessage(counter)} Quedan ${MAX_BARGAIN_ATTEMPTS - attempts} propuestas.`;
  let s = migrateLife(structuredClone(s0));
  if (accepted) {
    if (kind === "player-retain") {
      const result = respondToOffer(s, targetId, p);
      if (!result.ok) return fail(result.message);
      s = result.state;
    } else if (kind === "player-renew") {
      const result = renewPlayerContract(s, player.id, p);
      if (!result.ok) return fail(result.message);
      s = result.state;
    } else {
      const team = s.teams.find((t) => t.isUser)!;
      const signed: Player = {
        ...structuredClone(player),
        salary: Math.round(p.salary),
        contractYears: p.years,
        life: {
          ...lifeOf(player),
          benefits: {
            teachingPay: Math.round(p.teachingPay),
            flexibleSchedule: p.flexibleSchedule,
          },
        },
      };
      team.players.push(signed);
      team.budget -= fee;
      s.market = s.market.filter((x) => x.id !== player.id);
      s.training[player.id] = "medioJuego";
      s.news.unshift(
        `${player.name} firma ${p.years} año(s) tras negociar: ${bargainMessage(p)} Ficha de incorporación: ${fee} €.`,
      );
    }
  }
  const b: Bargain = {
    id: kind === "player-retain" ? `retain:${targetId}` : bargainId(s, kind, targetId),
    targetId,
    season: s.season,
    week: s.round,
    kind,
    attempts,
    status: accepted ? "accepted" : closed ? "closed" : "counter",
    counter,
    message,
  };
  saveBargain(s, b);
  s.news = s.news.slice(0, 25);
  return { state: s, ok: accepted, message };
}
