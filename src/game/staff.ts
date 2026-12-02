import type { GameState } from "./types";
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
  {
    id: "primer",
    label: "Entrenador del primer equipo",
    effect: "Mejores entrenamientos y entrenamiento automático más barato.",
  },
  {
    id: "juvenil",
    label: "Entrenador de juveniles",
    effect: "Cuanto mejor sea, más rápido crecen los canteranos.",
  },
  {
    id: "filialB",
    label: "Entrenador del equipo B",
    effect: "Permite inscribir el equipo B (juegan del 5º del ranking Elo hacia abajo).",
  },
  {
    id: "filialC",
    label: "Entrenador del equipo C",
    effect: "Permite inscribir el equipo C (juegan del 9º hacia abajo).",
  },
  {
    id: "filialD",
    label: "Entrenador del equipo D",
    effect: "Permite inscribir el equipo D (juegan del 13º hacia abajo).",
  },
  {
    id: "marketing",
    label: "Director de marketing",
    effect: "Mejores precios de venta de jugadores.",
  },
  {
    id: "redes",
    label: "Director de redes sociales",
    effect: "Más opciones de que llegue un buen jugador en las fiestas del pueblo.",
  },
  {
    id: "deportivo",
    label: "Director deportivo",
    effect: "Fichajes y material del club más baratos.",
  },
  { id: "psicologo", label: "Psicólogo", effect: "Sube la moral de la plantilla cada jornada." },
  {
    id: "medico",
    label: "Médico",
    effect: "Recuperación más rápida de fatiga, lesiones y enfermedades.",
  },
  {
    id: "secretario",
    label: "Secretario técnico",
    effect:
      "Estudia rivales: más nivel revela más especialidades con intervalos más precisos, nunca valores exactos.",
  },
];

export function roleLabel(role: StaffRole) {
  return STAFF_ROLES.find((r) => r.id === role)?.label ?? role;
}

const PHOTOS = [
  new URL("../assets/staff/s1.jpg", import.meta.url).href,
  new URL("../assets/staff/s2.jpg", import.meta.url).href,
  new URL("../assets/staff/s3.jpg", import.meta.url).href,
  new URL("../assets/staff/s4.jpg", import.meta.url).href,
  new URL("../assets/staff/s5.jpg", import.meta.url).href,
  new URL("../assets/staff/s6.jpg", import.meta.url).href,
  new URL("../assets/staff/s7.jpg", import.meta.url).href,
  new URL("../assets/staff/s8.jpg", import.meta.url).href,
  new URL("../assets/staff/s9.jpg", import.meta.url).href,
  new URL("../assets/staff/s10.jpg", import.meta.url).href,
  new URL("../assets/staff/s11.jpg", import.meta.url).href,
  new URL("../assets/staff/s12.jpg", import.meta.url).href,
  new URL("../assets/staff/s13.jpg", import.meta.url).href,
  new URL("../assets/staff/s14.jpg", import.meta.url).href,
  new URL("../assets/staff/s15.jpg", import.meta.url).href,
  new URL("../assets/staff/s16.jpg", import.meta.url).href,
];

const FIRST_M = [
  "Vicent",
  "Quique",
  "Toni",
  "Blai",
  "Nacho",
  "Aitor",
  "Paco",
  "Sergi",
  "Ramón",
  "Emilio",
  "Joan",
  "Ximo",
  "Andreu",
  "Pau",
  "Salva",
  "Bernat",
  "Gonzalo",
  "Óscar",
];
const FIRST_F = [
  "Marta",
  "Laia",
  "Rosa",
  "Elena",
  "Nerea",
  "Iris",
  "Amparo",
  "Neus",
  "Carme",
  "Pilar",
  "Lucía",
  "Míriam",
  "Anna",
  "Teresa",
  "Gemma",
];
const LAST = [
  "Ferrer",
  "Ibáñez",
  "Ripoll",
  "Serra",
  "Escrivà",
  "Company",
  "Tormo",
  "Peris",
  "Ruvira",
  "Gil",
  "Bosch",
  "Ballester",
  "Cardona",
  "Aledo",
  "Fabra",
  "Lluch",
  "Sanchis",
  "Ripollés",
  "Gisbert",
  "Montaner",
  "Alcaraz",
  "Sanchis",
  "Bataller",
  "Grau",
  "Piera",
];

const DETAILS: Record<StaffRole, string[]> = {
  primer: [
    "Entrenador metódico, prepara aperturas al detalle.",
    "Viene de dirigir equipos de comarca.",
    "Trabaja mucho los finales con la plantilla.",
  ],
  juvenil: [
    "Monitor con mucha paciencia.",
    "Especialista en formación de talentos.",
    "Organiza torneos escolares cada mes.",
  ],
  filialB: [
    "Lleva al equipo B y sus rotaciones.",
    "Ordenado con las alineaciones del filial.",
    "Conoce bien a los suplentes.",
  ],
  filialC: [
    "Dirige al equipo C con mano izquierda.",
    "Le gusta dar minutos a todos.",
    "Prepara rondas largas con calma.",
  ],
  filialD: [
    "Cuida del equipo D y los debutantes.",
    "Perfecto para los que empiezan.",
    "Muy querido en el club.",
  ],
  marketing: [
    "Sabe vender bien a los veteranos.",
    "Negociador temido en la federación.",
    "Domina el mercado de traspasos.",
  ],
  redes: [
    "Sube partidas comentadas cada semana.",
    "Convierte al club en tendencia en fiestas.",
    "Tiene muchos seguidores en la comarca.",
  ],
  deportivo: [
    "Conoce a todos los agentes de la comarca.",
    "Consigue precios imposibles en fichajes.",
    "Afina cada compra de material.",
  ],
  psicologo: [
    "Charlas tranquilas antes de cada ronda.",
    "Trabaja la concentración del grupo.",
    "Sabe levantar a la plantilla tras una derrota.",
  ],
  medico: [
    "Recuperaciones rápidas tras cada jornada.",
    "Referente en fatiga y prevención.",
    "Controla el descanso de los veteranos.",
  ],
  secretario: [
    "Recorre los pueblos tomando notas de cada club.",
    "Tiene fichada a toda la federación.",
    "Archiva plantillas categoría por categoría.",
  ],
};

