import {
  PIECE_KEYS,
  SKILL_KEYS,
  SKILL_LABEL,
  snapshotPlayer,
  PIECE_LABEL,
  type Fixture,
  type GameState,
  type MatchResult,
  type PieceKey,
  type Player,
  type Preseason,
  type SkillKey,
  type Campaign,
  type CampaignObjective,
  type Team,
  type TrainingKey,
  type WorldLeague,
} from "./types";
import { clubIncome, fatigueRelief, moraleBonus, newClubHouse, trainingBonus } from "./club";
import {
  autoTrainingCost,
  festivalLevelBonus,
  festivalStarBonus,
  fatigueStaffRelief,
  filialEligible,
  filialMinRankLabel,
  makeStaffMarket,
  moraleStaffBonus,
  roleLabel,
  seniorTrainingBonus,
  staffWages,
  STAFF_RETIREMENT_AGE,
  youthTrainingBonus,
} from "./staff";


export const BOARDS = 4;

let seed = 20261;
function rnd() {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
}
export function setSeed(s: number) {
  seed = s % 4294967296;
}
function ri(min: number, max: number) {
  return Math.floor(rnd() * (max - min + 1)) + min;
}
function pick<T>(arr: T[]): T {
  return arr[Math.floor(rnd() * arr.length)]!;
}

const FIRST = [
  "Iván","Marc","Leire","Pau","Sofía","Diego","Nuria","Hugo","Aitor","Clara","Álvaro","Irene",
  "Ruslan","Anya","Petar","Milena","Kasper","Nadia","Tomas","Elin","Youssef","Karim","Jonas","Lucía",
];
const LAST = [
  "Serrano","Vidal","Ortega","Bermejo","Kovalenko","Petrosyan","Nielsen","Almeida","Ferrer","Ruano",
  "Mladenov","Halvorsen","Baptista","Molnar","Ricci","Duarte","Sanz","Ibáñez","Novak","Karlsson",
];
const COUNTRIES = ["ESP", "ESP", "ESP", "UKR", "ARM", "DEN", "POR", "BUL", "ITA", "SWE", "MAR", "HUN"];

/** Escalera de categorías, de la más alta (0) a la más baja. */
export const DIVISIONS: Array<{ name: string; scope: string; level: number; prize: number }> = [
  { name: "Primera División", scope: "Nacional", level: 84, prize: 260000 },
  { name: "Segunda División", scope: "Nacional", level: 76, prize: 180000 },
  { name: "División de Honor", scope: "Autonómica", level: 69, prize: 120000 },
  { name: "Primera Autonómica", scope: "Autonómica", level: 63, prize: 85000 },
  { name: "Segunda Autonómica", scope: "Autonómica", level: 57, prize: 60000 },
  { name: "Primera Provincial", scope: "Provincial", level: 51, prize: 42000 },
  { name: "Segunda Provincial", scope: "Provincial", level: 45, prize: 30000 },
];

export const START_DIVISION = DIVISIONS.length - 1;
/** La liga de canteras se disputa siempre en categoría Promoción. */
export const YOUTH_DIVISION_NAME = "Promoción (4 tableros)";

export function divisionName(i: number) {
  return DIVISIONS[Math.max(0, Math.min(DIVISIONS.length - 1, i))]!.name;
}

/** Clubes inspirados en los equipos de la Comunitat Valenciana. */
const CLUB_POOL: Array<[string, string, string]> = [
  ["Club Escacs Alaquàs", "ALQ", "Alaquàs"],
  ["Escacs Aldaia", "ALD", "Aldaia"],
  ["Ajedrez Alzira", "ALZ", "Alzira"],
  ["Andreu Paterna", "AND", "Paterna"],
  ["Ateneu Marítim", "ATM", "València"],
  ["Alfil Castellonense", "AFC", "Castelló"],
  ["Escacs Benetússer", "BEN", "Benetússer"],
  ["Club Ajedrez Benifaió", "BNF", "Benifaió"],
  ["Escacs Burjassot", "BUR", "Burjassot"],
  ["Capablanca Cullera", "CAP", "Cullera"],
  ["Escacs Carcaixent", "CAR", "Carcaixent"],
  ["Camp de Morvedre", "CMV", "Sagunt"],
  ["Chaturanga Xàtiva", "CHT", "Xàtiva"],
  ["Escacs Cheste", "CHE", "Cheste"],
  ["Círculo Mercantil", "CIM", "València"],
  ["Ciutat Vella", "CIV", "València"],
  ["Escacs Albal", "ALB", "Albal"],
  ["Escacs Massanassa", "MAS", "Massanassa"],
  ["Almussafes 64", "ALM", "Almussafes"],
  ["Dama Roja", "DRO", "València"],
  ["Dama Negra", "DNE", "Alacant"],
  ["El Drac Negre", "DRN", "Gandia"],
  ["Enric Valor", "ENV", "Alacant"],
  ["Escacs Algemesí", "ALG", "Algemesí"],
  ["Escacs l'Olleria", "OLL", "l'Olleria"],
  ["Ajedrez Novelda", "NOV", "Novelda"],
  ["Ribera Baixa", "RBX", "Sueca"],
  ["Escola d'Escacs Castelló", "ECS", "Castelló"],
  ["EVA Manises", "EVA", "Manises"],
  ["Foment Gandia", "FGA", "Gandia"],
  ["Gambit Benimaclet", "GBM", "València"],
  ["Escacs Ibi", "IBI", "Ibi"],
  ["Jaque Mate Elx", "JME", "Elx"],
  ["Escacs Alberic", "ABR", "Alberic"],
  ["La Vila Joiosa", "LVJ", "La Vila"],
  ["Escacs Meliana", "MEL", "Meliana"],
  ["Escacs Mislata", "MIS", "Mislata"],
  ["Escacs Moncada", "MON", "Moncada"],
  ["Monteolivete", "MOL", "València"],
  ["Escacs Oliva", "OLI", "Oliva"],
  ["Primitiva Xàtiva", "PXA", "Xàtiva"],
  ["Rafa Bayarri", "RBY", "València"],
  ["Escacs Sueca", "SUE", "Sueca"],
  ["Tabiya Alcoi", "TAB", "Alcoi"],
  ["Tauler Santapoler", "TSP", "Santa Pola"],
  ["Escacs Utiel", "UTI", "Utiel"],
  ["Vila-real 64", "VLR", "Vila-real"],
  ["Escacs Villena", "VIL", "Villena"],
  ["Voltors Xàbia", "VOX", "Xàbia"],
  ["Zugzwang Silla", "ZUG", "Silla"],
  ["Salt del Cavall", "SDC", "Alacant"],
  ["Jove Puçol", "JPU", "Puçol"],
  ["Ruy López d'Elda", "RLE", "Elda"],
  ["Escacs Borriana", "BOR", "Borriana"],
  ["Talaia Altea", "TAL", "Altea"],
  ["Camp de Túria", "CTU", "Llíria"],
  ["Fast Carlet", "FCA", "Carlet"],
  ["Arturo Pomar", "APO", "Alacant"],
  ["El Campello Escacs", "CAM", "El Campello"],
  ["Escacs Riba-roja", "RIB", "Riba-roja"],
];


