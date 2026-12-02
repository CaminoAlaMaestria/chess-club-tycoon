import type { GameState } from "./types";
import { annualPay, hash, random } from "./life";
import {
  STAFF_ROLES,
  STAFF_RETIREMENT_AGE,
  hireCost,
  renewCost,
  makeStaffCandidate,
  makeStaffMarket,
  staffWages,
  type StaffCandidate,
} from "./staff";
import {
  bargainId,
  bargainMessage,
  latestBargain,
  saveBargain,
  validTerms,
  MAX_BARGAIN_ATTEMPTS,
  type BargainTerms,
} from "./bargaining";

export type StaffTerms = { wage: number; years: number; fee: number };
export type RivalStaff = { clubId: string; candidate: StaffCandidate; years: number };
export const SAVE_VERSION = 4;
export function migrateManagement(s: GameState): GameState {
  s.staffHired ??= {};
  s.staffContracts ??= {};
  s.staffMarket ??= [];
  const initializeRivals = !s.rivalStaff;
  s.bargains ??= {};
  s.rivalStaff ??= [];
  // Deterministic additions only; preserve every existing employee, wage and contract.
  const rng = random(hash(`rival-staff:${s.clubName}:${s.season}`));
  if (initializeRivals)
    for (const t of s.teams.filter((t) => !t.isUser))
      for (const r of STAFF_ROLES) {
        if (s.rivalStaff.some((x) => x.clubId === t.id && x.candidate.role === r.id)) continue;
        const candidate = makeStaffCandidate(r.id, rng);
        candidate.id = `rival-staff:${t.id}:${r.id}:${s.season}`;
        s.rivalStaff.push({ clubId: t.id, candidate, years: 1 + Math.floor(rng() * 3) });
      }
  for (const [role, c] of Object.entries(s.staffHired)) if (c) s.staffContracts[role] ??= 1;
  s.saveVersion = SAVE_VERSION;
  return s;
}
export function staffClause(x: RivalStaff): number {
  return Math.round((x.candidate.hire + 14 * x.candidate.wage) * Math.max(1, x.years) * 0.6);
}
export function staffFinancialRoom(
  s: GameState,
  c: StaffCandidate,
  terms: StaffTerms,
  clause: number,
): boolean {
  const club = s.teams.find((t) => t.isUser)!;
  const current = s.staffHired?.[c.role];
  const staffAnnual = (staffWages(s) - (current?.wage ?? 0) + terms.wage) * 14;
  return (
    terms.fee + clause + staffAnnual + club.players.reduce((sum, p) => sum + annualPay(p), 0) <=
    club.budget
  );
}
export function negotiateStaff(
  s0: GameState,
  targetId: string,
  renewal: boolean,
  proposal: StaffTerms,
) {
  const fail = (message: string) => ({ state: s0, ok: false, message });
  const owned = Object.values(s0.staffHired ?? {}).find((c) => c?.id === targetId);
  const rival = s0.rivalStaff?.find((x) => x.candidate.id === targetId);
  const c = renewal ? owned : (s0.staffMarket?.find((c) => c.id === targetId) ?? rival?.candidate);
  if (!c) return fail("Ese técnico ya no está disponible.");
  if (renewal && !owned) return fail("No pertenece a tu club.");
  if (!renewal && s0.staffHired?.[c.role])
    return fail(
      "El puesto está ocupado; despide al técnico actual antes de negociar una incorporación.",
    );
  if (c.age >= STAFF_RETIREMENT_AGE) return fail("El técnico ya está jubilado.");
  const maxYears = STAFF_RETIREMENT_AGE - c.age;
  if (proposal.years > maxYears)
    return fail(`Solo firmará hasta la jubilación: máximo ${maxYears} año(s).`);
  if (renewal && proposal.years < (s0.staffContracts?.[c.role] ?? 1))
    return fail("La renovación no puede acortar el contrato vigente.");
  const p: BargainTerms = {
    salary: proposal.wage,
    years: proposal.years,
    fee: proposal.fee,
    teachingPay: 0,
    flexibleSchedule: false,
  };
  if (!validTerms(p))
    return fail(
      "Introduce un sueldo por jornada de al menos 100 €, prima no negativa y de 1 a 5 años.",
    );
  const kind = renewal ? "staff-renew" : "staff-hire";
  const prev = latestBargain(s0, kind, targetId);
  if (prev?.status === "accepted") return fail("Este contrato ya se ha firmado esta temporada.");
  if (prev?.status === "closed")
    return fail("Negociación cerrada esta semana tras tres propuestas.");
  const clause = !renewal && rival ? staffClause(rival) : 0;
  if (!staffFinancialRoom(s0, c, proposal, clause))
    return fail(
      "Presupuesto insuficiente: prima, cláusula y compromiso anual de jugadores y técnicos.",
    );
  const floorWage = Math.ceil(c.wage * (renewal ? 1 + c.renewPct / 100 : 1));
  const floorFee = Math.round((renewal ? renewCost(c, p.years) : hireCost(c, p.years)) * 0.85);
  const ask = prev?.counter ?? {
    ...p,
    salary: Math.ceil(floorWage * 1.12),
    fee: Math.ceil(floorFee * 1.15),
  };
  const accepted =
    p.salary >= floorWage &&
    (p.fee ?? 0) >= floorFee &&
    p.salary >= ask.salary &&
    (p.fee ?? 0) >= (ask.fee ?? 0);
  const attempts = (prev?.attempts ?? 0) + 1;
  const closed = !accepted && attempts >= MAX_BARGAIN_ATTEMPTS;
  const counter = {
    ...p,
    salary: Math.max(floorWage, Math.ceil(ask.salary * 0.96)),
    fee: Math.max(floorFee, Math.ceil((ask.fee ?? 0) * 0.96)),
  };
  const message = accepted
    ? `${c.name} acepta el contrato.`
    : closed
      ? `${c.name} cierra la negociación por esta semana.`
      : `${c.name} contraoferta: ${bargainMessage(counter, true)} Quedan ${MAX_BARGAIN_ATTEMPTS - attempts} propuestas.`;
  const s = migrateManagement(structuredClone(s0));
  saveBargain(s, {
    id: bargainId(s, kind, targetId),
    targetId,
    season: s.season,
    week: s.round,
    kind,
    attempts,
    status: accepted ? "accepted" : closed ? "closed" : "counter",
    counter,
    message,
  });
  if (accepted) {
    const club = s.teams.find((t) => t.isUser)!;
    club.budget -= Math.round(proposal.fee) + clause;
    s.staffHired[c.role] = {
      ...c,
      wage: Math.round(proposal.wage),
      hire: Math.round(proposal.fee),
    };
    s.staffContracts[c.role] = proposal.years;
    if (!renewal) {
      s.staffMarket = s.staffMarket.filter((x) => x.id !== targetId);
      s.rivalStaff = s.rivalStaff!.filter((x) => x.candidate.id !== targetId);
      if (rival) {
        const origin = s.teams.find((t) => t.id === rival.clubId);
        if (origin) origin.budget += clause;
      }
    }
    s.news.unshift(
      `${c.name} ${renewal ? "renueva" : "se incorpora"}: ${bargainMessage(p, true)}${clause ? ` Cláusula abonada al club de origen: ${clause} €.` : ""}`,
    );
    s.news = s.news.slice(0, 25);
  }
  return { state: s, ok: accepted, message };
}
/** Once per completed league week. Opening screens never regenerates candidates. */
export function advanceStaffWeek(s: GameState): void {
  migrateManagement(s);
  const tick = `${s.season}:${s.round}`;
  if (s.staffWeek === tick) return;
  s.staffWeek = tick;
  const rng = random(hash(`staff-week:${s.clubName}:${tick}`));
  s.staffMarket = makeStaffMarket(rng);
  for (const [role, c] of Object.entries(s.staffHired))
    if (c && s.staffContracts[role] === 1)
      s.news.unshift(
        `${c.name} acaba contrato al terminar la temporada. Pide revisar prima y sueldo (+${c.renewPct}% mínimo sobre su sueldo al renovar).`,
      );
  s.news = s.news.slice(0, 25);
}
/** Age and remaining seasons change only at the season boundary. */
export function advanceStaffSeason(s: GameState): void {
  if (s.staffSeasonTick === s.season) return;
  s.staffSeasonTick = s.season;
  for (const [role, c] of Object.entries(s.staffHired ?? {})) {
    if (!c) continue;
    c.age++;
    s.staffContracts[role] = (s.staffContracts[role] ?? 1) - 1;
    if (c.age >= STAFF_RETIREMENT_AGE || s.staffContracts[role]! <= 0) {
      s.news.unshift(
        `${c.name} ${c.age >= STAFF_RETIREMENT_AGE ? "se jubila a los 70 años" : "termina contrato sin acuerdo de renovación"}. El puesto queda vacante.`,
      );
      if (c.age < STAFF_RETIREMENT_AGE) s.staffMarket.push({ ...c });
      s.staffHired[role] = null;
      delete s.staffContracts[role];
      if (role === "primer") s.autoTraining = false;
    }
  }
  s.rivalStaff = (s.rivalStaff ?? []).filter((x) => {
    x.candidate.age++;
    x.years--;
    return x.candidate.age < 70 && x.years > 0;
  });
  s.rivalStaff = s.rivalStaff.filter((x) => s.teams.some((t) => !t.isUser && t.id === x.clubId));
  const rng = random(hash(`staff-replace:${s.clubName}:${s.season}`));
  for (const t of s.teams.filter((t) => !t.isUser))
    for (const r of STAFF_ROLES)
      if (!s.rivalStaff.some((x) => x.clubId === t.id && x.candidate.role === r.id)) {
        const c = makeStaffCandidate(r.id, rng);
        c.id = `rival-staff:${t.id}:${r.id}:${s.season}`;
        s.rivalStaff.push({ clubId: t.id, candidate: c, years: 2 });
      }
  s.bargains = {};
  migrateManagement(s);
}