let seq = 0;

export function staffQuality(rng = Math.random): number {
  const roll = rng();
  const [lo, hi] =
    roll < 0.7 ? [42, 59] : roll < 0.93 ? [60, 74] : roll < 0.995 ? [75, 89] : [90, 93];
  return lo! + Math.floor(rng() * (hi! - lo! + 1));
}
export function makeStaffCandidate(role: StaffRole, rng = Math.random): StaffCandidate {
  const pick = <T>(a: T[]): T => a[Math.floor(rng() * a.length)]!;
  const int = (a: number, b: number) => a + Math.floor(rng() * (b - a + 1));
  const quality = staffQuality(rng);
  const age = int(28, 69);
  const base = 3000 + Math.round(quality * quality * 3.2);
  const hire = Math.round((base * (0.85 + rng() * 0.3)) / 100) * 100;
  const wage = Math.round((hire * 0.1) / 10) * 10;
  const name = `${rng() < 0.45 ? pick(FIRST_F) : pick(FIRST_M)} ${pick(LAST)}`;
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
export function makeStaffMarket(rng = Math.random): StaffCandidate[] {
  return STAFF_ROLES.flatMap((r) => [makeStaffCandidate(r.id, rng), makeStaffCandidate(r.id, rng)]);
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

/* ---- efectos ----
 *
 * Los técnicos no son adornos: cada uno empuja una parte distinta del día a
 * día. La calidad va de 42 a 93, así que un técnico de élite (90+) da
 * aproximadamente el doble que uno mediocre (45). Sin técnico, el efecto es 0.
 */

/** Cuánto acelera el entrenamiento del primer equipo (+0 a +27 % de acierto). */
export const seniorTrainingBonus = (s: GameState) => q(s, "primer") * 0.003;
/** Cuánto acelera el entrenamiento de la cantera (+0 a +32 %). */
export const youthTrainingBonus = (s: GameState) => q(s, "juvenil") * 0.0035;
/** Cuánto sube la forma (estado de forma) de toda la plantilla por jornada (0 – 8 puntos). */
export const formStaffBonus = (s: GameState) => q(s, "primer") * 0.06 + q(s, "psicologo") * 0.03;
/** Cuánto sube la moral por jornada (psicólogo sobre todo, entrenador algo): 0 – 5 puntos. */
export const moraleStaffBonus = (s: GameState) =>
  q(s, "psicologo") * 0.045 + q(s, "primer") * 0.012;
/** Recuperación extra de fatiga por jornada (médico): 0 – 6.5 puntos. */
export const fatigueStaffRelief = (s: GameState) => q(s, "medico") * 0.07;
/** Fracción de fatiga que se evita al jugar (médico): 2 % – 4 %. */
export const matchFatigueReduction = (s: GameState) => q(s, "medico") * 0.00045;
/** Fracción del bajón de moral que se evita tras una derrota (psicólogo): 15 % – 33 %. */
export const moraleDropReduction = (s: GameState) => q(s, "psicologo") * 0.0035;
/** Ojeador/secretario: mejora la información del rival antes de la jornada. */
export const scoutQuality = (s: GameState) => q(s, "secretario") * 0.004;

export const autoTrainingCost = (s: GameState) =>
  Math.max(600, Math.round(4200 - q(s, "primer") * 34));
export const saleMultiplier = (s: GameState) => 1 + q(s, "marketing") * 0.005;
export const buyDiscount = (s: GameState) => 1 - q(s, "deportivo") * 0.0025;
export const festivalStarBonus = (s: GameState) => q(s, "redes") * 0.0018;
export const festivalLevelBonus = (s: GameState) => Math.round(q(s, "redes") * 0.16);

/** Resumen legible de lo que aporta el cuerpo técnico ahora mismo. */
export function staffEffectsSummary(s: GameState) {
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  return [
    {
      label: "Entrenamiento (primer equipo)",
      value: `+${pct(seniorTrainingBonus(s))}`,
      role: "primer" as StaffRole,
    },
    {
      label: "Entrenamiento (cantera)",
      value: `+${pct(youthTrainingBonus(s))}`,
      role: "juvenil" as StaffRole,
    },
    {
      label: "Forma por jornada",
      value: `+${formStaffBonus(s).toFixed(2)}`,
      role: "primer" as StaffRole,
    },
    {
      label: "Moral por jornada",
      value: `+${moraleStaffBonus(s).toFixed(2)}`,
      role: "psicologo" as StaffRole,
    },
    {
      label: "Recuperación de fatiga",
      value: `+${fatigueStaffRelief(s).toFixed(1)}`,
      role: "medico" as StaffRole,
    },
    {
      label: "Fatiga al jugar",
      value: `-${pct(matchFatigueReduction(s))}`,
      role: "medico" as StaffRole,
    },
    {
      label: "Bajón de moral tras derrota",
      value: `-${pct(moraleDropReduction(s))}`,
      role: "psicologo" as StaffRole,
    },
  ];
}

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