const COMBOS = [
  "Dama + Caballo mortífero",
  "Pareja de alfiles",
  "Torres dobladas en columna abierta",
  "Caballo de puesto avanzado",
  "Finales de torre y peones",
  "Ataque al rey con torre y alfil",
  "Dama y torre en séptima",
  "Estructura de peones y rey activo",
];

/** Potencial máximo: valor innato con decimales, distinto para cada jugador. */
export function randomPM(base: number): number {
  const raw = Math.max(35, Math.min(99, base + ri(-4, 16) + rnd()));
  return Math.round(raw * 100) / 100;
}

/** Tope real de entrenamiento de un rasgo: nunca por encima del PM. */
export function trainingCap(p: Player): number {
  const pm = p.pm ?? p.potential;
  return Math.min(99, Math.floor(pm), Math.max(p.potential, 10));
}

export function computeElo(p: Player): number {
  const s = SKILL_KEYS.reduce((a, k) => a + p.skills[k]!, 0) / SKILL_KEYS.length;
  const pc = PIECE_KEYS.reduce((a, k) => a + p.pieces[k]!, 0) / PIECE_KEYS.length;
  const pm = p.pm ?? p.potential ?? 60;
  // con todo a 99 y PM 99 el techo del juego es 3000 Elo
  return Math.round(1100 + (s * 0.72 + pc * 0.28) * 13.5 + (pm / 99) * 563.5);
}

function makePlayer(level: number): Player {
  const base = level;
  const skills = {} as Record<SkillKey, number>;
  SKILL_KEYS.forEach((k) => {
    skills[k] = Math.max(10, Math.min(99, base + ri(-14, 14)));
  });
  const pieces = {} as Record<PieceKey, number>;
  PIECE_KEYS.forEach((k) => {
    pieces[k] = Math.max(10, Math.min(99, base + ri(-16, 16)));
  });
  const age = ri(16, 42);
  const p: Player = {
    id: Math.random().toString(36).slice(2, 10),
    name: `${pick(FIRST)} ${pick(LAST)}`,
    country: pick(COUNTRIES),
    age,
    skills,
    pieces,
    combo: pick(COMBOS),
    potential: Math.min(99, base + (age < 22 ? ri(8, 20) : ri(0, 6))),
    pm: randomPM(base),
    form: ri(45, 80),
    fatigue: ri(0, 15),
    morale: ri(55, 85),
    salary: 0,
    elo: 0,
    contractYears: ri(1, 4),
    played: 0,
    points: 0,
  };
  p.potential = Math.min(p.potential, Math.floor(p.pm));
  p.elo = computeElo(p);
  p.salary = Math.round((p.elo - 1000) * 9);
  p.seasonStart = snapshotPlayer(p);
  return p;
}

function makeTeam(
  id: string,
  entry: [string, string, string],
  level: number,
  isUser: boolean,
  name?: string,
): Team {
  const [cname, short, city] = entry;
  const players = Array.from({ length: 7 }, () => makePlayer(level + ri(-4, 4)));
  players.sort((a, b) => b.elo - a.elo);
  return {
    id,
    name: name ?? cname,
    short,
    city,
    isUser,
    players,
    youth: makeYouth(6, Math.max(38, level - 12)),
    budget: isUser ? 120000 : 100000,
  };
}

/** Genera los 7 rivales de una categoría (el usuario ocupa la octava plaza). */
export function makeRivals(division: number, seasonTag: number): Team[] {
  const level = DIVISIONS[Math.max(0, Math.min(DIVISIONS.length - 1, division))]!.level;
  const pool = [...CLUB_POOL].sort(() => rnd() - 0.5).slice(0, 7);
  return pool.map((entry, i) => makeTeam(`r${seasonTag}-${i}`, entry, level + ri(-4, 5), false));
}

/** Resto de categorías del juego: 8 clubes por división, simuladas cada jornada. */
export function makeWorld(userDivision: number, seasonTag: number): WorldLeague[] {
  return DIVISIONS.map((_, division) => division)
    .filter((division) => division !== userDivision)
    .map((division) => {
      const level = DIVISIONS[division]!.level;
      const pool = [...CLUB_POOL].sort(() => rnd() - 0.5).slice(0, 8);
      const teams = pool.map((entry, i) => makeTeam(`w${seasonTag}-${division}-${i}`, entry, level + ri(-4, 5), false));
      return { division, teams, fixtures: makeFixtures(teams), results: [] as MatchResult[] };
    });
}


export function makeFixtures(teams: Team[]): Fixture[] {
  const ids = teams.map((t) => t.id);
  const n = ids.length;
  const rounds: Fixture[] = [];
  const arr = [...ids];
  for (let r = 0; r < n - 1; r++) {
    for (let i = 0; i < n / 2; i++) {
      const home = arr[i]!;
      const away = arr[n - 1 - i]!;
      rounds.push(r % 2 === 0 ? { round: r + 1, homeId: home, awayId: away } : { round: r + 1, homeId: away, awayId: home });
    }
    arr.splice(1, 0, arr.pop()!);
  }
  // vuelta
  const second = rounds.map((f) => ({ round: f.round + (n - 1), homeId: f.awayId, awayId: f.homeId }));
  return [...rounds, ...second];
}

export const YOUTH_BOARDS = 3;
export const MAX_YOUTH = 10;
export const SCOUT_COST = 9000;

/** Jugador de cantera: joven, flojo hoy, con techo alto. */
export function makeYouthPlayer(level: number): Player {
  const p = makePlayer(Math.max(20, level));
  p.age = ri(12, 19);
  const raw = Math.max(18, Math.min(70, level - (19 - p.age) * 3 + ri(-6, 6)));
  SKILL_KEYS.forEach((k) => (p.skills[k] = Math.max(12, Math.min(90, raw + ri(-10, 10)))));
  PIECE_KEYS.forEach((k) => (p.pieces[k] = Math.max(12, Math.min(90, raw + ri(-12, 12)))));
  p.elo = computeElo(p);
  p.pm = randomPM(raw + ri(10, 28));
  p.potential = Math.min(99, raw + ri(14, 34), Math.floor(p.pm));
  p.elo = computeElo(p);
  p.salary = Math.round((p.elo - 900) * 2);
  p.form = ri(45, 75);
  p.fatigue = 0;
  p.played = 0;
  p.points = 0;
  return p;
}

export function makeYouth(count: number, level: number): Player[] {
  return Array.from({ length: count }, () => makeYouthPlayer(level)).sort((a, b) => b.potential - a.potential);
}

