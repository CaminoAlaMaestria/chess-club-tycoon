import type { Bargain } from "./bargaining";
import type { RivalStaff } from "./staffManagement";
import type { PlayerLife, OutsideOffer, LifeEvent } from "./life";
import type { StaffCandidate } from "./staff";

export type PieceKey = "peones" | "caballos" | "alfiles" | "torres" | "dama" | "rey";

export const PIECE_KEYS: PieceKey[] = ["peones", "caballos", "alfiles", "torres", "dama", "rey"];

export const PIECE_LABEL: Record<PieceKey, string> = {
  peones: "Peones",
  caballos: "Caballos",
  alfiles: "Alfiles",
  torres: "Torres",
  dama: "Dama",
  rey: "Rey",
};

export type SkillKey =
  | "aperturas"
  | "medioJuego"
  | "finales"
  | "calculo"
  | "posicional"
  | "tactica"
  | "problemista"
  | "resistencia";

export const SKILL_KEYS: SkillKey[] = [
  "aperturas",
  "medioJuego",
  "finales",
  "calculo",
  "posicional",
  "tactica",
  "problemista",
  "resistencia",
];

export const SKILL_LABEL: Record<SkillKey, string> = {
  aperturas: "Dominio de aperturas",
  medioJuego: "Medio juego",
  finales: "Finales",
  calculo: "Gran calculador",
  posicional: "Posicional",
  tactica: "Táctico",
  problemista: "Problemista",
  resistencia: "Resistencia (partidas lentas)",
};

export type Player = {
  /** Estado temporal: no cambia el Elo ni el potencial innato. */
  life?: PlayerLife;
  id: string;
  name: string;
  country: string;
  age: number;
  skills: Record<SkillKey, number>;
  pieces: Record<PieceKey, number>;
  combo: string;
  potential: number;
  /** Potencial máximo (PM): tope innato e inentrenable, único para cada jugador. */
  pm: number;
  form: number;
  fatigue: number;
  morale: number;
  salary: number;
  elo: number;
  contractYears: number;
  played: number;
  points: number;
  /** Foto del nivel al inicio de temporada (antes del envejecimiento) para ver la progresión. */
  seasonStart?: PlayerSnapshot;
};

export type PlayerSnapshot = {
  elo: number;
  skills: Record<SkillKey, number>;
  pieces: Record<PieceKey, number>;
};

export function snapshotPlayer(p: Player): PlayerSnapshot {
  return { elo: p.elo, skills: { ...p.skills }, pieces: { ...p.pieces } };
}

export type Team = {
  id: string;
  name: string;
  short: string;
  city: string;
  isUser: boolean;
  /** Club de relleno generado para completar la liga: sin historia ni ascensos. */
  isBot?: boolean;
  players: Player[];
  youth: Player[];
  budget: number;
};

export type BoardResult = {
  board: number;
  homePlayer: string;
  awayPlayer: string;
  score: number; // 1 / 0.5 / 0 for home
  story: string;
};

export type MatchResult = {
  round: number;
  homeId: string;
  awayId: string;
  homeScore: number;
  awayScore: number;
  boards: BoardResult[];
};

export type Fixture = { round: number; homeId: string; awayId: string };

export type TrainingKey = SkillKey | PieceKey;

export type ObjectiveType = "gain" | "avg" | "assign";

export type CampaignObjective = {
  id: string;
  type: ObjectiveType;
  key: TrainingKey;
  target: number;
  reward: number;
  title: string;
  detail: string;
  done: boolean;
  result: number;
};

export type CampaignWeek = {
  week: number;
  objectives: CampaignObjective[];
  earned: number;
};

export type Campaign = {
  week: number;
  objectives: CampaignObjective[];
  history: CampaignWeek[];
  totalEarned: number;
  completed: number;
  streak: number;
  bestStreak: number;
};

export type PreseasonInvite = {
  id: string;
  town: string;
  detail: string;
  fatigue: number;
  gain: number;
  fee: number;
  done: boolean;
};

export type Preseason = {
  invites: PreseasonInvite[];
  festivalDone: boolean;
  log: string[];
};

export type Phase = "pretemporada" | "liga";

export type Filial = {
  /** Liga agregada antigua, hasta el cierre de la temporada actual. */
  legacySeason?: boolean;
  id: string;
  letter: string;
  /** Escalera en la que juega el filial (puede ser inferior a la del primer equipo). */
  tier: string;
  /** Índice de categoría dentro de su escalera. */
  division: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  pts: number;
  /** Puntos de los 7 rivales de su liga, para saber si acaba entre los dos primeros. */
  rivalPts: number[];
  /** Rivales de su liga (7 clubs reales o bot). */
  rivals?: Team[];
  /** Calendario de la liga del filial. */
  fixtures?: Fixture[];
  /** Resultados jornada a jornada de la liga del filial. */
  results?: MatchResult[];
  /** Jugadores propios del filial (jóvenes del club) para completar los tableros. */
  squad?: Player[];
};

