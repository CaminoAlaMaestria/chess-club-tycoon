import { z } from "zod";
import { computeElo, trainingCap } from "./engine";
import { PIECE_LABEL, SKILL_LABEL, type PieceKey, type Player, type SkillKey } from "./types";

/** Recompensas que llegan por QR desde las mini apps externas. */
const schema = z.object({
  app: z.literal("interclubs26"),
  id: z.string().trim().min(4).max(80),
  tipo: z.string().trim().min(2).max(30).optional(),
  fuerza: z.coerce.number().int().min(1).max(5).optional(),
  mejoras: z.array(z.object({ tipo: z.string().trim().min(2).max(30), fuerza: z.coerce.number().int().min(1).max(5) })).min(1).max(1).optional(),
});

const PIECE_MAP: Record<string, PieceKey> = {
  peon: "peones", peones: "peones", caballo: "caballos", caballos: "caballos",
  alfil: "alfiles", alfiles: "alfiles", torre: "torres", torres: "torres", dama: "dama", rey: "rey",
};
const SKILL_MAP: Record<string, SkillKey> = {
  tactica: "tactica", calculo: "calculo", aperturas: "aperturas", medio_juego: "medioJuego",
  mediojuego: "medioJuego", finales: "finales", resistencia: "resistencia",
  posicional: "posicional", problemista: "problemista",
};

export type Reward = {
  id: string;
  fuerza: number;
  target: { kind: "piece"; key: PieceKey } | { kind: "skill"; key: SkillKey };
  label: string;
};

export function parseReward(raw: string): { ok: true; reward: Reward } | { ok: false; error: string } {
  let obj: unknown;
  try {
    obj = JSON.parse(raw.trim());
  } catch {
    return { ok: false, error: "El código no es válido." };
  }
  const r = schema.safeParse(obj);
  if (!r.success) return { ok: false, error: "El código no pertenece a Interclubs Manager 26 o está incompleto." };
  const m = r.data.mejoras?.[0];
  const rawTipo = m?.tipo ?? r.data.tipo;
  const fuerza = m?.fuerza ?? r.data.fuerza;
  if (!rawTipo || !fuerza) return { ok: false, error: "El código no trae ninguna mejora." };
  const tipo = rawTipo.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/^pieza_/, "");
  if (PIECE_MAP[tipo]) {
    const key = PIECE_MAP[tipo];
    return { ok: true, reward: { id: r.data.id, fuerza, target: { kind: "piece", key }, label: PIECE_LABEL[key] } };
  }
  if (SKILL_MAP[tipo]) {
    const key = SKILL_MAP[tipo];
    return { ok: true, reward: { id: r.data.id, fuerza, target: { kind: "skill", key }, label: SKILL_LABEL[key] } };
  }
  return { ok: false, error: `Tipo de mejora desconocido: "${rawTipo}".` };
}

/** Cuanto más joven, más asimila: cantera 100%, jóvenes 75%, adultos 50%, veteranos 25%. */
export function ageFactor(age: number): number {
  if (age <= 18) return 1;
  if (age <= 23) return 0.75;
  if (age <= 32) return 0.5;
  return 0.25;
}

export function ageGroup(age: number): string {
  if (age <= 18) return "Cantera";
  if (age <= 23) return "Joven";
  if (age <= 32) return "Adulto";
  return "Veterano";
}

/** Puntos de mejora: individual mucho mayor que grupal. */
export function rewardGain(fuerza: number, age: number, group: boolean): number {
  const base = group ? fuerza * 0.8 : fuerza * 3;
  return Math.max(1, Math.round(base * ageFactor(age)));
}

export function applyReward(p: Player, r: Reward, group: boolean): { player: Player; gained: number } {
  const cap = trainingCap(p);
  const gain = rewardGain(r.fuerza, p.age, group);
  const np: Player = { ...p, skills: { ...p.skills }, pieces: { ...p.pieces } };
  let before: number;
  if (r.target.kind === "piece") {
    before = np.pieces[r.target.key];
    np.pieces[r.target.key] = Math.min(Math.max(cap, before), before + gain);
    np.elo = computeElo(np);
    return { player: np, gained: np.pieces[r.target.key] - before };
  }
  before = np.skills[r.target.key];
  np.skills[r.target.key] = Math.min(Math.max(cap, before), before + gain);
  if (r.target.key === "resistencia") np.fatigue = Math.max(0, np.fatigue - r.fuerza * (group ? 2 : 6));
  np.elo = computeElo(np);
  return { player: np, gained: np.skills[r.target.key] - before };
}
