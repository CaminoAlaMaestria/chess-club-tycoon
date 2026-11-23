import type { GameState, Team, Player } from "./types";

export type Achievement = {
  id: string;
  title: string;
  detail: string;
  icon: string;
  reward: number;
  hidden?: boolean;
};

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "primera_victoria",
    title: "Primer triunfo",
    detail: "Gana tu primer partido de liga.",
    icon: "🥇",
    reward: 3000,
  },
  {
    id: "primer_fichaje",
    title: "Operación cerrada",
    detail: "Ficha a un jugador del mercado.",
    icon: "📝",
    reward: 2000,
  },
  {
    id: "vendedor",
    title: "Salida rentable",
    detail: "Vende un jugador de la plantilla.",
    icon: "💰",
    reward: 2000,
  },
  {
    id: "primer_patrocinio",
    title: "Cartel en la entrada",
    detail: "Firma tu primer patrocinador.",
    icon: "🤝",
    reward: 5000,
  },
  {
    id: "primer_evento",
    title: "Anfitrión",
    detail: "Organiza tu primer evento en el club.",
    icon: "🎉",
    reward: 2500,
  },
  {
    id: "primer_subvencion",
    title: "Caja reforzada",
    detail: "Cobra una subvención.",
    icon: "🏛",
    reward: 4000,
  },
  {
    id: "cantera",
    title: "De la cantera al cielo",
    detail: "Promociona un canterano al primer equipo.",
    icon: "🌱",
    reward: 3500,
  },
  {
    id: "filial",
    title: "Familia numerosa",
    detail: "Inscribe un equipo B, C o D.",
    icon: "🏢",
    reward: 8000,
  },
  {
    id: "primer_ascenso",
    title: "Un peldaño más arriba",
    detail: "Asciende de categoría con el primer equipo.",
    icon: "⬆",
    reward: 15000,
  },
  {
    id: "campeon",
    title: "Campeón de liga",
    detail: "Gana una Interclubs.",
    icon: "🏆",
    reward: 25000,
  },
  {
    id: "nacional",
    title: "En lo más alto",
    detail: "Llega a Primera División.",
    icon: "🇪🇸",
    reward: 50000,
  },
  {
    id: "estrella",
    title: "Fichaje estelar",
    detail: "Atrae a una estrella en las fiestas del pueblo.",
    icon: "⭐",
    reward: 10000,
    hidden: true,
  },
  {
    id: "millonario",
    title: "Millonario",
    detail: "Acumula más de 1.000.000 € en presupuesto.",
    icon: "💎",
    reward: 15000,
  },
  {
    id: "vitrina_llena",
    title: "Sala de leyendas",
    detail: "Llena la vitrina con 18 trofeos.",
    icon: "🏛",
    reward: 20000,
  },
  {
    id: "racha",
    title: "Racha perfecta",
    detail: "Completa 5 semanas plenas en la campaña de entrenamientos.",
    icon: "🔥",
    reward: 12000,
  },
  {
    id: "eventos_10",
    title: "Agenda social",
    detail: "Organiza 10 eventos en una sola temporada.",
    icon: "📅",
    reward: 10000,
  },
];

export type UnlockedAchievement = {
  id: string;
  season: number;
  round: number;
};

export function initialAchievements(): UnlockedAchievement[] {
  return [];
}

function has(state: GameState, id: string) {
  return state.achievements.some((a) => a.id === id);
}

function unlock(state: GameState, id: string): GameState {
  if (has(state, id)) return state;
  const ach = ACHIEVEMENTS.find((a) => a.id === id);
  if (!ach) return state;
  const s: GameState = structuredClone(state);
  s.achievements = [{ id, season: s.season, round: s.round }, ...s.achievements];
  const club = s.teams.find((t) => t.isUser)!;
  club.budget += ach.reward;
  s.news = [`Logro desbloqueado: ${ach.title} (${ach.icon}) +${ach.reward.toLocaleString("es-ES")} €.`, ...s.news].slice(0, 25);
  return s;
}

function userTeam(state: GameState): Team | undefined {
  return state.teams.find((t) => t.isUser);
}

function lastUserResult(state: GameState) {
  const team = userTeam(state);
  if (!team) return null;
  return [...state.results].reverse().find((r) => r.homeId === team.id || r.awayId === team.id);
}

/** Evalúa qué logros se han cumplido y los desbloquea con su recompensa. */
export function checkAchievements(state: GameState): GameState {
  let s: GameState = structuredClone(state);
  const team = userTeam(s);
  if (!team) return state;

  const last = lastUserResult(s);
  if (last) {
    const isHome = last.homeId === team.id;
    const mine = isHome ? last.homeScore : last.awayScore;
    const theirs = isHome ? last.awayScore : last.homeScore;
    if (mine > theirs) s = unlock(s, "primera_victoria");
  }

  if (team.budget > 1000000) s = unlock(s, "millonario");
  if (s.club.trophies.length >= 18) s = unlock(s, "vitrina_llena");
  if (s.filiales.length > 0) s = unlock(s, "filial");
  if (s.campaign.bestStreak >= 5) s = unlock(s, "racha");
  if ((s.tier ?? "valenciana") === "espana" || (s.tier ?? "valenciana") === "valenciana") {
    if ((s.tier ?? "valenciana") === "espana") s = unlock(s, "nacional");
  }
  if (s.club.eventsHeld >= 10) s = unlock(s, "eventos_10");

  const palm = s.palmares[0];
  if (palm) {
    if (palm.position === 1) s = unlock(s, "campeon");
    if ((palm.movement ?? "").startsWith("¡Ascenso")) s = unlock(s, "primer_ascenso");
  }

  return s;
}

export function checkAfterSign(state: GameState): GameState {
  return checkAchievements(unlock(state, "primer_fichaje"));
}

export function checkAfterSell(state: GameState): GameState {
  return checkAchievements(unlock(state, "vendedor"));
}

export function checkAfterSponsor(state: GameState): GameState {
  return checkAchievements(unlock(state, "primer_patrocinio"));
}

export function checkAfterEvent(state: GameState): GameState {
  return checkAchievements(unlock(state, "primer_evento"));
}

export function checkAfterGrant(state: GameState): GameState {
  return checkAchievements(unlock(state, "primer_subvencion"));
}

export function checkAfterPromote(state: GameState): GameState {
  return checkAchievements(unlock(state, "cantera"));
}

export function checkAfterFestivalStar(state: GameState, player: Player): GameState {
  if (player.elo >= 2450) {
    const s = unlock(state, "estrella");
    return checkAchievements(s);
  }
  return checkAchievements(state);
}

export function unlockedCount(state: GameState) {
  return state.achievements.length;
}

export function achievementById(id: string) {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
