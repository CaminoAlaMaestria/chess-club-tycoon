import type { ClubHouse, EquipmentItem, GameState, GrantDef, SponsorDef, Trophy } from "./types";
import { buyDiscount } from "./staff";

/** Material que se puede comprar para la sala de juego del club. */
export const EQUIPMENT: EquipmentItem[] = [
  {
    id: "tableros",
    name: "Tableros de torneo",
    icon: "♟",
    price: 1200,
    max: 6,
    category: "Juego",
    detail: "Tableros y piezas homologadas. +1% de progreso en entrenamientos por unidad.",
    training: 0.01,
    comfort: 2,
  },
  {
    id: "relojes",
    name: "Relojes digitales",
    icon: "⏱",
    price: 1800,
    max: 6,
    category: "Juego",
    detail: "Control de tiempo profesional. Mejora la resistencia mental: -2 de fatiga por jornada.",
    fatigue: 2,
    comfort: 1,
  },
  {
    id: "biblioteca",
    name: "Biblioteca de aperturas",
    icon: "📚",
    price: 4500,
    max: 4,
    category: "Estudio",
    detail: "Libros y monografías. +2% de progreso en entrenamientos por unidad.",
    training: 0.02,
    comfort: 2,
  },
  {
    id: "motores",
    name: "Sala de análisis con motores",
    icon: "🖥",
    price: 9000,
    max: 3,
    category: "Estudio",
    detail: "Ordenadores de análisis. +4% de progreso en entrenamientos por unidad.",
    training: 0.04,
    comfort: 3,
  },
  {
    id: "cafeteria",
    name: "Cafetería del club",
    icon: "☕",
    price: 6000,
    max: 2,
    category: "Confort",
    detail: "Ambiente y descanso. +2 de moral por jornada y +4 de atractivo para patrocinios.",
    morale: 2,
    comfort: 4,
  },
  {
    id: "sillas",
    name: "Sillas ergonómicas",
    icon: "🪑",
    price: 3200,
    max: 4,
    category: "Confort",
    detail: "Menos desgaste en partidas lentas: -3 de fatiga por jornada.",
    fatigue: 3,
    comfort: 2,
  },
  {
    id: "vitrina",
    name: "Vitrina de trofeos",
    icon: "🏆",
    price: 5000,
    max: 1,
    category: "Prestigio",
    detail: "Los títulos lucen en la sala de juego. +8 de atractivo para patrocinadores.",
    comfort: 8,
  },
  {
    id: "retransmision",
    name: "Tableros de retransmisión",
    icon: "📡",
    price: 14000,
    max: 2,
    category: "Prestigio",
    detail: "Partidas en directo para el público. +10 de atractivo y +900 € de taquilla por jornada.",
    comfort: 10,
    income: 900,
  },
];

/** Patrocinadores disponibles según el atractivo del club. */
export const SPONSORS: SponsorDef[] = [
  {
    id: "ferreteria",
    name: "Ferretería El Peón",
    tier: "Local",
    perRound: 1200,
    signing: 4000,
    minComfort: 0,
    detail: "El comercio del barrio pone el cartel en la entrada.",
  },
  {
    id: "horchateria",
    name: "Horchatería Alfil d'Or",
    tier: "Local",
    perRound: 2200,
    signing: 7000,
    minComfort: 8,
    detail: "Merienda para los socios y publicidad en los tableros.",
  },
  {
    id: "caja",
    name: "Caixa Mediterrània",
    tier: "Autonómico",
    perRound: 4800,
    signing: 18000,
    minComfort: 20,
    detail: "Banca autonómica: patrocinio de la temporada completa.",
  },
  {
    id: "telecom",
    name: "Levantel Telecom",
    tier: "Autonómico",
    perRound: 7500,
    signing: 30000,
    minComfort: 32,
    detail: "Retransmisiones y fibra para la sala de análisis.",
  },
  {
    id: "aerolinea",
    name: "IberJaque Airlines",
    tier: "Nacional",
    perRound: 13000,
    signing: 60000,
    minComfort: 48,
    detail: "Contrato nacional con desplazamientos incluidos.",
  },
];

/** Coste de organizar un evento en el club. */
export const EVENT_COST = 3500;

/** Subvenciones por actividad: se piden una vez por temporada. */
export const GRANTS: GrantDef[] = [
  {
    id: "local",
    name: "Ayuda del Ayuntamiento",
    scope: "Local",
    events: 1,
    reward: 9000,
    detail: "Por organizar actividad de ajedrez en el municipio.",
  },
  {
    id: "escolar",
    name: "Plan de ajedrez escolar",
    scope: "Local",
    events: 3,
    reward: 16000,
    detail: "Ajedrez en los colegios del pueblo.",
  },
  {
    id: "autonomica",
    name: "Subvención autonómica",
    scope: "Autonómica",
    events: 5,
    reward: 32000,
    detail: "Programa de promoción deportiva de la comunidad.",
  },
  {
    id: "federacion",
    name: "Convenio con la federación",
    scope: "Autonómica",
    events: 8,
    reward: 48000,
    detail: "Sede oficial de fases autonómicas.",
  },
  {
    id: "nacional",
    name: "Ayuda del Consejo Superior de Deportes",
    scope: "Nacional",
    events: 12,
    reward: 90000,
    detail: "Club de referencia nacional por su actividad.",
  },
];

