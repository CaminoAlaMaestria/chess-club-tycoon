import type { GameState } from "./types";
import s1 from "@/assets/staff/s1.jpg";
import s2 from "@/assets/staff/s2.jpg";
import s3 from "@/assets/staff/s3.jpg";
import s4 from "@/assets/staff/s4.jpg";
import s5 from "@/assets/staff/s5.jpg";
import s6 from "@/assets/staff/s6.jpg";
import s7 from "@/assets/staff/s7.jpg";
import s8 from "@/assets/staff/s8.jpg";
import s9 from "@/assets/staff/s9.jpg";
import s10 from "@/assets/staff/s10.jpg";
import s11 from "@/assets/staff/s11.jpg";
import s12 from "@/assets/staff/s12.jpg";
import s13 from "@/assets/staff/s13.jpg";
import s14 from "@/assets/staff/s14.jpg";

export type StaffRole =
  | "primer"
  | "juvenil"
  | "filialB"
  | "filialC"
  | "filialD"
  | "marketing"
  | "redes"
  | "deportivo"
  | "psicologo"
  | "medico"
  | "secretario";

export type StaffCandidate = {
  id: string;
  role: StaffRole;
  name: string;
  quality: number; // 40-95
  hire: number; // fichaje
  wage: number; // por jornada
  photo: string;
  detail: string;
};

export const STAFF_ROLES: Array<{ id: StaffRole; label: string; effect: string }> = [
  { id: "primer", label: "Entrenador del primer equipo", effect: "Mejores entrenamientos y entrenamiento automático más barato." },
  { id: "juvenil", label: "Entrenador de juveniles", effect: "Cuanto mejor sea, más rápido crecen los canteranos." },
  { id: "filialB", label: "Entrenador del equipo B", effect: "Permite inscribir el equipo B (juegan del 5º del ranking Elo hacia abajo)." },
  { id: "filialC", label: "Entrenador del equipo C", effect: "Permite inscribir el equipo C (juegan del 9º hacia abajo)." },
  { id: "filialD", label: "Entrenador del equipo D", effect: "Permite inscribir el equipo D (juegan del 13º hacia abajo)." },
  { id: "marketing", label: "Director de marketing", effect: "Mejores precios de venta de jugadores." },
  { id: "redes", label: "Director de redes sociales", effect: "Más opciones de que llegue un buen jugador en las fiestas del pueblo." },
  { id: "deportivo", label: "Director deportivo", effect: "Fichajes y material del club más baratos." },
  { id: "psicologo", label: "Psicólogo", effect: "Sube la moral de la plantilla cada jornada." },
  { id: "medico", label: "Médico", effect: "Recuperación más rápida de fatiga, lesiones y enfermedades." },
  {
    id: "secretario",
    label: "Secretario técnico",
    effect: "Permite ver las plantillas de los clubes de todas las categorías del juego.",
  },
];

export function roleLabel(role: StaffRole) {
  return STAFF_ROLES.find((r) => r.id === role)?.label ?? role;
}

const P = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14];

function c(
  id: string,
  role: StaffRole,
  name: string,
  quality: number,
  hire: number,
  wage: number,
  photo: number,
  detail: string,
): StaffCandidate {
  return { id, role, name, quality, hire, wage, photo: P[photo]!, detail };
}

