import {
  PIECE_KEYS,
  SKILL_KEYS,
  SKILL_LABEL,
  snapshotPlayer,
  PIECE_LABEL,
  type BoardResult,
  type Fixture,
  type Filial,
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
import { CLUB_POOL_VALENCIANA, CLUB_POOLS, CLUBS_VERSION, makeBotClub, type TierId as PoolTierId } from "./clubs";
import {
  autoTrainingCost,
  festivalLevelBonus,
  festivalStarBonus,
  fatigueStaffRelief,
  filialEligible,
  filialMinRankLabel,
  makeStaffMarket,
  moraleStaffBonus,
  moraleDropReduction,
  formStaffBonus,
  matchFatigueReduction,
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

/**
 * Escaleras de competición (ver ESCALERAS.md).
 *
 * El juego empieza y se mueve en la escalera valenciana. Al ganar la última
 * categoría de una escalera se sube a la siguiente; dentro de una escalera el
 * ascenso/descenso funciona como siempre. Nunca se baja de escalera: si te va
 * mal en el Campeonato de España, desciendes de categoría pero sigues en España.
 *
 * `division` en el estado es el índice DENTRO de la escalera actual, no global.
 */
export type TierId = "valenciana" | "espana" | "europa" | "mundial" | "campeones";

export const TIERS: Array<{
  id: TierId;
  name: string;
  scope: string;
  /** Clubes que se reparten por categoría (8 por liga). */
  pool: string;
  divisions: Array<{ name: string; level: number; prize: number }>;
}> = [
  {
    id: "valenciana",
    name: "Liga Valenciana",
    scope: "Autonómica",
    pool: "valenciana",
    divisions: [
      { name: "Primera División Valenciana", level: 78, prize: 120000 },
      { name: "División de Honor", level: 69, prize: 120000 },
      { name: "Primera Autonómica", level: 63, prize: 85000 },
      { name: "Segunda Autonómica", level: 57, prize: 60000 },
      { name: "Primera Provincial", level: 51, prize: 42000 },
      { name: "Segunda Provincial", level: 45, prize: 30000 },
    ],
  },
  {
    id: "espana",
    name: "Campeonato de España",
    scope: "Nacional",
    pool: "espana",
    divisions: [
      { name: "División de Honor Nacional", level: 86, prize: 260000 },
      { name: "Primera División Nacional", level: 82, prize: 200000 },
      { name: "Segunda División Nacional", level: 78, prize: 150000 },
      { name: "Tercera División Nacional", level: 74, prize: 110000 },
    ],
  },
  {
    id: "europa",
    name: "Copa de Europa",
    scope: "Europea",
    pool: "europa",
    divisions: [
      { name: "Copa de Europa — Élite", level: 92, prize: 420000 },
      { name: "Copa de Europa — Grupo A", level: 88, prize: 320000 },
    ],
  },
  {
    id: "mundial",
    name: "Liga Mundial",
    scope: "Mundial",
    pool: "mundial",
    divisions: [
      { name: "Liga Mundial — Élite", level: 97, prize: 700000 },
      { name: "Liga Mundial — Grupo A", level: 94, prize: 550000 },
    ],
  },
  {
    id: "campeones",
    name: "Superliga de Campeones",
    scope: "Mundial",
    pool: "campeones",
    divisions: [{ name: "Superliga de Campeones", level: 99, prize: 1200000 }],
  },
];

export const START_TIER: TierId = "valenciana";

/**
 * Tamaño de liga por escalera. Más equipos = más jornadas y sitio para los
 * clubes bot. La valenciana se queda en 8 (formato clásico de 14 jornadas);
 * España en 10 para que los 32 clubes del pool no se repitan cada temporada.
 */
export const TIER_LIGA_SIZE: Record<TierId, number> = {
  valenciana: 8,
  espana: 10,
  europa: 8,
  mundial: 8,
  campeones: 8,
};

/**
 * Categoría de arranque: la última de la escalera valenciana. OJO: `division`
 * es el índice DENTRO de la escalera, no en la lista global DIVISIONS.
 */
export const START_DIVISION = TIERS[0]!.divisions.length - 1;

export function leagueSize(tier?: string) {
  return TIER_LIGA_SIZE[(tier ?? START_TIER) as TierId] ?? 8;
}

export function tierOf(id: TierId) {
  return TIERS.find((t) => t.id === id) ?? TIERS[0]!;
}

/** Definición de la categoría actual (nombre, nivel y premio). */
export function currentDivision(tier: TierId, division: number) {
  const t = tierOf(tier);
  return t.divisions[Math.max(0, Math.min(t.divisions.length - 1, division))]!;
}

/** Nombre de la categoría actual a partir del estado (tiene en cuenta la escalera). */
export function stateDivisionName(state: { tier?: string; division: number }) {
  return tierDivisionName((state.tier ?? START_TIER) as TierId, state.division);
}

/** Nombre legible de la categoría actual (dentro de una escalera). */
export function tierDivisionName(tier: TierId, division: number) {
  return currentDivision(tier, division).name;
}

/**
 * La liga de canteras es una competición paralela: tiene su propia escalera,
 * independiente de la del primer equipo. Sus rivales son academias juveniles,
 * no los clubes senior, y el equipo juvenil asciende y desciende por lo que
 * hace en su propia liga.
 */
export const YOUTH_DIVISIONS = [
  "Liga de Honor Juvenil",
  "Liga Autonómica Juvenil",
  "Liga Preferente Juvenil",
  "Promoción (4 tableros)",
] as const;

export const YOUTH_START_DIVISION = YOUTH_DIVISIONS.length - 1;

/** Nombre de la categoría juvenil, tolerante con índices fuera de rango. */
export function youthDivisionName(i: number) {
  return YOUTH_DIVISIONS[Math.max(0, Math.min(YOUTH_DIVISIONS.length - 1, i))] ?? YOUTH_DIVISIONS[0]!;
}

/** Se mantiene el nombre antiguo por compatibilidad con las vistas. */
export const YOUTH_DIVISION_NAME = YOUTH_DIVISIONS[YOUTH_START_DIVISION];

export function divisionName(i: number) {
  return DIVISIONS[Math.max(0, Math.min(DIVISIONS.length - 1, i))]!.name;
}

/**
 * Pool de clubes de la escalera actual. De momento solo la valenciana está
 * conectada; las demás escaleras ya existen en `clubs.ts` y se irán activando
 * en las siguientes fases (ver ESCALERAS.md).
 */
export function clubPoolFor(tier: PoolTierId = "valenciana") {
  return CLUB_POOLS[tier] ?? CLUB_POOL_VALENCIANA;
}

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

/** Academias rivales de la liga de cantera (8 equipos, uno es el del jugador). */
export function makeYouthRivals(youthDivision: number, seasonTag: number, tier: PoolTierId = "valenciana"): Team[] {
  const level = DIVISIONS[Math.max(0, Math.min(DIVISIONS.length - 1, youthDivision))]!.level;
  const pool = [...clubPoolFor(tier)].sort(() => rnd() - 0.5).slice(0, 7);
  return pool.map((entry, i) => {
    const team = makeTeam(`y${seasonTag}-${i}`, entry, level + ri(-5, 4), false);
    team.name = `${entry[0]} · cantera`;
    team.youth = makeYouth(6, Math.max(30, level - 14));
    return team;
  });
}

/** Tamaño de las ligas de filiales (7 rivales + tu filial). */
export const FILIAL_LEAGUE_SIZE = 8;

/**
 * Los ocho equipos de la liga de un filial: el propio filial (con la plantilla
 * que puede alinear, del ranking mínimo hacia abajo) y sus siete rivales.
 */
export function filialTeamsOf(state: GameState, f: Filial): Team[] {
  if (!f.rivals || f.rivals.length === 0) f.rivals = makeFilialRivals(f, state.season);
  const club = state.teams.find((t) => t.isUser);
  const own = ensureFilialSquad(f);
  const eligible = club ? filialEligible(state, f.letter) : [];
  const squad = [...eligible, ...own];
  const mine: Team = {
    id: `f${f.letter}`,
    name: `${club?.name ?? "Tu club"} ${f.letter}`,
    short: `${club?.short ?? "TÚ"}${f.letter}`,
    city: club?.city ?? "",
    isUser: true,
    players: squad.slice(0, MAX_SQUAD),
    youth: [],
    budget: 0,
  };
  return [mine, ...f.rivals];
}

/**
 * Genera los siete rivales de la liga de un filial.
 *
 * El nivel sale de la categoría del filial en la escalera global, así que un
 * filial en Primera Autonómica se mide a clubes de ese nivel y uno en Tercera
 * Nacional a clubes más fuertes.
 */
export function makeFilialRivals(f: Filial, seasonTag: number, avoid: string[] = []): Team[] {
  const slot = ladderSlot(ladderIndex(f.tier as TierId, f.division));
  const level = TIERS.find((t) => t.id === slot.tier)?.divisions[slot.division]?.level ?? 60;
  const used = new Set(avoid.map((n) => n.toLowerCase()));
  const pool = [...(CLUB_POOLS[slot.tier as PoolTierId] ?? CLUB_POOL_VALENCIANA)]
    .filter((e) => !used.has(e[0].toLowerCase()))
    .sort(() => rnd() - 0.5)
    .slice(0, 5);
  const teams: Team[] = pool.map((entry, i) => {
    const t = makeTeam(`fr${f.letter}-${seasonTag}-${i}`, entry, level + ri(-5, 4), false);
    return t;
  });
  while (teams.length < FILIAL_LEAGUE_SIZE - 1) {
    const i = teams.length;
    const bot = makeBotClub(seasonTag + i * 31 + f.letter.charCodeAt(0));
    const t = makeTeam(`fr${f.letter}-${seasonTag}-${i}`, bot, level + ri(-7, 3), false);
    t.isBot = true;
    teams.push(t);
  }
  return teams;
}

/** Nivel de juego de la categoría en la que está un filial. */
export function filialLevel(f: Filial): number {
  const slot = ladderSlot(ladderIndex(f.tier as TierId, f.division));
  return TIERS.find((t) => t.id === slot.tier)?.divisions[slot.division]?.level ?? 45;
}

/** Rellena la plantilla propia del filial (jóvenes del club) si le falta gente. */
export function ensureFilialSquad(f: Filial) {
  const level = Math.max(24, filialLevel(f) + 2);
  if (!f.squad || f.squad.length < 5) {
    f.squad = makeYouth(5, level);
    f.squad.forEach((p) => {
      p.contractYears = 3;
    });
  }
  return f.squad;
}

/** Crea (o rehace) la liga de un filial para la temporada actual. */
export function resetFilialLeague(state: GameState, f: Filial) {
  delete f.legacySeason;
  // nombres ya ocupados por el primer equipo, la cantera y los demás filiales
  const taken = [
    ...state.teams.map((t) => t.name),
    ...(state.youthRivals ?? []).map((t) => t.name.replace(/ · cantera$/, "")),
    ...state.filiales.filter((o) => o.id !== f.id).flatMap((o) => (o.rivals ?? []).map((t) => t.name)),
  ];
  delete f.squad;
  f.rivals = makeFilialRivals(f, state.season, taken);
  f.fixtures = makeFixtures([{ id: `f${f.letter}` } as never, ...f.rivals] as never);
  f.results = [];
  f.played = 0;
  f.won = 0;
  f.drawn = 0;
  f.lost = 0;
  f.pts = 0;
  f.rivalPts = f.rivals.map(() => 0);
}

/** Clasificación de la liga de un filial. */
export function filialStandings(state: GameState, f: Filial): TableRow[] {
  return tableFor(filialTeamsOf(state, f), f.results ?? []);
}

/** Los ocho equipos de la liga de cantera, con el del jugador en primer lugar. */
/** Las partidas anteriores usaban los equipos sénior en la liga juvenil.
 * Terminan esa temporada con el calendario y los resultados originales. */
export function legacyYouthLeague(state: GameState): boolean {
  const ids = new Set(state.teams.map(t => t.id));
  const fixtures = state.youthFixtures ?? [];
  const results = state.youthResults ?? [];
  const pairs = fixtures.length ? fixtures : results;
  return pairs.length > 0 && pairs.every(f => ids.has(f.homeId) && ids.has(f.awayId));
}

export function youthTeamsOf(state: GameState): Team[] {
  if (legacyYouthLeague(state)) return state.teams;
  const club = state.teams.find((t) => t.isUser);
  if (!club) return state.youthRivals ?? [];
  const mine: Team = {
    id: "y0",
    name: `${club.name} · cantera`,
    short: club.short,
    city: club.city,
    isUser: true,
    players: [],
    youth: club.youth,
    budget: 0,
  };
  return [mine, ...(state.youthRivals ?? [])];
}

/** Genera los 7 rivales de una categoría (el usuario ocupa la octava plaza). */
/**
 * Genera los 7 rivales de la categoría.
 *
 * Se toman clubes del pool de la escalera y, si no hay suficientes, se rellena
 * con clubes bot. Así la liga siempre tiene 8 equipos aunque el pool se quede
 * corto, y cada temporada la composición cambia (rotan los bots).
 *
 * @param seasonTag semilla de la temporada: cambiando el año cambian los bots
 */
export function makeRivals(division: number, seasonTag: number, tier: PoolTierId = "valenciana"): Team[] {
  const level = currentDivision(tier as TierId, division).level;
  const slots = Math.max(3, leagueSize(tier) - 1);
  const pool = [...clubPoolFor(tier)].sort(() => rnd() - 0.5);
  // deja siempre algún bot para que la liga cambie cada temporada
  const humans = Math.min(pool.length, Math.max(3, slots - 1));
  const human = pool.slice(0, humans);
  const rivals = human.map((entry, i) => makeTeam(`r${seasonTag}-${i}`, entry, level + ri(-4, 5), false));
  // huecos hasta el tamaño de liga → clubes bot
  for (let i = rivals.length; i < slots; i++) {
    const bot = makeBotClub(seasonTag + division * 100 + i);
    const team = makeTeam(`b${seasonTag}-${i}`, bot, level + ri(-6, 3), false);
    team.isBot = true;
    rivals.push(team);
  }
  return rivals;
}

/** Resto de categorías del juego: 8 clubes por división, simuladas cada jornada. */
/**
 * Resto del mundo: todas las categorías de todas las escaleras menos la del
 * primer equipo. Así la pantalla «Todas las ligas» cubre la escalera completa
 * desde Segunda Provincial hasta la Superliga de Campeones.
 */
export function makeWorld(
  userTierId: string,
  userDivision: number,
  seasonTag: number,
  userLeague?: { teams: Team[]; results: MatchResult[] },
): WorldLeague[] {
  const leagues: WorldLeague[] = [];
  const slots = ladderSlots();
  slots.forEach((slot, index) => {
    // La categoría del primer equipo se guarda aquí también, con su clasificación
    // real, para que «Todas las ligas» tenga siempre las 14 filas en orden.
    if (slot.tier === userTierId && slot.division === userDivision) {
      if (userLeague) {
        leagues.push({
          tier: slot.tier,
          division: slot.division,
          own: true,
          teams: userLeague.teams,
          fixtures: [],
          results: userLeague.results,
        });
      }
      return;
    }
    if (index === slots.length - 1 && slot.tier === userTierId) return;
    const tier = TIERS.find((t) => t.id === slot.tier)!;
    const level = tier.divisions[slot.division]!.level;
    const size = leagueSize(slot.tier);
    const pool = [...clubPoolFor(slot.tier as PoolTierId)].sort(() => rnd() - 0.5);
    // el club de la escalera/grupo no puede repetirse entre categorías
    const teams = pool
      .slice(0, Math.max(3, size - 1))
      .map((entry, i) => makeTeam(`w${seasonTag}-${slot.tier}-${slot.division}-${i}`, entry, level + ri(-4, 5), false));
    for (let i = teams.length; i < size; i++) {
      const team = makeTeam(
        `wb${seasonTag}-${slot.tier}-${slot.division}-${i}`,
        makeBotClub(seasonTag + index * 37 + i),
        level + ri(-6, 3),
        false,
      );
      team.isBot = true;
      teams.push(team);
    }
    leagues.push({ tier: slot.tier, division: slot.division, teams, fixtures: makeFixtures(teams), results: [] });
  });
  return leagues;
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

/** Todas las categorías del juego en una sola lista, de la mejor a la peor. */
export function ladderSlots(): Array<{ tier: TierId; division: number }> {
  // Ojo con el orden: TIERS va de la escalera más baja a la más alta, pero la
  // escalera global se indexa al revés (0 = Superliga, el último = Segunda
  // Provincial). Así "índice mayor" siempre significa "categoría peor".
  return [...TIERS].reverse().flatMap((t) => t.divisions.map((_, division) => ({ tier: t.id, division })));
}

/** Posición de una categoría en la escalera global (0 = Superliga). */
export function ladderIndex(tier: string, division: number) {
  const slots = ladderSlots();
  const i = slots.findIndex((x) => x.tier === tier && x.division === division);
  return i < 0 ? slots.length - 1 : i;
}

/** Categoría que ocupa una posición de la escalera global. */
export function ladderSlot(index: number) {
  const slots = ladderSlots();
  return slots[Math.max(0, Math.min(slots.length - 1, index))]!;
}

/** Escalera del primer equipo. */
export function userTier(state: { tier?: string }) {
  return (state.tier ?? START_TIER) as TierId;
}

/**
 * Escaleras por debajo de una dada, de la más cercana a la más lejana.
 * La B y la C pueden bajar de escalera; el primer equipo nunca.
 */
function tiersBelow(id: TierId): TierId[] {
  const i = TIERS.findIndex((t) => t.id === id);
  return TIERS.slice(0, Math.max(0, i)).map((t) => t.id).reverse();
}

/**
 * Posición inicial de un filial: siempre por debajo del primer equipo.
 * Regla del club: un filial nunca puede jugar en la misma categoría que el
 * equipo superior ni por encima. Si el primer equipo está en la máxima
 * escalera, el filial entra en la máxima categoría de la escalera inferior.
 */
export function filialStartSlot(state: GameState, index: number) {
  // Siempre al menos una categoría por debajo del primer equipo, y cada filial
  // una más abajo que el anterior (B por encima de C, C por encima de D).
  const slot = ladderSlot(ladderIndex(userTier(state), state.division) + 1 + index);
  return { tier: slot.tier as TierId, division: slot.division };
}

/** Techo de un filial: nunca la categoría del primer equipo ni por encima. */
export function filialCeiling(state: GameState, index: number) {
  return filialStartSlot(state, index);
}

/** Nombre de la categoría de un filial, con su escalera si no es la del primer equipo. */
export function filialDivisionLabel(state: GameState, f: { tier?: string; division: number }) {
  const tier = (f.tier ?? userTier(state)) as TierId;
  const name = tierDivisionName(tier, f.division);
  return tier === userTier(state) ? name : `${name} (${tierOf(tier).name})`;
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
  const slot = filialStartSlot(s, n);
  s.filiales.push({
    id: `fil-${letter}`,
    letter,
    tier: slot.tier,
    division: slot.division,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    pts: 0,
    rivalPts: Array.from({ length: 7 }, () => 0),
  });
  const created = s.filiales[s.filiales.length - 1]!;
  resetFilialLeague(s, created);
  const msg = `${club.name} "${letter}" inscrito en ${filialDivisionLabel(s, created)} por ${cost.toLocaleString("es-ES")} €: +${FILIAL_SQUAD_SLOTS} plazas de plantilla y +${FILIAL_YOUTH_SLOTS} de cantera.`;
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
  // Capturar la clasificación ANTES de borrar resultados o cambiar rivales.
  const youthTable = standings(s, "youth");
  const youthUserId = youthTeamsOf(s).find(t => t.isUser)?.id;
  const youthPos = (s.youthResults ?? []).length ? youthTable.findIndex(r => r.team.id === youthUserId) + 1 : 0;
  const finishedSeason = s.season;
  const idx = table.findIndex((r) => r.team.id === club.id);
  const pos = idx + 1;
  const tier = tierOf((s.tier ?? START_TIER) as TierId);
  const divs = tier.divisions.length;
  const oldDivision = s.division;
  // copia para el palmarés, antes de mover nada
  const tierNameSnapshot = tier.name;
  const divisionSnapshot = tier.divisions[Math.max(0, Math.min(divs - 1, oldDivision))]!.name;
  let movement = "Continúa en la misma categoría.";
  let tierUp = false;

  if (pos > 0) {
    if (pos <= 2 && s.division > 0) {
      s.division -= 1;
      movement = `¡Ascenso a ${tierDivisionName(tier.id, s.division)}!`;
    } else if (pos <= 2 && s.division === 0) {
      // campeón de la última categoría: se sube de escalera si queda alguna
      const nextTier = TIERS[TIERS.findIndex((t) => t.id === tier.id) + 1];
      if (nextTier) {
        s.tier = nextTier.id;
        // se entra por la categoría más baja de la nueva escalera
        s.division = nextTier.divisions.length - 1;
        tierUp = true;
        movement = `¡Campeón! Subes a ${nextTier.name} (${tierDivisionName(nextTier.id, s.division)}).`;
      } else {
        movement = "¡Campeón de la Superliga de Campeones! No hay nada por encima.";
      }
    } else if (pos >= leagueSize(tier.id) - 1 && s.division < divs - 1) {
      s.division += 1;
      movement = `Descenso a ${tierDivisionName(tier.id, s.division)}.`;
    }
    s.palmares = [
      {
        season: s.season,
        position: pos,
        points: table[idx]!.pts,
        division: oldDivision,
        movement,
        tier: tierNameSnapshot,
        divisionName: divisionSnapshot,
      },
      ...(s.palmares ?? []),
    ].slice(0, 20);
    if (pos === 1) {
      s.club.trophies = [
        {
          id: `t-liga-${s.season}`,
          season: s.season,
          title: `Campeón de ${divisionSnapshot}`,
          detail: `${club.name} gana ${divisionSnapshot} con ${table[idx]!.pts} puntos.`,
          icon: tier.id === "valenciana" ? "🏆" : tier.id === "espana" ? "🇪🇸" : tier.id === "europa" ? "⭐" : "🌍",
          kind: "liga" as const,
        },
        ...s.club.trophies,
      ].slice(0, 40);
    }
    if (tierUp) {
      s.club.trophies = [
        {
          id: `t-tier-${s.season}`,
          season: s.season,
          title: `Salto a ${TIERS.find((t) => t.id === s.tier)?.name ?? s.tier}`,
          detail: `Temporada ${s.season}: el club asciende de ${tierNameSnapshot}.`,
          icon: "🎖",
          kind: "ascenso" as const,
        },
        ...s.club.trophies,
      ].slice(0, 40);
    }
    if (movement.startsWith("¡Ascenso") && !tierUp) {
      s.club.trophies = [
        {
          id: `t-asc-${s.season}`,
          season: s.season,
          title: `Ascenso a ${tierDivisionName(tier.id, s.division)}`,
          detail: `Temporada ${s.season}: el club sube de categoría.`,
          icon: "🎖",
          kind: "ascenso" as const,
        },
        ...s.club.trophies,
      ].slice(0, 40);
    }
    if (youthUserId && youthTable[0]?.team.id === youthUserId && (s.youthResults ?? []).length > 0) {
      s.club.trophies = [
        {
          id: `t-cantera-${s.season}`,
          season: s.season,
          title: `Campeón de ${youthDivisionName(s.youthDivision ?? YOUTH_START_DIVISION)}`,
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
  const prize = Math.round(
    tier.divisions[Math.max(0, Math.min(divs - 1, oldDivision))]!.prize *
      (pos ? (leagueSize(tier.id) + 1 - pos) / leagueSize(tier.id) : 0.4),
  );
  club.budget += prize;

  s.season += 1;
  s.round = 1;
  s.phase = "pretemporada";
  s.results = [];
  s.youthResults = [];

  // rivales nuevos acordes a la categoría
  const rivals = makeRivals(s.division, s.season, (s.tier ?? START_TIER) as TierId);
  s.teams = [club, ...rivals];
  rivals.forEach((t) => [...t.players, ...t.youth].forEach((p) => (s.training[p.id] = "medioJuego")));

  s.fixtures = makeFixtures(s.teams);
  // la cantera tiene su propia escalera: sube y baja por lo que hace en la suya
  const oldYouthDiv = s.youthDivision ?? YOUTH_START_DIVISION;
  let youthMove = "la cantera sigue en la misma categoría.";
  if (youthPos > 0) {
    if (youthPos <= 2 && oldYouthDiv > 0) {
      s.youthDivision = oldYouthDiv - 1;
      youthMove = `la cantera asciende a ${youthDivisionName(s.youthDivision)}.`;
    } else if (youthPos >= 7 && oldYouthDiv < YOUTH_DIVISIONS.length - 1) {
      s.youthDivision = oldYouthDiv + 1;
      youthMove = `la cantera desciende a ${youthDivisionName(s.youthDivision)}.`;
    } else if (youthPos === 1) {
      youthMove = "la cantera se proclama campeona de su liga.";
    }
  }
  if (youthPos) s.youthPalmares = [
    { season: finishedSeason, position: youthPos, division: oldYouthDiv, movement: youthMove },
    ...(s.youthPalmares ?? []),
  ].slice(0, 20);
  s.youthRivals = makeYouthRivals(s.youthDivision ?? YOUTH_START_DIVISION, s.season);
  s.youthFixtures = makeFixtures([{ id: "y0" } as never, ...s.youthRivals] as never);
  s.preseason = makePreseason();
  s.club.eventsHeld = 0;
  s.club.grantsClaimed = [];
  s.world = makeWorld(userTier(s), s.division, s.season, {
    teams: s.teams,
    results: s.results,
  });
  // Filiales: ascienden si acaban entre los dos primeros, descienden si acaban
  // entre los dos últimos, y NUNCA pueden jugar en la categoría del primer
  // equipo ni por encima. Se resuelven de arriba abajo (B, C, D) para que cada
  // uno tenga que quedar estrictamente por debajo del anterior.
  const userSlot = ladderIndex(userTier(s), s.division);
  let previousSlot = userSlot; // el "escalón" que no pueden alcanzar
  const usedSlots = new Set<number>();
  s.filiales.forEach((f, fi) => {
    if (!f.tier) f.tier = START_TIER;
    if (!f.rivalPts || f.rivalPts.length !== 7) f.rivalPts = Array.from({ length: 7 }, () => 0);
    const pos = f.rivalPts.filter((pts) => pts > f.pts).length + 1;
    let slot = ladderIndex(f.tier as TierId, f.division);
    const before = filialDivisionLabel(s, f);
    let move: string;

    if (pos <= 2) {
      slot = Math.max(0, slot - 1);
    } else if (pos >= 7) {
      slot = Math.min(ladderSlots().length - 1, slot + 1);
    }

    // Suelo: estrictamente por debajo del escalón anterior (primer equipo o el
    // filial de arriba) y sin repetir la categoría de otro filial.
    const minSlot = previousSlot + 1;
    const wanted = Math.max(minSlot, slot);
    let available = wanted;
    while (usedSlots.has(available) && available < ladderSlots().length - 1) available++;
    const final = Math.min(ladderSlots().length - 1, available);
    const target = ladderSlot(final);
    const changed = final !== ladderIndex(f.tier as TierId, f.division);
    f.tier = target.tier;
    f.division = target.division;
    usedSlots.add(final);
    previousSlot = final;

    if (pos <= 2 && changed) move = `acaba ${pos}º y asciende a ${filialDivisionLabel(s, f)}`;
    else if (pos <= 2) move = `acaba ${pos}º, pero no puede subir más: el primer equipo está por encima`;
    else if (pos >= 7 && changed) move = `acaba ${pos}º y desciende a ${filialDivisionLabel(s, f)}`;
    else if (changed) move = `acaba ${pos}º y pasa a ${filialDivisionLabel(s, f)}`;
    else move = `acaba ${pos}º y sigue en ${filialDivisionLabel(s, f)}`;
    if (changed && before !== filialDivisionLabel(s, f)) move += ` (antes en ${before})`;

    // trofeo de la sala: campeón de su liga o ascenso de categoría
    if (pos === 1) {
      s.club.trophies = [
        {
          id: `t-filial-${f.letter}-${s.season}`,
          season: s.season,
          title: `Campeón de ${before} · filial ${f.letter}`,
          detail: `El equipo ${f.letter} gana su liga en la temporada ${s.season}.`,
          icon: "🥇",
          kind: "filial" as const,
        },
        ...s.club.trophies,
      ].slice(0, 40);
    }
    s.news.unshift(`Equipo ${f.letter}: ${move}.`);
    // nueva temporada: nuevos rivales de su categoría y calendario nuevo
    resetFilialLeague(s, f);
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
  s.market = makeFreeAgents(8, Math.max(45, currentDivision(userTier(s), s.division).level - 4));
  s.campaign = newCampaign(1, club);
  s.news = [
    `Temporada ${s.season} en ${stateDivisionName(s)}. ${movement} Premio de la temporada anterior: +${prize.toLocaleString("es-ES")} €.`,
    ...s.news,
  ].slice(0, 25);
  return s;
}

export function newGame(clubName: string, managerName: string): GameState {
  // (la versión del catálogo de clubes se sella aquí para poder migrar luego)
  setSeed(Date.now() % 100000);
  const division = START_DIVISION;
  // (el estado guarda la categoría DENTRO de la escalera: la valenciana empieza en Segunda Provincial)
  const rivals = makeRivals(division, 2026);
  const user = makeTeam("t0", ["", "USR", "València"], currentDivision(START_TIER, division).level, true, clubName);
  user.short = clubName.slice(0, 3).toUpperCase();
  const teams = [user, ...rivals];
  const training: Record<string, TrainingKey> = {};
  teams.forEach((t) => [...t.players, ...t.youth].forEach((p) => (training[p.id] = "medioJuego")));
  const youthRivals = makeYouthRivals(YOUTH_START_DIVISION, 2026);
  return {
    clubsVersion: CLUBS_VERSION,
    saveVersion: 2,
    tier: START_TIER,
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
    market: makeFreeAgents(8, currentDivision(START_TIER, division).level - 4),
    youthDivision: YOUTH_START_DIVISION,
    youthRivals,
    youthFixtures: makeFixtures([{ id: "y0" } as never, ...youthRivals] as never),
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
    world: makeWorld(START_TIER, division, 2026, { teams, results: [] }),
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

/**
 * Jornada de la liga de un filial.
 *
 * Antes esto era un sorteo con puntos de rivales inventados. Ahora se juegan
 * los cuatro enfrentamientos de la jornada de su categoría, tablero a tablero.
 * El filial alinea a los jugadores que le tocan por ranking (del mínimo de su
 * letra hacia abajo, sin los citados con el primer equipo). Si le falta gente,
 * los tableros vacíos se pierden: puede jugar con menos de cuatro.
 */
export function simularJornadaFilial(state: GameState, f: Filial) {
  if (f.legacySeason) {
    f.rivalPts = (f.rivalPts ?? Array(7).fill(0)).map(pts => { const r = rnd(); return pts + (r < 0.4 ? 3 : r < 0.7 ? 1 : 0); });
    const squad = filialEligible(state, f.letter);
    const avg = squad.length ? squad.slice(0, BOARDS).reduce((a, p) => a + p.elo, 0) / Math.min(BOARDS, squad.length) : 0;
    const edge = squad.length < BOARDS ? -0.25 : Math.max(-0.2, Math.min(0.35, (avg - currentDivision(userTier(state), f.division).level * 20 - 400) / 900));
    const r = rnd();
    f.played += 1;
    if (squad.length < BOARDS) f.lost += 1;
    else if (r < 0.34 + edge * 0.3) { f.won += 1; f.pts += 3; }
    else if (r < 0.62) { f.drawn += 1; f.pts += 1; }
    else f.lost += 1;
    return;
  }
  if (!f.rivals || f.rivals.length !== FILIAL_LEAGUE_SIZE - 1 || !f.fixtures || f.fixtures.length === 0) {
    resetFilialLeague(state, f);
  }
  const teams = filialTeamsOf(state, f);
  const byId = new Map(teams.map((t) => [t.id, t]));
  const mine = teams[0]!;
  const roundFixtures = (f.fixtures ?? []).filter((x) => x.round === state.round);
  if (roundFixtures.length === 0) return;
  if (!f.results) f.results = [];

  for (const fixture of roundFixtures) {
    const home = byId.get(fixture.homeId)!;
    const away = byId.get(fixture.awayId)!;
    const isMine = home.id === mine.id || away.id === mine.id;
    const hLine = rivalLineup(home).slice(0, BOARDS);
    const aLine = rivalLineup(away).slice(0, BOARDS);
    const boards: BoardResult[] = [];
    let hs = 0;
    for (let b = 0; b < BOARDS; b++) {
      const hp = hLine[b];
      const ap = aLine[b];
      // tablero vacío = derrota automática de quien no tiene jugador
      if (!hp || !ap) {
        const score = hp ? 1 : 0;
        hs += score;
        boards.push({
          board: b + 1,
          homePlayer: hp?.name ?? "sin jugador",
          awayPlayer: ap?.name ?? "sin jugador",
          score,
          story: "El tablero se quedó vacío: incomparecencia.",
        });
        continue;
      }
      const res = simulateBoard(hp, ap, b + 1);
      hs += res.score;
      boards.push(res);
      if (isMine) {
        [hp, ap].forEach((p) => {
          if (!teams[0]!.players.includes(p)) return;
          p.played += 1;
          const load = 10 + Math.max(0, 60 - p.skills.resistencia) * 0.15;
          p.fatigue = Math.min(100, p.fatigue + load * (1 - matchFatigueReduction(state)));
        });
      }
    }
    f.results.push({
      round: state.round,
      homeId: home.id,
      awayId: away.id,
      homeScore: hs,
      awayScore: BOARDS - hs,
      boards,
    });
    if (home.id === mine.id) {
      if (hs > BOARDS - hs) { f.won += 1; f.pts += 3; }
      else if (hs === BOARDS - hs) { f.drawn += 1; f.pts += 1; }
      else f.lost += 1;
    } else if (away.id === mine.id) {
      if (BOARDS - hs > hs) { f.won += 1; f.pts += 3; }
      else if (hs === BOARDS - hs) { f.drawn += 1; f.pts += 1; }
      else f.lost += 1;
    }
  }
  f.played += 1;
  // puntos de los rivales: salen de los resultados reales de su liga
  const table = tableFor(teams, f.results);
  f.rivalPts = (f.rivals ?? []).map((r) => table.find((row) => row.team.id === r.id)?.pts ?? 0);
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
        const load = 12 + Math.max(0, 60 - p.skills.resistencia) * 0.2;
        p.fatigue = Math.min(100, p.fatigue + load * (1 - matchFatigueReduction(s)));
        const sc = i === 0 ? res.score : 1 - res.score;
        p.form = Math.max(20, Math.min(99, p.form + (sc - 0.5) * 14));
        // tras una derrota el psicólogo evita que el ánimo se hunda tanto
        const moodDrop = sc < 0.5 ? (sc - 0.5) * 10 * (1 - moraleDropReduction(s)) : (sc - 0.5) * 10;
        p.morale = Math.max(20, Math.min(99, p.morale + moodDrop));
      });
    }
    s.results.push({ round: s.round, homeId: home.id, awayId: away.id, homeScore: hs, awayScore: BOARDS - hs, boards });
  });

  // Liga de cantera: competición paralela, con sus propios rivales
  {
    const club = s.teams.find((t) => t.isUser)!;
    if (!s.youthRivals || !s.youthFixtures || s.youthFixtures.length === 0) {
      s.youthRivals = makeYouthRivals(s.youthDivision ?? YOUTH_START_DIVISION, s.season);
      s.youthFixtures = makeFixtures(youthTeamsOf(s));
    }
    const legacy = legacyYouthLeague(s);
    const youthBoards = legacy ? 3 : YOUTH_BOARDS;
    const yTeams = youthTeamsOf(s);
    const yById = new Map(yTeams.map((t) => [t.id, t]));
    // la plantilla del juvenil es la cantera del club
    const me = yById.get("y0");
    if (me) me.youth = club.youth;
    s.youthFixtures
      .filter((f) => f.round === s.round)
      .forEach((f) => {
        const home = yById.get(f.homeId);
        const away = yById.get(f.awayId);
        if (!home || !away) return;
        const hLine = [...home.youth].sort((a, b) => strength(b) - strength(a)).slice(0, youthBoards);
        const aLine = [...away.youth].sort((a, b) => strength(b) - strength(a)).slice(0, youthBoards);
        if (hLine.length < youthBoards || aLine.length < youthBoards) {
          // incomparecencia: pierde quien no puede alinear
          const homeWins = hLine.length >= youthBoards;
          s.youthResults.push({
            round: s.round,
            homeId: home.id,
            awayId: away.id,
            homeScore: homeWins ? youthBoards : 0,
            awayScore: homeWins ? 0 : youthBoards,
            boards: [],
          });
          return;
        }
        const boards: MatchResult["boards"] = [];
        let hs = 0;
        for (let b = 0; b < youthBoards; b++) {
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
          awayScore: youthBoards - hs,
          boards,
        });
      });
  }

  // resto de categorías del juego
  if (!s.world) s.world = makeWorld(userTier(s), s.division, s.season, { teams: s.teams, results: s.results });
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
        // el psicólogo amortigua el bajón de moral de los que no juegan
        p.morale = Math.max(15, p.morale - 4 * (1 - moraleDropReduction(s)));
      }

      if (t.isUser) {
        // el cuerpo técnico empuja moral y forma cada semana
        p.morale = Math.min(99, p.morale + moraleBonus(s.club) + moraleStaffBonus(s));
        p.form = Math.min(99, p.form + formStaffBonus(s));
      }
      const key = s.training[p.id];
      if (!key) return;
      const isSkill = (SKILL_KEYS as string[]).includes(key);
      const cur = isSkill ? p.skills[key as SkillKey] : p.pieces[key as PieceKey];
      const room = trainingCap(p) - cur;
      // el técnico de ese equipo (primer equipo / juvenil) sube la probabilidad de mejora
      const coachBonus = t.isUser ? (isYouth ? youthTrainingBonus(s) : seniorTrainingBonus(s)) : 0;
      const chance = (isYouth ? 0.58 : 0.5) + (t.isUser ? trainingBonus(s.club) : 0) + coachBonus;
      // ...y también el tamaño del salto: un buen técnico exprime mejor el margen que queda
      const jump = (room / (isYouth ? 8 : 12)) * (1 + coachBonus * 2.6);
      const maxGain = 2 + Math.round(coachBonus * 8);
      const gain = room > 0 && rnd() < Math.min(0.98, chance) ? Math.min(maxGain, Math.max(1, Math.round(jump))) : 0;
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
    s.filiales.forEach((f) => simularJornadaFilial(s, f));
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
    // Un resultado antiguo puede referirse a un club que ya no existe. No se
    // borra del guardado, pero no debe bloquear toda la clasificación.
    if (!h || !a) return;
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
  if (competition === "youth") return tableFor(youthTeamsOf(state), state.youthResults ?? []);
  return tableFor(state.teams, state.results);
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