export function makeFreeAgents(count: number, level: number): Player[] {
  return Array.from({ length: count }, () => makePlayer(level + ri(-10, 12))).sort((a, b) => b.elo - a.elo);
}

/** Precio de traspaso de un jugador libre, en euros. */
export function playerValue(p: Player): number {
  const ageMod = p.age < 23 ? 1.25 : p.age > 36 ? 0.65 : 1;
  const potMod = 1 + Math.max(0, p.potential - p.elo / 25) * 0.01;
  return Math.max(4000, Math.round(((p.elo - 1250) * 58 * ageMod * potMod) / 500) * 500);
}

export const MIN_SQUAD = 5;
export const MAX_SQUAD = 10;

/** Filiales (equipos B, C y D): amplían plantilla y cantera, pero cuestan dinero. */
export const FILIAL_LETTERS = ["B", "C", "D"];
export const FILIAL_COST = [55000, 85000, 120000];
export const FILIAL_UPKEEP = 1500;
export const FILIAL_SQUAD_SLOTS = 4;
export const FILIAL_YOUTH_SLOTS = 3;

type WithFiliales = { filiales?: { id: string }[] };
export function filialCount(s: WithFiliales) {
  return s.filiales?.length ?? 0;
}
export function squadLimit(s: WithFiliales) {
  return MAX_SQUAD + filialCount(s) * FILIAL_SQUAD_SLOTS;
}
export function youthLimit(s: WithFiliales) {
  return MAX_YOUTH + filialCount(s) * FILIAL_YOUTH_SLOTS;
}
export function nextFilialCost(s: WithFiliales) {
  return FILIAL_COST[filialCount(s)] ?? null;
}

/** Crea el siguiente filial del club (B, C o D). */
export function createFilial(state: GameState): GameState {
  const s: GameState = structuredClone(state);
  const n = filialCount(s);
  const letter = FILIAL_LETTERS[n];
  const cost = FILIAL_COST[n];
  if (!letter || cost === undefined) return state;
  const club = s.teams.find((t) => t.isUser)!;
  if (club.budget < cost) return state;
  club.budget -= cost;
  s.filiales.push({
    id: `fil-${letter}`,
    letter,
    division: Math.min(DIVISIONS.length - 1, s.division + 1 + n),
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    pts: 0,
    rivalPts: Array.from({ length: 7 }, () => 0),
  });
  const msg = `${club.name} "${letter}" inscrito en ${divisionName(Math.min(DIVISIONS.length - 1, s.division + 1 + n))} por ${cost.toLocaleString("es-ES")} €: +${FILIAL_SQUAD_SLOTS} plazas de plantilla y +${FILIAL_YOUTH_SLOTS} de cantera.`;
  s.news = [msg, ...s.news].slice(0, 25);
  return s;
}


export const TRAINING_KEYS: TrainingKey[] = [...SKILL_KEYS, ...PIECE_KEYS];

export function trainingLabel(key: TrainingKey): string {
  return (SKILL_KEYS as string[]).includes(key)
    ? SKILL_LABEL[key as SkillKey]
    : PIECE_LABEL[key as PieceKey];
}

export function traitValue(p: Player, key: TrainingKey): number {
  return (SKILL_KEYS as string[]).includes(key) ? p.skills[key as SkillKey]! : p.pieces[key as PieceKey]!;
}

export function traitAverage(players: Player[], key: TrainingKey): number {
  if (players.length === 0) return 0;
  return Math.round(players.reduce((a, p) => a + traitValue(p, key), 0) / players.length);
}

/** Objetivos semanales de la campaña de entrenamientos. */
export function makeObjectives(week: number, team: Team): CampaignObjective[] {
  const pool = [...TRAINING_KEYS].sort(() => rnd() - 0.5).slice(0, 3);
  const squad = [...team.players, ...team.youth];
  return pool.map((key, i) => {
    const label = trainingLabel(key);
    const type: CampaignObjective["type"] = i === 0 ? "gain" : i === 1 ? "assign" : "avg";
    if (type === "gain") {
      const target = 2 + Math.floor(week / 4);
      return {
        id: `w${week}-${key}-gain`,
        type,
        key,
        target,
        reward: 6000 + target * 1500,
        title: `Progreso en ${label}`,
        detail: `Suma +${target} puntos de mejora en ${label} entre todo el club durante la jornada.`,
        done: false,
        result: 0,
      };
    }
    if (type === "assign") {
      const target = Math.max(2, Math.min(4, Math.round(squad.length / 3)));
      return {
        id: `w${week}-${key}-assign`,
        type,
        key,
        target,
        reward: 4000,
        title: `Bloque de ${label}`,
        detail: `Ten al menos ${target} jugadores entrenando ${label} al jugar la jornada.`,
        done: false,
        result: 0,
      };
    }
    const target = Math.min(96, traitAverage(team.players, key) + 1);
    return {
      id: `w${week}-${key}-avg`,
      type,
      key,
      target,
      reward: 7500,
      title: `Media de ${label}`,
      detail: `Alcanza una media de ${target} en ${label} en el primer equipo.`,
      done: false,
      result: 0,
    };
  });
}

export function newCampaign(week: number, team: Team): Campaign {
  return {
    week,
    objectives: makeObjectives(week, team),
    history: [],
    totalEarned: 0,
    completed: 0,
    streak: 0,
    bestStreak: 0,
  };
}

/** Valor actual de un objetivo (para mostrar progreso en vivo). */
export function objectiveProgress(
  o: CampaignObjective,
  team: Team,
  training: Record<string, TrainingKey>,
  gains: Record<string, number> = {},
): number {
  if (o.type === "avg") return traitAverage(team.players, o.key);
  if (o.type === "assign")
    return [...team.players, ...team.youth].filter((p) => training[p.id] === o.key).length;
  return gains[o.key] ?? 0;
}

const TOWNS = [
  "Villalba de los Peones",
  "Alcalá del Enroque",
  "San Martín del Tablero",
  "Puebla de Caissa",
  "Torrejón de la Dama",
  "Monteagudo del Jaque",
  "Ribera del Alfil",
];

export const FATIGUE_LIMIT = 70;

export function makePreseason(): Preseason {
  const towns = [...TOWNS].sort(() => rnd() - 0.5).slice(0, 3);
  return {
    invites: towns.map((town, i) => {
      const gain = 1 + (i === 2 ? 1 : 0);
      const fatigue = 18 + i * 9;
      return {
        id: `inv-${town}-${i}`,
        town,
        detail: `Torneo amistoso en ${town}: +${gain} en todos los rasgos, +${fatigue} de fatiga.`,
        fatigue,
        gain,
        fee: 2000 + i * 1500,
        done: false,
      };
    }),
    festivalDone: false,
    log: [],
  };
}

