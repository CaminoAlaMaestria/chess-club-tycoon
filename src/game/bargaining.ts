import type { ContractProposal } from "./life";
import type { GameState } from "./types";

export type BargainTerms = ContractProposal & { fee?: number };
export type Bargain = {
  id: string;
  targetId: string;
  season: number;
  week: number;
  kind: "player-hire" | "player-renew" | "player-retain" | "staff-hire" | "staff-renew";
  attempts: number;
  status: "counter" | "accepted" | "closed";
  counter: BargainTerms;
  message: string;
};
export const MAX_BARGAIN_ATTEMPTS = 3;
export function bargainId(s: GameState, kind: Bargain["kind"], target: string): string {
  return `${kind}:${s.season}:${s.round}:${target}`;
}
export function validTerms(p: BargainTerms): boolean {
  return (
    Number.isFinite(p.salary) &&
    p.salary >= 100 &&
    p.salary <= 1e8 &&
    Number.isInteger(p.years) &&
    p.years >= 1 &&
    p.years <= 5 &&
    Number.isFinite(p.teachingPay) &&
    p.teachingPay >= 0 &&
    p.teachingPay <= 50000 &&
    typeof p.flexibleSchedule === "boolean" &&
    (p.fee === undefined || (Number.isFinite(p.fee) && p.fee >= 0 && p.fee <= 1e9))
  );
}
export function saveBargain(s: GameState, b: Bargain): void {
  const list = Object.values(s.bargains ?? {}).filter(
    (x) =>
      x.id !== b.id &&
      x.season === s.season &&
      (x.week >= s.round - 2 || x.status === "accepted" || x.kind === "player-retain"),
  );
  s.bargains = Object.fromEntries([...list, b].map((x) => [x.id, x]));
}
export function latestBargain(
  s: GameState,
  kind: Bargain["kind"],
  target: string,
): Bargain | undefined {
  return Object.values(s.bargains ?? {})
    .filter(
      (b) =>
        b.kind === kind &&
        b.targetId === target &&
        b.season === s.season &&
        (b.week === s.round || b.status === "accepted" || kind === "player-retain"),
    )
    .sort((a, b) => b.week - a.week)[0];
}
export function bargainMessage(p: BargainTerms, staff = false): string {
  return `${Math.round(p.salary).toLocaleString("es-ES")} €/${staff ? "jornada" : "año"}, ${p.years} año(s)${staff ? ` y prima ${Math.round(p.fee ?? 0).toLocaleString("es-ES")} €` : `, docencia ${p.teachingPay} €/año y ${p.flexibleSchedule ? "conciliación" : "horario habitual"}`}.`;
}
