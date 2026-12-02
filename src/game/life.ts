import type { GameState, Player, Team } from "./types";

export type Benefits = { teachingPay: number; flexibleSchedule: boolean };
export type PlayerLife = {
  illnessWeeks: number;
  mood: number;
  relationship: "single" | "partner" | "married" | "separated";
  conflictWith?: string;
  benefits: Benefits;
};
export type ContractProposal = Benefits & { salary: number; years: number };
export type OutsideOffer = ContractProposal & {
  id: string;
  playerId: string;
  clubId: string;
  reason: string;
  deadline: number;
  status: "pending" | "retained" | "left" | "cancelled";
  attempted?: boolean;
};
export type LifeEvent = {
  id: string;
  playerId: string;
  season: number;
  round: number;
  text: string;
};
export const LIFE_VERSION = 3;
export const TEACHING_SLOTS = 2;
export function hash(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
export function random(seed: number): () => number {
  let n = seed >>> 0;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
export function defaultLife(): PlayerLife {
  return {
    illnessWeeks: 0,
    mood: 0,
    relationship: "single",
    benefits: { teachingPay: 0, flexibleSchedule: false },
  };
}
export function lifeOf(p: Player): PlayerLife {
  return p.life ?? defaultLife();
}
export function available(p: Player): boolean {
  return lifeOf(p).illnessWeeks <= 0;
}
export function lifeRating(p: Player): number {
  const l = lifeOf(p);
  return l.mood * 2 - (l.conflictWith ? 12 : 0) - (l.illnessWeeks > 0 ? 200 : 0);
}
export function lifeLabel(p: Player): string {
  const l = lifeOf(p);
  return [
    l.illnessWeeks ? `Baja: ${l.illnessWeeks} jornada(s)` : "Disponible",
    `Ánimo personal ${l.mood >= 0 ? "+" : ""}${Math.round(l.mood)}`,
    l.conflictWith ? "Conflicto pendiente" : "",
    { single: "Sin pareja", partner: "En pareja", married: "Casado/a", separated: "Separado/a" }[
      l.relationship
    ],
  ]
    .filter(Boolean)
    .join(" · ");
}
export function annualPay(p: Player): number {
  return p.salary + lifeOf(p).benefits.teachingPay;
}
export function migrateLife(s: GameState): GameState {
  // Idempotent, no random events, no changes to ratings, results, budgets or existing contracts.
  s.teams.forEach((t) =>
    [...t.players, ...t.youth].forEach((p) => {
      p.life ??= defaultLife();
      p.life.benefits ??= { teachingPay: 0, flexibleSchedule: false };
    }),
  );
  s.outsideOffers ??= [];
  s.lifeLog ??= [];
  s.lifeSequence ??= s.lifeLog.length;
  s.saveVersion = Math.max(s.saveVersion ?? 0, LIFE_VERSION);
  return s;
}
export function matchLineup(team: Team, ids: string[] = []): Player[] {
  const pool = team.players.filter(available);
  const requested = [...new Set(ids)]
    .map((id) => pool.find((p) => p.id === id))
    .filter((p): p is Player => !!p);
  const rest = pool
    .filter((p) => !requested.includes(p))
    .sort(
      (a, b) => b.elo + lifeRating(b) - b.fatigue * 2 - (a.elo + lifeRating(a) - a.fatigue * 2),
    );
  return [...requested, ...rest].slice(0, 4);
}
export function offerUtility(p: Player, proposal: ContractProposal, staying: boolean): number {
  const h = hash(p.id);
  const money = 0.7 + (h % 5) * 0.15;
  const teaching = 0.7 + ((h >>> 4) % 5) * 0.25;
  const family = 0.7 + ((h >>> 8) % 5) * 0.25;
  return (
    Math.log(Math.max(100, proposal.salary + proposal.teachingPay)) * 30 * money +
    (proposal.teachingPay > 0 ? 15 * teaching : 0) +
    (proposal.flexibleSchedule ? 14 * family : 0) +
    Math.min(4, proposal.years) * 2 +
    (staying ? 7 + p.morale * 0.04 : 0)
  );
}
function log(s: GameState, p: Player, text: string): void {
  s.lifeSequence = (s.lifeSequence ?? 0) + 1;
  const event = {
    id: `${s.season}:${s.round}:${p.id}:${s.lifeSequence}`,
    playerId: p.id,
    season: s.season,
    round: s.round,
    text,
  };
  s.lifeLog = [event, ...(s.lifeLog ?? [])].slice(0, 100);
  s.news.unshift(text);
}
function transfer(s: GameState, offer: OutsideOffer): void {
  const club = s.teams.find((t) => t.isUser)!;
  const target = s.teams.find((t) => t.id === offer.clubId && !t.isUser);
  const p = club.players.find((p) => p.id === offer.playerId);
  if (!p || !target || target.players.length >= 10) {
    offer.status = "cancelled";
    return;
  }
  const fee = p.contractYears > 0 ? Math.max(1000, Math.round(p.salary * 1.5)) : 0;
  const wages =
    target.players.reduce((sum, q) => sum + annualPay(q), 0) + offer.salary + offer.teachingPay;
  if (target.budget < fee + wages) {
    offer.status = "cancelled";
    log(s, p, `La oferta por ${p.name} se retira: el club de destino no puede financiarla.`);
    return;
  }
  club.budget += fee;
  target.budget -= fee;
  club.players = club.players.filter((q) => q.id !== p.id);
  s.lineup = s.lineup.filter((id) => id !== p.id);
  delete s.training[p.id];
  p.salary = offer.salary;
  p.contractYears = offer.years;
  p.life ??= defaultLife();
  p.life.benefits = { teachingPay: offer.teachingPay, flexibleSchedule: offer.flexibleSchedule };
  p.life.mood = Math.min(20, p.life.mood + 5);
  // Resolve references on BOTH sides after a transfer; no phantom conflict.
  club.players.forEach((q) => {
    if (q.life?.conflictWith === p.id) delete q.life.conflictWith;
  });
  delete p.life.conflictWith;
  target.players.push(p);
  offer.status = "left";
  log(
    s,
    p,
    `${p.name} ficha por ${target.name}: ${offer.reason}. Compensación al club: ${fee.toLocaleString("es-ES")} €.`,
  );
}
export function respondToOffer(
  state: GameState,
  id: string,
  proposal: ContractProposal | "release",
): { state: GameState; ok: boolean; message: string } {
  const s = migrateLife(structuredClone(state));
  const o = s.outsideOffers!.find((o) => o.id === id && o.status === "pending");
  const club = s.teams.find((t) => t.isUser)!;
  const p = club.players.find((p) => p.id === o?.playerId);
  if (!o || !p) return { state, ok: false, message: "La oferta ya no está disponible." };
  if (proposal === "release") {
    transfer(s, o);
    return {
      state: s,
      ok: o.status === "left",
      message:
        o.status === "left"
          ? "Traspaso completado."
          : "El destino ya no puede completar el fichaje.",
    };
  }
  if (o.attempted)
    return {
      state,
      ok: false,
      message: "Ya has presentado una contraoferta para esta negociación.",
    };
  if (
    ![proposal.salary, proposal.teachingPay, proposal.years].every(Number.isFinite) ||
    proposal.salary < p.salary ||
    proposal.teachingPay < 0 ||
    proposal.teachingPay > 50000 ||
    !Number.isInteger(proposal.years) ||
    proposal.years < 1 ||
    proposal.years > 5
  ) {
    return {
      state,
      ok: false,
      message:
        "Introduce un sueldo igual o superior al actual, docencia de 0 a 50.000 € y de 1 a 5 años.",
    };
  }
  if (
    proposal.teachingPay > 0 &&
    club.players.filter((q) => q.id !== p.id && lifeOf(q).benefits.teachingPay > 0).length >=
      TEACHING_SLOTS
  )
    return {
      state,
      ok: false,
      message: "Las dos plazas remuneradas de la escuela están ocupadas.",
    };
  const commitment =
    club.players.filter((q) => q.id !== p.id).reduce((sum, q) => sum + annualPay(q), 0) +
    proposal.salary +
    proposal.teachingPay;
  if (commitment > club.budget)
    return {
      state,
      ok: false,
      message: "El presupuesto no cubre el compromiso anual de toda la plantilla.",
    };
  o.attempted = true;
  const accepted = offerUtility(p, proposal, true) >= offerUtility(p, o, false);
  if (accepted) {
    p.salary = Math.round(proposal.salary);
    p.contractYears = proposal.years;
    p.life!.benefits = {
      teachingPay: Math.round(proposal.teachingPay),
      flexibleSchedule: !!proposal.flexibleSchedule,
    };
    p.life!.mood = Math.min(20, p.life!.mood + 5);
    o.status = "retained";
    log(
      s,
      p,
      `${p.name} acepta la renovación: ${p.salary} €/temporada, ${proposal.years} año(s), docencia ${proposal.teachingPay} € y ${proposal.flexibleSchedule ? "flexibilidad familiar" : "horario habitual"}.`,
    );
  } else
    log(
      s,
      p,
      `${p.name} no considera suficiente la contraoferta. Su decisión se resolverá al vencer el plazo.`,
    );
  return {
    state: s,
    ok: accepted,
    message: accepted
      ? "Renovación aceptada."
      : "Contraoferta rechazada: el dinero no es el único criterio.",
  };
}
/** Mutates the already-cloned season state ONCE after a completed round. */
export function advanceLife(s: GameState): void {
  migrateLife(s);
  const tick = `${s.season}:${s.round}`;
  if (s.lifeTick === tick) return;
  s.lifeTick = tick;
  const rng = random(hash(`life:${tick}:${s.clubName}`));
  for (const t of s.teams)
    for (const p of t.players) {
      const l = (p.life ??= defaultLife());
      if (l.illnessWeeks > 0) {
        l.illnessWeeks--;
        if (!l.illnessWeeks && t.isUser)
          log(s, p, `${p.name} recibe el alta y vuelve a estar disponible.`);
      }
      l.mood *= 0.65;
      if (l.benefits.teachingPay > 0) p.fatigue = Math.min(100, p.fatigue + 3);
      const roll = rng();
      if (roll < 0.035 && !l.illnessWeeks) {
        l.illnessWeeks = rng() < 0.75 ? 1 : 2;
        l.mood = Math.max(-20, l.mood - 5);
        if (t.isUser) log(s, p, `${p.name} enferma: baja durante ${l.illnessWeeks} jornada(s).`);
      } else if (roll < 0.055 && !l.conflictWith) {
        const mate = t.players.find((q) => q.id !== p.id && !lifeOf(q).conflictWith);
        if (mate) {
          mate.life ??= defaultLife();
          l.conflictWith = mate.id;
          mate.life.conflictWith = p.id;
          l.mood = Math.max(-20, l.mood - 7);
          mate.life.mood = Math.max(-20, mate.life.mood - 7);
          if (t.isUser)
            log(s, p, `${p.name} y ${mate.name} discuten. La tensión afecta a su concentración.`);
        }
      } else if (l.conflictWith && roll < 0.28) {
        const mate = t.players.find((q) => q.id === l.conflictWith);
        delete l.conflictWith;
        if (mate?.life) {
          delete mate.life.conflictWith;
          mate.life.mood = Math.min(20, mate.life.mood + 4);
        }
        l.mood = Math.min(20, l.mood + 4);
        if (t.isUser) log(s, p, `${p.name} y ${mate?.name ?? "su compañero/a"} hacen las paces.`);
      } else if (p.age >= 18 && roll >= 0.28 && roll < 0.32) {
        if (l.relationship === "single" || l.relationship === "separated") {
          l.relationship = "partner";
          l.mood = Math.min(20, l.mood + 6);
          if (t.isUser)
            log(s, p, `${p.name} empieza una relación y se siente con ilusión renovada.`);
        } else if (l.relationship === "partner" && rng() < 0.5) {
          l.relationship = "married";
          l.mood = Math.min(20, l.mood + 8);
          if (t.isUser) log(s, p, `${p.name} se casa. Celebra esta nueva etapa con el club.`);
        } else {
          l.relationship = "separated";
          const effect = rng() < 0.7 ? -8 : 4;
          l.mood = Math.max(-20, Math.min(20, l.mood + effect));
          if (t.isUser)
            log(
              s,
              p,
              `${p.name} se separa y ${effect < 0 ? "necesita apoyo durante unas semanas" : "recupera tranquilidad personal"}.`,
            );
        }
      }
    }
  const club = s.teams.find((t) => t.isUser)!;
  // Existing offers resolve before creating new ones; resolved offers are capped.
  s.outsideOffers!.filter(
    (o) => o.status === "pending" && o.deadline <= s.season * 100 + s.round,
  ).forEach((o) => transfer(s, o));
  for (const p of [...club.players]) {
    if (
      p.age < 18 ||
      s.outsideOffers!.some((o) => o.playerId === p.id && o.status === "pending") ||
      rng() >= 0.025
    )
      continue;
    const candidates = s.teams.filter((t) => !t.isUser && t.players.length < 10);
    const target = candidates[Math.floor(rng() * candidates.length)];
    if (!target) continue;
    const teaching = rng() < 0.4;
    const family = lifeOf(p).relationship !== "single" && rng() < 0.5;
    const offer: OutsideOffer = {
      id: `offer:${tick}:${p.id}`,
      playerId: p.id,
      clubId: target.id,
      salary: Math.round(p.salary * (1.1 + rng() * 0.35)),
      years: 2 + Math.floor(rng() * 2),
      teachingPay: teaching ? 4000 : 0,
      flexibleSchedule: family,
      deadline: s.season * 100 + s.round + 2,
      status: "pending",
      reason: teaching
        ? "oportunidad remunerada de dar clases en un colegio"
        : family
          ? "mejores condiciones para conciliar con su pareja y familia"
          : "mejora económica y nuevo proyecto deportivo",
    };
    if (
      target.budget <
      Math.round(p.salary * 1.5) +
        target.players.reduce((sum, q) => sum + annualPay(q), 0) +
        offer.salary +
        offer.teachingPay
    )
      continue;
    s.outsideOffers!.push(offer);
    log(
      s,
      p,
      `${target.name} ofrece un contrato a ${p.name}: ${offer.reason}. Puedes negociar desde Plantilla.`,
    );
  }
  s.outsideOffers = s
    .outsideOffers!.filter((o) => o.status === "pending")
    .concat(s.outsideOffers!.filter((o) => o.status !== "pending").slice(-30));
  s.news = s.news.slice(0, 25);
}

/** Renewal without an outside offer: explicit, affordable and never automatic. */
export function renewPlayerContract(
  state: GameState,
  playerId: string,
  proposal: ContractProposal,
): { state: GameState; ok: boolean; message: string } {
  const club = state.teams.find((t) => t.isUser);
  const p = club?.players.find((p) => p.id === playerId);
  if (!club || !p) return { state, ok: false, message: "El jugador ya no pertenece al club." };
  if (state.outsideOffers?.some((o) => o.playerId === playerId && o.status === "pending"))
    return { state, ok: false, message: "Responde primero a la oferta del otro club." };
  if (
    ![proposal.salary, proposal.teachingPay, proposal.years].every(Number.isFinite) ||
    proposal.salary < p.salary ||
    proposal.teachingPay < 0 ||
    proposal.teachingPay > 50000 ||
    !Number.isInteger(proposal.years) ||
    proposal.years < 1 ||
    proposal.years > 5
  )
    return {
      state,
      ok: false,
      message:
        "Condiciones inválidas: sueldo sin rebaja, docencia de 0 a 50.000 € y de 1 a 5 años.",
    };
  if (
    proposal.teachingPay > 0 &&
    club.players.filter((q) => q.id !== p.id && lifeOf(q).benefits.teachingPay > 0).length >=
      TEACHING_SLOTS
  )
    return { state, ok: false, message: "Las dos plazas de docencia están ocupadas." };
  if (
    club.players.filter((q) => q.id !== p.id).reduce((sum, q) => sum + annualPay(q), 0) +
      proposal.salary +
      proposal.teachingPay >
    club.budget
  )
    return {
      state,
      ok: false,
      message: "Presupuesto insuficiente para el compromiso anual de plantilla.",
    };
  if (
    offerUtility(p, proposal, false) <
    offerUtility(
      p,
      { salary: p.salary * 1.08, years: Math.max(2, p.contractYears), ...lifeOf(p).benefits },
      false,
    )
  )
    return {
      state,
      ok: false,
      message: "El jugador pide una mejora económica o mejores condiciones personales.",
    };
  const s = migrateLife(structuredClone(state));
  const q = s.teams.find((t) => t.isUser)!.players.find((p) => p.id === playerId)!;
  q.salary = Math.round(proposal.salary);
  q.contractYears = Math.max(q.contractYears, proposal.years);
  q.life!.benefits = {
    teachingPay: Math.round(proposal.teachingPay),
    flexibleSchedule: !!proposal.flexibleSchedule,
  };
  log(
    s,
    q,
    `${q.name} renueva: ${q.contractYears} año(s), sueldo anual ${q.salary} €, docencia ${proposal.teachingPay} € y ${proposal.flexibleSchedule ? "conciliación familiar" : "horario habitual"}.`,
  );
  return { state: s, ok: true, message: "Contrato renovado y condiciones guardadas." };
}