/** Aplica un amistoso de pretemporada a los jugadores convocados (por defecto, todos). */
export function applyInvite(state: GameState, inviteId: string, squadIds?: string[]): GameState {
  const s: GameState = structuredClone(state);
  const inv = s.preseason.invites.find((i) => i.id === inviteId);
  if (!inv || inv.done) return state;
  const club = s.teams.find((t) => t.isUser)!;
  const called = squadIds && squadIds.length ? club.players.filter((p) => squadIds.includes(p.id)) : club.players;
  if (!called.length) return state;
  let burned = 0;
  called.forEach((p) => {
    SKILL_KEYS.forEach((k) => (p.skills[k] = Math.min(99, p.skills[k]! + inv.gain)));
    PIECE_KEYS.forEach((k) => (p.pieces[k] = Math.min(99, p.pieces[k]! + inv.gain)));
    p.fatigue = Math.min(100, p.fatigue + inv.fatigue);
    if (p.fatigue > FATIGUE_LIMIT) {
      burned++;
      p.morale = Math.max(20, p.morale - 12);
      SKILL_KEYS.forEach((k) => (p.skills[k] = Math.max(10, p.skills[k]! - 1)));
      PIECE_KEYS.forEach((k) => (p.pieces[k] = Math.max(10, p.pieces[k]! - 1)));
    }
    p.elo = computeElo(p);
  });
  inv.done = true;
  club.budget += inv.fee;
  const msg = `Amistoso en ${inv.town} con ${called.length} convocados: +${inv.gain} en todos los rasgos y +${inv.fatigue} de fatiga${
    burned ? `. ${burned} jugador(es) pasan de ${FATIGUE_LIMIT} de fatiga: -1 en todo y moral a la baja.` : "."
  }`;
  s.preseason.log = [msg, ...s.preseason.log];
  s.news = [msg, ...s.news].slice(0, 25);
  return s;
}

/** Torneo de las fiestas del pueblo: puede atraer un jugador gratis. */
export function runFestival(state: GameState): { state: GameState; signed: Player | null } {
  const s: GameState = structuredClone(state);
  if (s.preseason.festivalDone) return { state, signed: null };
  s.preseason.festivalDone = true;
  const club = s.teams.find((t) => t.isUser)!;
  const roll = rnd();
  let msg: string;
  let signed: Player | null = null;
  if (roll < 0.8 && club.players.length < squadLimit(s)) {
    const star = rnd() < 0.0625 + festivalStarBonus(s); // 5% del total de partidas (+ redes sociales)
    const p = makePlayer(star ? 92 : 54 + ri(-6, 10) + festivalLevelBonus(s));
    if (star) {
      SKILL_KEYS.forEach((k) => (p.skills[k] = Math.max(p.skills[k]!, 88 + ri(0, 11))));
      PIECE_KEYS.forEach((k) => (p.pieces[k] = Math.max(p.pieces[k]!, 86 + ri(0, 13))));
      p.potential = 99;
      p.elo = computeElo(p);
      p.salary = Math.round((p.elo - 1000) * 9);
    }
    club.players.push(p);
    s.training[p.id] = "medioJuego";
    signed = p;
    msg = star
      ? `¡Fiestas del pueblo! Una estrella, ${p.name} (Elo ${p.elo}), firma gratis por ${club.name}.`
      : `Fiestas del pueblo: ${p.name} (Elo ${p.elo}) se enamora del club y ficha gratis.`;
  } else if (club.players.length >= squadLimit(s)) {
    msg = "Fiestas del pueblo: gran ambiente, pero la plantilla está llena y nadie pudo firmar.";
  } else {
    msg = "Fiestas del pueblo: buen torneo, pero ningún jugador se quedó en el club.";
  }
  s.preseason.log = [msg, ...s.preseason.log];
  s.news = [msg, ...s.news].slice(0, 25);
  return { state: s, signed };
}

/** Cierra la pretemporada y arranca la liga. */
export function startLeague(state: GameState): GameState {
  const s: GameState = structuredClone(state);
  s.phase = "liga";
  s.news = [`Arranca la Interclubs ${s.season}. ¡Suerte, ${s.managerName}!`, ...s.news].slice(0, 25);
  return s;
}

