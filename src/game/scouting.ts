import type { GameState, Player, SkillKey } from "./types";

export const SCOUT_SKILLS: Array<[SkillKey, string]> = [
  ["tactica", "Táctica"],
  ["finales", "Finales"],
  ["aperturas", "Aperturas"],
  ["posicional", "Juego posicional"],
  ["medioJuego", "Medio juego"],
  ["calculo", "Cálculo"],
  ["problemista", "Problemas"],
  ["resistencia", "Resistencia"],
];
export function scoutingLevel(s: GameState): number {
  return s.staffHired?.["secretario"]?.quality ?? 0;
}
export function scoutingLabel(s: GameState): string {
  const q = scoutingLevel(s);
  return q === 0
    ? "Sin secretario técnico: solo datos públicos (nombre, edad y Elo)."
    : q < 60
      ? "Informe básico: táctica y finales por franjas amplias."
      : q < 75
        ? "Informe intermedio: cuatro especialidades con margen amplio."
        : q < 90
          ? "Informe avanzado: todas las especialidades con margen moderado."
          : "Informe experto: especialidades más precisas y estado deportivo aproximado. Nunca cifras internas exactas.";
}
/** Stable, nested intervals: no reloading to average away uncertainty; no hidden values in DOM. */
export function scoutTrait(s: GameState, p: Player, key: SkillKey): string {
  const q = scoutingLevel(s);
  const count = q === 0 ? 0 : q < 60 ? 2 : q < 75 ? 4 : 8;
  if (!SCOUT_SKILLS.slice(0, count).some(([k]) => k === key)) return "Sin observar";
  const width = q < 60 ? 40 : q < 75 ? 20 : q < 90 ? 10 : 5;
  const low = Math.min(100 - width, Math.floor(p.skills[key] / width) * width);
  return `${low}–${Math.min(100, low + width)} (estimación)`;
}
export function rivalReport(s: GameState, p: Player): Array<{ label: string; value: string }> {
  const rows = SCOUT_SKILLS.map(([k, label]) => ({ label, value: scoutTrait(s, p, k) })).filter(
    (r) => r.value !== "Sin observar",
  );
  if (scoutingLevel(s) >= 90)
    rows.push(
      { label: "Forma", value: p.form < 40 ? "Baja" : p.form > 75 ? "Alta" : "Normal" },
      {
        label: "Carga acumulada",
        value: p.fatigue > 65 ? "Alta" : p.fatigue > 30 ? "Moderada" : "Baja",
      },
      {
        label: "Moral deportiva",
        value: p.morale < 40 ? "Baja" : p.morale > 75 ? "Alta" : "Normal",
      },
    );
  return rows;
}
