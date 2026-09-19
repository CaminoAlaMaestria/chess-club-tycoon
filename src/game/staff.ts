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
import s15 from "@/assets/staff/s15.jpg";
import s16 from "@/assets/staff/s16.jpg";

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
  age: number;
  quality: number; // 42-93
  hire: number; // ficha de entrada (1 año)
  wage: number; // por jornada
  /** Subida que pedirá al renovar, en % (1-20). */
  renewPct: number;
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

const PHOTOS = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, s15, s16];

const FIRST_M = ["Vicent", "Quique", "Toni", "Blai", "Nacho", "Aitor", "Paco", "Sergi", "Ramón", "Emilio", "Joan", "Ximo", "Andreu", "Pau", "Salva", "Bernat", "Gonzalo", "Óscar"];
const FIRST_F = ["Marta", "Laia", "Rosa", "Elena", "Nerea", "Iris", "Amparo", "Neus", "Carme", "Pilar", "Lucía", "Míriam", "Anna", "Teresa", "Gemma"];
const LAST = ["Ferrer", "Ibáñez", "Ripoll", "Serra", "Escrivà", "Company", "Tormo", "Peris", "Ruvira", "Gil", "Bosch", "Ballester", "Cardona", "Aledo", "Fabra", "Lluch", "Sanchis", "Ripollés", "Gisbert", "Montaner", "Alcaraz", "Sanchis", "Bataller", "Grau", "Piera"];

const DETAILS: Record<StaffRole, string[]> = {
  primer: ["Entrenador metódico, prepara aperturas al detalle.", "Viene de dirigir equipos de comarca.", "Trabaja mucho los finales con la plantilla."],
  juvenil: ["Monitor con mucha paciencia.", "Especialista en formación de talentos.", "Organiza torneos escolares cada mes."],
  filialB: ["Lleva al equipo B y sus rotaciones.", "Ordenado con las alineaciones del filial.", "Conoce bien a los suplentes."],
  filialC: ["Dirige al equipo C con mano izquierda.", "Le gusta dar minutos a todos.", "Prepara rondas largas con calma."],
  filialD: ["Cuida del equipo D y los debutantes.", "Perfecto para los que empiezan.", "Muy querido en el club."],
  marketing: ["Sabe vender bien a los veteranos.", "Negociador temido en la federación.", "Domina el mercado de traspasos."],
  redes: ["Sube partidas comentadas cada semana.", "Convierte al club en tendencia en fiestas.", "Tiene muchos seguidores en la comarca."],
  deportivo: ["Conoce a todos los agentes de la comarca.", "Consigue precios imposibles en fichajes.", "Afina cada compra de material."],
  psicologo: ["Charlas tranquilas antes de cada ronda.", "Trabaja la concentración del grupo.", "Sabe levantar a la plantilla tras una derrota."],
  medico: ["Recuperaciones rápidas tras cada jornada.", "Referente en fatiga y prevención.", "Controla el descanso de los veteranos."],
  secretario: ["Recorre los pueblos tomando notas de cada club.", "Tiene fichada a toda la federación.", "Archiva plantillas categoría por categoría."],
};

let seq = 0;
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)]!;
const int = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

export function makeStaffCandidate(role: StaffRole): StaffCandidate {
  const quality = int(42, 93);
  const age = int(28, 69);
  const base = 3000 + Math.round(quality * quality * 3.2);
  const hire = Math.round((base * (0.85 + Math.random() * 0.3)) / 100) * 100;
  const wage = Math.round((hire * 0.1) / 10) * 10;
  const name = `${Math.random() < 0.45 ? pick(FIRST_F) : pick(FIRST_M)} ${pick(LAST)}`;
  return {
    id: `st-${role}-${Date.now().toString(36)}-${(seq++).toString(36)}-${int(100, 999)}`,
    role,
    name,
    age,
    quality,
    hire,
    wage,
    renewPct: int(1, 20),
    photo: pick(PHOTOS),
    detail: pick(DETAILS[role]),
  };
}

/** Cartera de técnicos disponibles esta semana (2 por puesto). */
export function makeStaffMarket(): StaffCandidate[] {
  return STAFF_ROLES.flatMap((r) => [makeStaffCandidate(r.id), makeStaffCandidate(r.id)]);
}

/** Precio de la ficha según los años de contrato: cada año extra encarece un 22%. */
export function hireCost(c: StaffCandidate, years: number) {
  return Math.round(c.hire * (1 + 0.22 * (years - 1)));
}

/** Coste de renovar: pide entre un 1 y un 20% más que su ficha actual. */
export function renewCost(c: StaffCandidate, years: number) {
  return Math.round(hireCost(c, years) * (1 + c.renewPct / 100));
}

export function candidatesFor(state: GameState, role: StaffRole) {
  return (state.staffMarket ?? []).filter((x) => x.role === role);
}

export function hired(state: GameState, role: StaffRole): StaffCandidate | null {
  return state.staffHired?.[role] ?? null;
}

/** Calidad del técnico contratado (0 si no hay nadie). */
export function q(state: GameState, role: StaffRole): number {
  return hired(state, role)?.quality ?? 0;
}

export function staffWages(state: GameState): number {
  return STAFF_ROLES.reduce((a, r) => a + (hired(state, r.id)?.wage ?? 0), 0);
}

export const STAFF_RETIREMENT_AGE = 70;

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