/** Fin de temporada: ascensos, descensos, nueva liga y pretemporada. */
export function startNewSeason(state: GameState): GameState {
  const s: GameState = structuredClone(state);
  const club = s.teams.find((t) => t.isUser)!;
  const table = standings(s);
  const idx = table.findIndex((r) => r.team.id === club.id);
  const pos = idx + 1;
  const oldDivision = s.division;
  let movement = "Continúa en la misma categoría.";
  if (pos > 0) {
    if (pos <= 2 && s.division > 0) {
      s.division -= 1;
      movement = `¡Ascenso a ${divisionName(s.division)}!`;
    } else if (pos >= 7 && s.division < DIVISIONS.length - 1) {
      s.division += 1;
      movement = `Descenso a ${divisionName(s.division)}.`;
    }
    s.palmares = [
      { season: s.season, position: pos, points: table[idx]!.pts, division: oldDivision, movement },
      ...(s.palmares ?? []),
    ].slice(0, 20);
    if (pos === 1) {
      s.club.trophies = [
        {
          id: `t-liga-${s.season}`,
          season: s.season,
          title: `Campeón de ${divisionName(oldDivision)}`,
          detail: `${club.name} gana la liga con ${table[idx]!.pts} puntos.`,
          icon: "🏆",
          kind: "liga" as const,
        },
        ...s.club.trophies,
      ].slice(0, 40);
    }
    if (movement.startsWith("¡Ascenso")) {
      s.club.trophies = [
        {
          id: `t-asc-${s.season}`,
          season: s.season,
          title: `Ascenso a ${divisionName(s.division)}`,
          detail: `Temporada ${s.season}: el club sube de categoría.`,
          icon: "🎖",
          kind: "ascenso" as const,
        },
        ...s.club.trophies,
      ].slice(0, 40);
    }
    const youthTable = standings(s, "youth");
    if (youthTable[0]?.team.id === club.id) {
      s.club.trophies = [
        {
          id: `t-cantera-${s.season}`,
          season: s.season,
          title: `Campeón de ${YOUTH_DIVISION_NAME}`,
          detail: `La cantera gana su liga en la temporada ${s.season}.`,
          icon: "🥇",
          kind: "cantera" as const,
        },
        ...s.club.trophies,
      ].slice(0, 40);
    }
    if (s.club.eventsHeld >= 10) {
      s.club.trophies = [
        {
          id: `t-evento-${s.season}`,
          season: s.season,
          title: "Placa a la labor social",
          detail: `${s.club.eventsHeld} eventos organizados en la temporada ${s.season}.`,
          icon: "🏅",
          kind: "evento" as const,
        },
        ...s.club.trophies,
      ].slice(0, 40);
    }
  }

  // premio en metálico por categoría y clasificación
  const prize = Math.round(DIVISIONS[oldDivision]!.prize * (pos ? (9 - pos) / 8 : 0.4));
  club.budget += prize;

  s.season += 1;
  s.round = 1;
  s.phase = "pretemporada";
  s.results = [];
  s.youthResults = [];

  // rivales nuevos acordes a la categoría
  const rivals = makeRivals(s.division, s.season);
  s.teams = [club, ...rivals];
  rivals.forEach((t) => [...t.players, ...t.youth].forEach((p) => (s.training[p.id] = "medioJuego")));

  s.fixtures = makeFixtures(s.teams);
  s.youthFixtures = makeFixtures(s.teams);
  s.preseason = makePreseason();
  s.club.eventsHeld = 0;
  s.club.grantsClaimed = [];
  s.world = makeWorld(s.division, s.season);
  // los filiales sólo ascienden si acaban entre los dos primeros de su liga
  s.filiales.forEach((f) => {
    if (!f.rivalPts || f.rivalPts.length !== 7) f.rivalPts = Array.from({ length: 7 }, () => 0);
    const pos = f.rivalPts.filter((pts) => pts > f.pts).length + 1;
    let move: string;
    if (pos <= 2 && f.division > s.division + 1) {
      f.division -= 1;
      move = `acaba ${pos}º y asciende a ${divisionName(f.division)}`;
    } else if (pos <= 2) {
      move = `acaba ${pos}º, pero no puede subir por encima del primer equipo`;
    } else if (pos >= 7 && f.division < DIVISIONS.length - 1) {
      f.division += 1;
      move = `acaba ${pos}º y desciende a ${divisionName(f.division)}`;
    } else {
      move = `acaba ${pos}º y sigue en ${divisionName(f.division)}`;
    }
    f.division = Math.max(s.division + 1, Math.min(DIVISIONS.length - 1, f.division));
    s.news.unshift(`Equipo ${f.letter}: ${move}.`);
    f.played = 0;
    f.won = 0;
    f.drawn = 0;
    f.lost = 0;
    f.pts = 0;
    f.rivalPts = Array.from({ length: 7 }, () => 0);
  });
  [club].forEach((t) => {
    [...t.players, ...t.youth].forEach((p) => (p.seasonStart = snapshotPlayer(p)));
    t.players.forEach((p) => {
      p.age += 1;
      p.contractYears = Math.max(0, p.contractYears - 1);
      p.played = 0;
      p.points = 0;
      p.fatigue = 0;
      p.form = 60;
      applyAgeing(p, s);
      p.elo = computeElo(p);
    });
    t.youth.forEach((p) => {
      p.age += 1;
      p.played = 0;
      p.points = 0;
      p.fatigue = 0;
      p.elo = computeElo(p);
    });
    // retiradas
    const retiring = t.players.filter((p) => p.age >= 60 && rnd() < 0.35);
    retiring.forEach((p) => {
      s.news.unshift(`${p.name} (${p.age} años) cuelga las piezas y se retira del ajedrez de competición.`);
    });
    if (t.players.length - retiring.length >= MIN_SQUAD) {
      const ids = new Set(retiring.map((p) => p.id));
      t.players = t.players.filter((p) => !ids.has(p.id));
      s.lineup = s.lineup.filter((id) => !ids.has(id));
      if (!s.retired) s.retired = [];
      retiring.forEach((p) => {
        s.retired.unshift({
          id: p.id,
          name: p.name,
          age: p.age,
          elo: p.elo,
          season: s.season,
          games: p.played,
          points: p.points,
          tribute: false,
        });
      });
    }
    t.players
      .filter((p) => p.age >= 58 && p.age < 60)
      .forEach((p) => s.news.unshift(`${p.name} anuncia que esta será una de sus últimas temporadas.`));

    // contratos terminados: quedan libres y vuelven al mercado
    const expiring = t.players.filter((p) => p.contractYears <= 0);
    if (expiring.length && t.players.length - expiring.length >= MIN_SQUAD) {
      const out = new Set(expiring.map((p) => p.id));
      t.players = t.players.filter((p) => !out.has(p.id));
      s.lineup = s.lineup.filter((id) => !out.has(id));
      s.market = [...expiring, ...s.market].slice(0, 14);
      expiring.forEach((p) => s.news.unshift(`${p.name} acaba contrato y deja el club como agente libre.`));
    } else if (expiring.length) {
      expiring.forEach((p) => {
        p.contractYears = 1;
        s.news.unshift(`${p.name} renueva un año más: no había plantilla suficiente para dejarle salir.`);
      });
    }
  });

  // contratos, edad y retiradas del cuerpo técnico
  if (!s.staffHired) s.staffHired = {};
  Object.entries(s.staffHired).forEach(([role, cand]) => {
    if (!cand) return;
    cand.age += 1;
    if (cand.age >= STAFF_RETIREMENT_AGE) {
      s.staffHired[role] = null;
      delete s.staffContracts[role];
      s.news.unshift(
        `${cand.name} se retira a los ${cand.age} años tras una vida dedicada al club. El puesto de ${roleLabel(role as never).toLowerCase()} queda libre.`,
      );
      return;
    }
    const left = (s.staffContracts[role] ?? 1) - 1;
    if (left <= 0) {
      s.staffHired[role] = null;
      delete s.staffContracts[role];
      s.news.unshift(`Termina el contrato del ${roleLabel(role as never).toLowerCase()}. El puesto queda libre.`);
    } else {
      s.staffContracts[role] = left;
    }
  });

  s.lineup = club.players.slice(0, BOARDS).map((p) => p.id);
  s.market = makeFreeAgents(8, Math.max(45, DIVISIONS[s.division]!.level - 4));
  s.campaign = newCampaign(1, club);
  s.news = [
    `Temporada ${s.season} en ${divisionName(s.division)}. ${movement} Premio de la temporada anterior: +${prize.toLocaleString("es-ES")} €.`,
    ...s.news,
  ].slice(0, 25);
  return s;
}

export function newGame(clubName: string, managerName: string): GameState {
  setSeed(Date.now() % 100000);
  const division = START_DIVISION;
  const rivals = makeRivals(division, 2026);
  const user = makeTeam("t0", ["", "USR", "València"], DIVISIONS[division]!.level, true, clubName);
  user.short = clubName.slice(0, 3).toUpperCase();
  const teams = [user, ...rivals];
  const training: Record<string, TrainingKey> = {};
  teams.forEach((t) => [...t.players, ...t.youth].forEach((p) => (training[p.id] = "medioJuego")));
  return {
    clubName,
    managerName,
    season: 2026,
    round: 1,
    phase: "pretemporada",
    division,
    filiales: [],
    preseason: makePreseason(),
    teams,
    fixtures: makeFixtures(teams),
    results: [],
    training,
    lineup: user.players.slice(0, BOARDS).map((p) => p.id),
    market: makeFreeAgents(8, DIVISIONS[division]!.level - 4),
    youthFixtures: makeFixtures(teams),
    youthResults: [],
    campaign: newCampaign(1, user),
    palmares: [],
    club: newClubHouse(),
    achievements: [],
    retired: [],
    staffHired: {},
    staffMarket: makeStaffMarket(),
    staffContracts: {},
    autoTraining: false,
    world: makeWorld(division, 2026),
    news: [
      `${managerName} toma las riendas de ${clubName}. Comienza la Interclubs 2026 en ${divisionName(division)}.`,
    ],
  };
}