export function newClubHouse(): ClubHouse {
  return { equipment: {}, trophies: [], sponsorId: null, eventsHeld: 0, grantsClaimed: [], eventLog: [] };
}

export function ownedCount(club: ClubHouse, id: string) {
  return club.equipment[id] ?? 0;
}

function sumEffect(club: ClubHouse, key: "training" | "fatigue" | "morale" | "comfort" | "income") {
  return EQUIPMENT.reduce((a, e) => a + (e[key] ?? 0) * ownedCount(club, e.id), 0);
}

/** Atractivo del club para patrocinadores y subvenciones. */
export function comfortScore(club: ClubHouse) {
  return sumEffect(club, "comfort") + club.trophies.length * 6 + club.eventsHeld * 2;
}
export function trainingBonus(club: ClubHouse) {
  return sumEffect(club, "training");
}
export function fatigueRelief(club: ClubHouse) {
  return sumEffect(club, "fatigue");
}
export function moraleBonus(club: ClubHouse) {
  return sumEffect(club, "morale");
}
export function clubIncome(club: ClubHouse) {
  const sponsor = SPONSORS.find((s) => s.id === club.sponsorId);
  return sumEffect(club, "income") + (sponsor?.perRound ?? 0);
}

export function addTrophy(state: GameState, trophy: Trophy) {
  state.club.trophies = [trophy, ...state.club.trophies].slice(0, 40);
}

/** Compra una unidad de material para la sala de juego. */
export function buyEquipment(state: GameState, itemId: string): GameState {
  const item = EQUIPMENT.find((e) => e.id === itemId);
  if (!item) return state;
  const s: GameState = structuredClone(state);
  const team = s.teams.find((t) => t.isUser)!;
  const price = Math.round(item.price * buyDiscount(s));
  if (ownedCount(s.club, itemId) >= item.max || team.budget < price) return state;
  team.budget -= price;
  s.club.equipment[itemId] = ownedCount(s.club, itemId) + 1;
  s.club.purchaseLog = [
    { itemId, name: item.name, quantity: 1, cost: price, date: new Date().toISOString(), season: s.season, round: s.round },
    ...(s.club.purchaseLog ?? []),
  ].slice(0, 200);
  s.news = [`Material: ${item.name} instalado en la sala de juego (-${price.toLocaleString("es-ES")} €).`, ...s.news].slice(0, 25);
  return s;
}

/** Firma un contrato de patrocinio. */
export function signSponsor(state: GameState, sponsorId: string): GameState {
  const sp = SPONSORS.find((x) => x.id === sponsorId);
  if (!sp) return state;
  const s: GameState = structuredClone(state);
  if (s.club.sponsorId === sponsorId || comfortScore(s.club) < sp.minComfort) return state;
  const team = s.teams.find((t) => t.isUser)!;
  team.budget += sp.signing;
  s.club.sponsorId = sponsorId;
  s.news = [
    `Patrocinio ${sp.tier.toLowerCase()}: ${sp.name} firma con el club (+${sp.signing.toLocaleString("es-ES")} € y ${sp.perRound.toLocaleString("es-ES")} € por jornada).`,
    ...s.news,
  ].slice(0, 25);
  return s;
}

/** Organiza un evento del club: cuesta dinero pero abre subvenciones. */
export function holdEvent(state: GameState, kind: string): GameState {
  const s: GameState = structuredClone(state);
  const team = s.teams.find((t) => t.isUser)!;
  if (team.budget < EVENT_COST) return state;
  team.budget -= EVENT_COST;
  s.club.eventsHeld += 1;
  team.players.forEach((p) => (p.morale = Math.min(99, p.morale + 2)));
  const msg = `Evento ${s.club.eventsHeld}: ${kind} en la sala de juego (-${EVENT_COST.toLocaleString("es-ES")} €). Sube la moral y el prestigio del club.`;
  s.club.eventLog = [msg, ...s.club.eventLog].slice(0, 15);
  s.news = [msg, ...s.news].slice(0, 25);
  return s;
}

/** Solicita una subvención (una vez por temporada). */
export function claimGrant(state: GameState, grantId: string): GameState {
  const g = GRANTS.find((x) => x.id === grantId);
  if (!g) return state;
  const s: GameState = structuredClone(state);
  if (s.club.grantsClaimed.includes(grantId) || s.club.eventsHeld < g.events) return state;
  const team = s.teams.find((t) => t.isUser)!;
  team.budget += g.reward;
  s.club.grantsClaimed = [...s.club.grantsClaimed, grantId];
  s.news = [
    `Subvención ${g.scope.toLowerCase()}: ${g.name} concedida (+${g.reward.toLocaleString("es-ES")} €).`,
    ...s.news,
  ].slice(0, 25);
  return s;
}

export const EVENT_KINDS = [
  "Torneo social de partidas rápidas",
  "Simultáneas con un maestro invitado",
  "Clases abiertas para escolares",
  "Exhibición de ajedrez a la ciega",
  "Jornada de puertas abiertas",
];