/** Liga paralela del resto de categorías del juego. */
export type WorldLeague = {
  /** Escalera (valenciana, espana, europa, mundial, campeones). */
  tier?: string;
  division: number;
  /** true = es la categoría del primer equipo (sale del estado, no del mundo). */
  own?: boolean;
  teams: Team[];
  fixtures: Fixture[];
  results: MatchResult[];
};

export type RetiredPlayer = {
  id: string;
  name: string;
  age: number;
  elo: number;
  season: number;
  games: number;
  points: number;
  tribute: boolean;
};

export type UnlockedAchievement = {
  id: string;
  season: number;
  round: number;
};

export type GameState = {
  outsideOffers?: OutsideOffer[];
  lifeLog?: LifeEvent[];
  lifeTick?: string;
  lifeSequence?: number;
  /** Versión de formato del guardado, independiente de la temporada. */
  saveVersion?: number;
  /**
   * Versión del catálogo de clubes con el que se creó la partida.
   * Se usa para migrar nombres/abreviaturas sin romper partidas guardadas.
   */
  clubsVersion?: number;
  /** Retos tácticos de la plaza: semana actual, retos intentados y racha. */
  plaza?: { week: string; tried: string[]; streak: number };
  /** Códigos QR de recompensa ya canjeados (no se pueden repetir). */
  redeemed?: string[];
  clubName: string;
  managerName: string;
  season: number;
  round: number;
  phase: Phase;
  /** Escalera de competición actual (ver TIERS en engine.ts). */
  tier: string;
  /** Índice de la categoría DENTRO de la escalera `tier`. */
  division: number;
  filiales: Filial[];
  preseason: Preseason;
  teams: Team[];
  fixtures: Fixture[];
  results: MatchResult[];
  training: Record<string, TrainingKey>;
  lineup: string[];
  market: Player[];
  youthFixtures: Fixture[];
  youthResults: MatchResult[];
  /**
   * Liga de cantera: competición PARALELA e independiente de la del primer
   * equipo. Tiene sus propias categorías y sus propios rivales (academias),
   * y el juvenil sube y baja por méritos propios.
   */
  youthDivision?: number;
  youthRivals?: Team[];
  youthPalmares?: { season: number; position: number; division: number; movement: string }[];
  campaign: Campaign;
  news: string[];
  palmares: {
    season: number;
    position: number;
    points: number;
    division: number;
    movement?: string;
    /** Escalera en la que se jugó esa temporada (nombre legible). */
    tier?: string;
    /** Nombre de la categoría, para que el palmarés no dependa de índices. */
    divisionName?: string;
  }[];
  club: ClubHouse;
  achievements: UnlockedAchievement[];
  /** Jugadores retirados y si ya se les hizo un homenaje. */
  retired: RetiredPlayer[];
  /** Cartera de técnicos disponibles esta semana (se renueva cada jornada). */
  bargains?: Record<string, Bargain>;
  rivalStaff?: RivalStaff[];
  staffWeek?: string;
  staffSeasonTick?: number;
  staffMarket: StaffCandidate[];
  /** Técnicos contratados, con su ficha completa, por rol. */
  staffHired: Record<string, StaffCandidate | null>;
  /** Años de contrato que le quedan a cada técnico, por rol. */
  staffContracts: Record<string, number>;
  /** Entrenamiento automático del primer entrenador. */
  autoTraining: boolean;
  /** Resto de categorías del juego, simuladas jornada a jornada. */
  world: WorldLeague[];
};



export type Trophy = {
  id: string;
  season: number;
  title: string;
  detail: string;
  icon: string;
  kind: "liga" | "ascenso" | "cantera" | "filial" | "evento";
};

export type EquipmentItem = {
  id: string;
  name: string;
  icon: string;
  price: number;
  max: number;
  category: string;
  detail: string;
  training?: number;
  fatigue?: number;
  morale?: number;
  comfort?: number;
  income?: number;
};

export type SponsorDef = {
  id: string;
  name: string;
  tier: "Local" | "Autonómico" | "Nacional";
  perRound: number;
  signing: number;
  minComfort: number;
  detail: string;
};

export type GrantDef = {
  id: string;
  name: string;
  scope: "Local" | "Autonómica" | "Nacional";
  events: number;
  reward: number;
  detail: string;
};

export type ClubHouse = {
  equipment: Record<string, number>;
  trophies: Trophy[];
  sponsorId: string | null;
  eventsHeld: number;
  grantsClaimed: string[];
  eventLog: string[];
  purchaseLog?: PurchaseRecord[];
};

export type PurchaseRecord = {
  itemId: string;
  name: string;
  quantity: number;
  cost: number;
  date: string;
  season: number;
  round: number;
};