/** A partir de los 40 años el nivel baja lentamente cada temporada. */
export function applyAgeing(p: Player, s?: GameState) {
  if (p.age < 40) return;
  const drop = p.age >= 55 ? 3 : p.age >= 48 ? 2 : 1;
  SKILL_KEYS.forEach((k) => (p.skills[k] = Math.max(10, p.skills[k] - drop)));
  PIECE_KEYS.forEach((k) => (p.pieces[k] = Math.max(10, p.pieces[k] - drop)));
  p.potential = Math.max(20, p.potential - drop);
  if (s && p.age === 40) s.news.unshift(`${p.name} cumple 40 años: empieza a notar el peso de las partidas largas.`);
}

function strength(p: Player) {

  const s = p.skills;
  const core =
    s.aperturas * 0.16 +
    s.medioJuego * 0.2 +
    s.finales * 0.16 +
    s.calculo * 0.14 +
    s.posicional * 0.12 +
    s.tactica * 0.14 +
    s.problemista * 0.08;
  const pieceAvg = PIECE_KEYS.reduce((a, k) => a + p.pieces[k]!, 0) / PIECE_KEYS.length;
  const stamina = (s.resistencia - 50) * 0.12 - p.fatigue * 0.25;
  const formMod = (p.form - 60) * 0.12 + (p.morale - 60) * 0.06;
  return core * 0.75 + pieceAvg * 0.25 + stamina + formMod;
}

function bestPiece(p: Player) {
  return PIECE_KEYS.reduce((a, k) => (p.pieces[k] > p.pieces[a] ? k : a), PIECE_KEYS[0]!);
}

function narrate(w: Player, l: Player | null, draw: boolean) {
  if (draw) return `Tablas tras una larga maniobra en un final de ${PIECE_LABEL[bestPiece(w)].toLowerCase()}.`;
  return `${w.name} impone su juego con ${PIECE_LABEL[bestPiece(w)].toLowerCase()} y tumba a ${l!.name}.`;
}

export function simulateBoard(home: Player, away: Player, board: number) {
  const diff = strength(home) - strength(away) + 1.5; // ventaja de blancas/local
  const pHome = 1 / (1 + Math.pow(10, -diff / 22));
  const drawChance = Math.max(0.1, 0.34 - Math.abs(diff) * 0.008);
  const r = rnd();
  let score: number;
  let story: string;
  if (r < drawChance) {
    score = 0.5;
    story = narrate(home, away, true);
  } else if (r < drawChance + (1 - drawChance) * pHome) {
    score = 1;
    story = narrate(home, away, false);
  } else {
    score = 0;
    story = narrate(away, home, false);
  }
  return { board, homePlayer: home.name, awayPlayer: away.name, score, story };
}

function aiLineup(t: Team) {
  return [...t.players].sort((a, b) => strength(b) - strength(a)).slice(0, BOARDS);
}

/** Mejor sección (de aperturas a resistencia) del jugador. */
export function bestSkill(p: Player): SkillKey {
  return SKILL_KEYS.reduce((a, k) => (p.skills[k] > p.skills[a] ? k : a), SKILL_KEYS[0]!);
}

/** Alineación que presentará un rival controlado por la máquina. */
export function rivalLineup(t: Team) {
  return aiLineup(t);
}

/** El rival acepta tablas si no tiene clara ventaja o llega muy cansado. */
export function drawAccepted(mine: Player, rival: Player, eval_: number) {
  const edge = strength(rival) - strength(mine) - eval_ * 4;
  return edge < 3 || rival.fatigue > 65;
}