export const STAFF_CANDIDATES: StaffCandidate[] = [
  c("primer-1", "primer", "Vicent Ferrer", 58, 9000, 900, 0, "Entrenador de barrio, serio y metódico."),
  c("primer-2", "primer", "Marta Ibáñez", 84, 26000, 2600, 1, "Maestra internacional, prepara aperturas al detalle."),
  c("juvenil-1", "juvenil", "Quique Ripoll", 55, 7000, 700, 2, "Joven monitor con mucha paciencia."),
  c("juvenil-2", "juvenil", "Laia Serra", 86, 22000, 2200, 3, "Especialista en formación de talentos."),
  c("filialB-1", "filialB", "Toni Escrivà", 60, 8000, 800, 11, "Se encarga del equipo B y sus rotaciones."),
  c("filialC-1", "filialC", "Rosa Company", 58, 9000, 900, 5, "Dirige al equipo C con mano izquierda."),
  c("filialD-1", "filialD", "Blai Tormo", 55, 10000, 1000, 0, "Cuida del equipo D y los debutantes."),
  c("marketing-1", "marketing", "Nacho Peris", 57, 8000, 800, 4, "Sabe vender bien a los veteranos."),
  c("marketing-2", "marketing", "Elena Ruvira", 88, 24000, 2400, 5, "Negociadora temida en toda la federación."),
  c("redes-1", "redes", "Aitor Gil", 56, 6000, 600, 6, "Sube partidas comentadas cada semana."),
  c("redes-2", "redes", "Nerea Bosch", 85, 18000, 1800, 7, "Convierte al club en tendencia en fiestas."),
  c("deportivo-1", "deportivo", "Paco Ballester", 60, 10000, 1000, 11, "Conoce a todos los agentes de la comarca."),
  c("deportivo-2", "deportivo", "Sergi Cardona", 87, 28000, 2800, 4, "Consigue precios imposibles en fichajes y material."),
  c("psicologo-1", "psicologo", "Ramón Aledo", 59, 7000, 700, 8, "Charlas tranquilas antes de cada ronda."),
  c("psicologo-2", "psicologo", "Iris Fabra", 84, 19000, 1900, 3, "Trabaja la concentración y el ánimo del grupo."),
  c("medico-1", "medico", "Dra. Amparo Lluch", 60, 8000, 800, 9, "Médica del club, recuperaciones rápidas."),
  c("medico-2", "medico", "Dr. Emilio Sanchis", 88, 21000, 2100, 10, "Referente en fatiga y prevención."),
  c("secretario-1", "secretario", "Joan Ripollés", 58, 9000, 900, 12, "Recorre los pueblos tomando notas de cada club."),
  c("secretario-2", "secretario", "Amparo Gisbert", 87, 23000, 2300, 13, "Tiene fichada a toda la federación, categoría por categoría."),
];

export function candidatesFor(role: StaffRole) {
  return STAFF_CANDIDATES.filter((x) => x.role === role);
}

export function hired(state: GameState, role: StaffRole): StaffCandidate | null {
  const id = state.staff?.[role];
  return id ? (STAFF_CANDIDATES.find((x) => x.id === id) ?? null) : null;
}

/** Calidad del técnico contratado (0 si no hay nadie). */
export function q(state: GameState, role: StaffRole): number {
  return hired(state, role)?.quality ?? 0;
}

export function staffWages(state: GameState): number {
  return STAFF_ROLES.reduce((a, r) => a + (hired(state, r.id)?.wage ?? 0), 0);
}

/* ---- efectos ---- */
export const seniorTrainingBonus = (s: GameState) => q(s, "primer") * 0.003;
export const youthTrainingBonus = (s: GameState) => q(s, "juvenil") * 0.0035;
export const autoTrainingCost = (s: GameState) => Math.max(600, Math.round(4200 - q(s, "primer") * 34));
export const saleMultiplier = (s: GameState) => 1 + q(s, "marketing") * 0.005;
export const buyDiscount = (s: GameState) => 1 - q(s, "deportivo") * 0.0025;
export const moraleStaffBonus = (s: GameState) => q(s, "psicologo") * 0.045;
export const fatigueStaffRelief = (s: GameState) => q(s, "medico") * 0.07;
export const festivalStarBonus = (s: GameState) => q(s, "redes") * 0.0018;
export const festivalLevelBonus = (s: GameState) => Math.round(q(s, "redes") * 0.16);

/** Con secretario técnico se ven las plantillas de todas las ligas. */
export const canScoutWorld = (s: GameState) => !!hired(s, "secretario");

export const FILIAL_ROLE: Record<string, StaffRole> = { B: "filialB", C: "filialC", D: "filialD" };

/** Índice mínimo (0-based) del ranking Elo desde el que se puede alinear en cada filial. */
export function filialMinRank(letter: string) {
  return { B: 4, C: 8, D: 12 }[letter] ?? 4;
}

export function filialMinRankLabel(letter: string) {
  return `${filialMinRank(letter) + 1}º`;
}

/** Jugadores alineables en un filial: fuera del once del equipo A y por debajo del corte de ranking. */
export function filialEligible(state: GameState, letter: string) {
  const club = state.teams.find((t) => t.isUser);
  if (!club) return [];
  const ranked = [...club.players].sort((a, b) => b.elo - a.elo);
  return ranked.filter((p, i) => i >= filialMinRank(letter) && !state.lineup.includes(p.id));
}
