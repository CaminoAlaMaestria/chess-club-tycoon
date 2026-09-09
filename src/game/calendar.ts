import type { GameState } from "@/game/types";

const WEEK = 7 * 24 * 3600 * 1000;

/** 1 de septiembre del año de la temporada. */
export function seasonStart(season: number) {
  return new Date(Date.UTC(season, 8, 1));
}

export function preseasonDate(season: number, week = 0) {
  return new Date(seasonStart(season).getTime() + week * WEEK);
}

/** Fecha del torneo de liga de una jornada. */
export function roundDate(season: number, round: number) {
  return new Date(seasonStart(season).getTime() + (3 + round) * WEEK);
}

export function currentDate(state: GameState) {
  return state.phase === "pretemporada"
    ? preseasonDate(state.season, 1)
    : roundDate(state.season, Math.min(state.round, 14));
}

export function formatLong(d: Date) {
  return d.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatShort(d: Date) {
  return d.toLocaleDateString("es-ES", { day: "2-digit", month: "short", timeZone: "UTC" });
}