export function playRound(state: GameState, agreedDraws?: number[], userScores?: number[]): GameState {
  const s: GameState = structuredClone(state);
  const fixtures = s.fixtures.filter((f) => f.round === s.round);
  const byId = new Map(s.teams.map((t) => [t.id, t]));

  // entrenamiento automático dirigido por el primer entrenador
  const autoClub = s.teams.find((t) => t.isUser);
  if (s.autoTraining && autoClub) {
    const cost = autoTrainingCost(s);
    autoClub.budget -= cost;
    s.news.unshift(`Entrenamiento automático del cuerpo técnico: -${cost.toLocaleString("es-ES")} €.`);
    [...autoClub.players, ...autoClub.youth].forEach((p) => {
      let best: TrainingKey = "medioJuego";
      let room = -1;
      TRAINING_KEYS.forEach((k) => {
        const r = trainingCap(p) - traitValue(p, k);
        if (r > room) {
          room = r;
          best = k;
        }
      });
      s.training[p.id] = best;
    });
  }

  fixtures.forEach((f) => {
    const home = byId.get(f.homeId)!;
    const away = byId.get(f.awayId)!;
    const hLine = home.isUser
      ? s.lineup.map((id) => home.players.find((p) => p.id === id)!).filter(Boolean)
      : aiLineup(home);
    const aLine = away.isUser
      ? s.lineup.map((id) => away.players.find((p) => p.id === id)!).filter(Boolean)
      : aiLineup(away);
    while (hLine.length < BOARDS) hLine.push(aiLineup(home)[hLine.length]!);
    while (aLine.length < BOARDS) aLine.push(aiLineup(away)[aLine.length]!);

    const boards: MatchResult["boards"] = [];
    let hs = 0;
    const userMatch = home.isUser || away.isUser;
    for (let b = 0; b < BOARDS; b++) {
      const res =
        userMatch && agreedDraws?.includes(b + 1)
          ? {
              board: b + 1,
              homePlayer: hLine[b]!.name,
              awayPlayer: aLine[b]!.name,
              score: 0.5,
              story: "Tablas pactadas a propuesta del capitán del equipo.",
            }
          : userMatch && userScores?.[b] !== undefined
            ? {
                board: b + 1,
                homePlayer: hLine[b]!.name,
                awayPlayer: aLine[b]!.name,
                score: home.isUser ? userScores[b]! : 1 - userScores[b]!,
                story: userScores[b] === 0.5 ? "Tablas tras una partida disputada en directo." : "Partida decidida en directo ante el público.",
              }
            : simulateBoard(hLine[b]!, aLine[b]!, b + 1);
      hs += res.score;
      boards.push(res);
      [hLine[b]!, aLine[b]!].forEach((p, i) => {
        p.played += 1;
        p.points += i === 0 ? res.score : 1 - res.score;
        p.fatigue = Math.min(100, p.fatigue + 12 + Math.max(0, 60 - p.skills.resistencia) * 0.2);
        const sc = i === 0 ? res.score : 1 - res.score;
        p.form = Math.max(20, Math.min(99, p.form + (sc - 0.5) * 14));
        p.morale = Math.max(20, Math.min(99, p.morale + (sc - 0.5) * 10));
      });
    }
    s.results.push({ round: s.round, homeId: home.id, awayId: away.id, homeScore: hs, awayScore: BOARDS - hs, boards });
  });

  // liga de canteras (alineaciones automáticas por fuerza)
  s.youthFixtures
    .filter((f) => f.round === s.round)
    .forEach((f) => {
      const home = byId.get(f.homeId)!;
      const away = byId.get(f.awayId)!;
      const hLine = [...home.youth].sort((a, b) => strength(b) - strength(a)).slice(0, YOUTH_BOARDS);
      const aLine = [...away.youth].sort((a, b) => strength(b) - strength(a)).slice(0, YOUTH_BOARDS);
      if (hLine.length < YOUTH_BOARDS || aLine.length < YOUTH_BOARDS) return;
      const boards: MatchResult["boards"] = [];
      let hs = 0;
      for (let b = 0; b < YOUTH_BOARDS; b++) {
        const res = simulateBoard(hLine[b]!, aLine[b]!, b + 1);
        hs += res.score;
        boards.push(res);
        [hLine[b]!, aLine[b]!].forEach((p, i) => {
          p.played += 1;
          p.points += i === 0 ? res.score : 1 - res.score;
          const sc = i === 0 ? res.score : 1 - res.score;
          p.form = Math.max(20, Math.min(99, p.form + (sc - 0.5) * 12));
          p.morale = Math.max(20, Math.min(99, p.morale + (sc - 0.5) * 8));
        });
      }
      s.youthResults.push({
        round: s.round,
        homeId: home.id,
        awayId: away.id,
        homeScore: hs,
        awayScore: YOUTH_BOARDS - hs,
        boards,
      });
    });

  // resto de categorías del juego
  if (!s.world) s.world = makeWorld(s.division, s.season);
  s.world.forEach((league) => {
    const wById = new Map(league.teams.map((t) => [t.id, t]));
    league.fixtures
      .filter((f) => f.round === s.round)
      .forEach((f) => {
        const home = wById.get(f.homeId);
        const away = wById.get(f.awayId);
        if (!home || !away) return;
        const hLine = aiLineup(home);
        const aLine = aiLineup(away);
        const boards: MatchResult["boards"] = [];
        let hs = 0;
        for (let b = 0; b < BOARDS; b++) {
          if (!hLine[b] || !aLine[b]) break;
          const res = simulateBoard(hLine[b]!, aLine[b]!, b + 1);
          hs += res.score;
          boards.push(res);
          [hLine[b]!, aLine[b]!].forEach((p, i) => {
            p.played += 1;
            p.points += i === 0 ? res.score : 1 - res.score;
          });
        }
        league.results.push({
          round: s.round,
          homeId: home.id,
          awayId: away.id,
          homeScore: hs,
          awayScore: boards.length - hs,
          boards,
        });
      });
  });

  // entrenamiento semanal + descanso
  const weeklyGains: Record<string, number> = {};
  s.teams.forEach((t) => {
    [...t.players, ...t.youth].forEach((p) => {
      const isYouth = t.youth.includes(p);
      // recuperación semanal de energía (porcentaje + descanso fijo)
      p.fatigue = Math.max(
        0,
        p.fatigue * 0.82 - 6 - (t.isUser ? fatigueRelief(s.club) + fatigueStaffRelief(s) : 0),
      );
      if (t.isUser && !isYouth && !s.lineup.includes(p.id)) {
        p.morale = Math.max(15, p.morale - 4);
      }

      if (t.isUser) p.morale = Math.min(99, p.morale + moraleBonus(s.club) + moraleStaffBonus(s));
      const key = s.training[p.id];
      if (!key) return;
      const isSkill = (SKILL_KEYS as string[]).includes(key);
      const cur = isSkill ? p.skills[key as SkillKey] : p.pieces[key as PieceKey];
      const room = trainingCap(p) - cur;
      const chance =
        (isYouth ? 0.8 : 0.55) +
        (t.isUser ? trainingBonus(s.club) + (isYouth ? youthTrainingBonus(s) : seniorTrainingBonus(s)) : 0);
      const gain = room > 0 && rnd() < chance ? Math.min(3, Math.max(1, Math.round(room / (isYouth ? 8 : 12)))) : 0;
      if (gain) {
        const cap = trainingCap(p);
        if (isSkill) p.skills[key as SkillKey] = Math.min(cap, cur + gain);
        else p.pieces[key as PieceKey] = Math.min(cap, cur + gain);
        if (t.isUser) {
          weeklyGains[key] = (weeklyGains[key] ?? 0) + gain;
          const label = isSkill ? SKILL_LABEL[key as SkillKey] : PIECE_LABEL[key as PieceKey];
          s.news.unshift(`${p.name} mejora +${gain} en ${label}.`);
        }
      }
      p.elo = computeElo(p);
    });
  });

  // nóminas del club del usuario y refresco del mercado
  const club = s.teams.find((t) => t.isUser)!;
  const wages = Math.round(club.players.reduce((a, p) => a + p.salary, 0) / 14);
  club.budget -= wages;
  s.news.unshift(`Nóminas de la jornada: -${wages.toLocaleString("es-ES")} €.`);
  const staffPay = staffWages(s);
  if (staffPay > 0) {
    club.budget -= staffPay;
    s.news.unshift(`Cuerpo técnico: -${staffPay.toLocaleString("es-ES")} €.`);
  }
  if (s.filiales.length > 0) {
    const upkeep = s.filiales.length * FILIAL_UPKEEP;
    club.budget -= upkeep;
    s.news.unshift(
      `Mantenimiento de filiales (${s.filiales.map((f) => f.letter).join(", ")}): -${upkeep.toLocaleString("es-ES")} €.`,
    );
    s.filiales.forEach((f) => {
      if (!f.rivalPts || f.rivalPts.length !== 7) f.rivalPts = Array.from({ length: 7 }, () => 0);
      // los 7 rivales del filial también puntúan cada jornada
      f.rivalPts = f.rivalPts.map((pts) => {
        const r = rnd();
        return pts + (r < 0.4 ? 3 : r < 0.7 ? 1 : 0);
      });
      const squad = filialEligible(s, f.letter);
      const avg = squad.length ? squad.slice(0, BOARDS).reduce((a, p) => a + p.elo, 0) / Math.min(BOARDS, squad.length) : 0;
      const edge =
        squad.length < BOARDS ? -0.25 : Math.max(-0.2, Math.min(0.35, (avg - DIVISIONS[f.division]!.level * 20 - 400) / 900));
      const r = rnd();
      f.played += 1;
      if (squad.length < BOARDS) {
        s.news.unshift(
          `El equipo ${f.letter} no reúne 4 alineables (del ${filialMinRankLabel(f.letter)} del ranking hacia abajo) y pierde por incomparecencia.`,
        );
        f.lost += 1;
        return;
      }
      if (r < 0.34 + edge * 0.3) {
        f.won += 1;
        f.pts += 3;
      } else if (r < 0.62) {
        f.drawn += 1;
        f.pts += 1;
      } else {
        f.lost += 1;
      }
    });
  }
  const income = clubIncome(s.club);
  if (income > 0) {
    club.budget += income;
    s.news.unshift(`Ingresos del club (patrocinio y taquilla): +${income.toLocaleString("es-ES")} €.`);
  }
  if (club.budget < 0) s.news.unshift("¡Cuidado! El club está en números rojos.");

  // campaña de entrenamientos: evaluación semanal y recompensas
  const camp = s.campaign;
  let earned = 0;
  const evaluated = camp.objectives.map((o) => {
    const result = objectiveProgress(o, club, s.training, weeklyGains);
    const done = result >= o.target;
    if (done) earned += o.reward;
    return { ...o, result, done };
  });
  const allDone = evaluated.every((o) => o.done);
  const doneCount = evaluated.filter((o) => o.done).length;
  const bonus = allDone ? 10000 : 0;
  earned += bonus;
  club.budget += earned;
  if (doneCount > 0) {
    club.players.forEach((p) => (p.morale = Math.min(99, p.morale + doneCount * 2)));
    s.news.unshift(
      `Campaña semana ${camp.week}: ${doneCount}/${evaluated.length} objetivos cumplidos (+${earned.toLocaleString("es-ES")} €${bonus ? ", incluye bonus pleno" : ""}).`,
    );
  } else {
    s.news.unshift(`Campaña semana ${camp.week}: ningún objetivo cumplido.`);
  }
  const streak = allDone ? camp.streak + 1 : 0;
  s.campaign = {
    week: camp.week + 1,
    objectives: makeObjectives(camp.week + 1, club),
    history: [{ week: camp.week, objectives: evaluated, earned }, ...camp.history].slice(0, 10),
    totalEarned: camp.totalEarned + earned,
    completed: camp.completed + doneCount,
    streak,
    bestStreak: Math.max(camp.bestStreak, streak),
  };

  s.market = [...s.market.filter(() => rnd() > 0.2), ...makeFreeAgents(rnd() < 0.6 ? 1 : 2, 56)]
    .sort((a, b) => b.elo - a.elo)
    .slice(0, 12);
  // la cartera de técnicos cambia cada jornada, con nuevos nombres y precios
  s.staffMarket = makeStaffMarket();

  const userTeam = s.teams.find((t) => t.isUser)!;
  const res = s.results.filter((r) => r.round === s.round).find((r) => r.homeId === userTeam.id || r.awayId === userTeam.id);
  if (res) {
    const isHome = res.homeId === userTeam.id;
    const mine = isHome ? res.homeScore : res.awayScore;
    const theirs = isHome ? res.awayScore : res.homeScore;
    const rival = s.teams.find((t) => t.id === (isHome ? res.awayId : res.homeId))!;
    s.news.unshift(
      `Jornada ${s.round}: ${userTeam.name} ${mine} - ${theirs} ${rival.name} (${mine > theirs ? "victoria" : mine === theirs ? "empate" : "derrota"}).`,
    );
  }
  s.news = s.news.slice(0, 25);
  s.round += 1;
  return s;
}

export type TableRow = {
  team: Team;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  pts: number;
  gf: number;
  ga: number;
};

export function tableFor(teams: Team[], source: MatchResult[]): TableRow[] {
  const rows = new Map<string, TableRow>();
  teams.forEach((t) => rows.set(t.id, { team: t, played: 0, won: 0, drawn: 0, lost: 0, pts: 0, gf: 0, ga: 0 }));
  source.forEach((r) => {
    const h = rows.get(r.homeId)!;
    const a = rows.get(r.awayId)!;
    h.played++; a.played++;
    h.gf += r.homeScore; h.ga += r.awayScore;
    a.gf += r.awayScore; a.ga += r.homeScore;
    if (r.homeScore > r.awayScore) { h.won++; a.lost++; h.pts += 3; }
    else if (r.homeScore < r.awayScore) { a.won++; h.lost++; a.pts += 3; }
    else { h.drawn++; a.drawn++; h.pts++; a.pts++; }
  });
  return [...rows.values()].sort((x, y) => y.pts - x.pts || y.gf - y.ga - (x.gf - x.ga) || y.gf - x.gf);
}

export function standings(state: GameState, competition: "senior" | "youth" = "senior"): TableRow[] {
  return tableFor(state.teams, competition === "youth" ? state.youthResults : state.results);
}

/** Clasificación de una de las demás categorías del juego. */
export function worldStandings(league: WorldLeague): TableRow[] {
  return tableFor(league.teams, league.results);
}

export { strength, bestPiece };

export const TRIBUTE_COST = 6000;

/** Homenaje a un jugador retirado: cuesta dinero, sube la moral y llena la vitrina. */
export function holdTribute(state: GameState, retiredId: string): GameState {
  const s: GameState = structuredClone(state);
  if (!s.retired) s.retired = [];
  const r = s.retired.find((x) => x.id === retiredId);
  const club = s.teams.find((t) => t.isUser)!;
  if (!r || r.tribute || club.budget < TRIBUTE_COST) return state;
  r.tribute = true;
  club.budget -= TRIBUTE_COST;
  club.players.forEach((p) => (p.morale = Math.min(100, p.morale + 6)));
  club.youth.forEach((p) => (p.morale = Math.min(100, p.morale + 4)));
  s.club.eventsHeld += 1;
  s.club.trophies = [
    {
      id: `tribute-${r.id}`,
      season: s.season,
      title: `Homenaje a ${r.name}`,
      detail: `${r.games} partidas y ${r.points} puntos con el club. Se retira con ${r.age} años y Elo ${r.elo}.`,
      icon: "🕯️",
      kind: "evento" as const,
    },
    ...s.club.trophies,
  ].slice(0, 40);
  s.club.eventLog = [`Homenaje a ${r.name}: gala emotiva en la sala de juego.`, ...s.club.eventLog].slice(0, 20);
  s.news = [`Homenaje a ${r.name}: toda la plantilla sale reforzada de moral.`, ...s.news].slice(0, 25);
  return s;
}
