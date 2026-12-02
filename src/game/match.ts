import { Chess, type Color, type Move, type PieceSymbol } from "chess.js";
import type { Player, Team } from "./types";
import { hash, lifeRating, matchLineup, random } from "./life";

export const PLANS = ["attack", "defend", "passive", "positional", "allIn", "simplify"] as const;
export type Plan = (typeof PLANS)[number];
export const PLAN_INFO: Record<
  Plan,
  { title: string; detail: string; skill: keyof Player["skills"] }
> = {
  attack: {
    title: "Atacar",
    detail: "Iniciativa y presión sobre el rey; necesita coordinación.",
    skill: "tactica",
  },
  defend: {
    title: "Defender",
    detail: "Neutralizar amenazas y conservar material.",
    skill: "calculo",
  },
  passive: {
    title: "Jugar pasivo",
    detail: "Reducir exposición; se puede ceder actividad.",
    skill: "resistencia",
  },
  positional: {
    title: "Jugar posicional",
    detail: "Centralizar y mejorar piezas sin forzar.",
    skill: "posicional",
  },
  allIn: {
    title: "Arriesgarlo todo",
    detail: "Más presión y variación; también más errores.",
    skill: "calculo",
  },
  simplify: {
    title: "Simplificar",
    detail: "Buscar cambios; el final puede favorecer al rival.",
    skill: "finales",
  },
};
export const DECISION_PLIES = [16, 40, 64] as const;
export const MAX_PLIES = 160;
// Short, legal opening book only. No historical result and no fixed continuation after ply 16.
const OPENINGS = [
  "e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7 f1e1 b7b5 a4b3 d7d6 c2c3 e8g8",
  "e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3 d7d6 e1g1 e8g8 b1d2 a7a6 a2a4 c8e6",
  "d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 e2e3 e8g8 g1f3 h7h6 g5h4 b7b6 f1d3 c8b7",
].map((line) => line.split(" "));
export type LiveBoard = {
  moves: string[];
  fen: string;
  sans: string[];
  rng: number;
  opening: number;
  userWhite: boolean;
  plan: Plan;
  decisions: number;
  over: boolean;
  score: number | null;
  reason: string;
  estimate: number;
  messages: string[];
  agreedDraw: boolean;
};
const VALUES: Record<PieceSymbol, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
export function playersForMatch(user: Team, rival: Team, ids: string[]): [Player[], Player[]] {
  return [matchLineup(user, ids), matchLineup(rival)];
}
export function makeLiveBoard(
  seed: string,
  userWhite: boolean,
  mine?: Player,
  rival?: Player,
): LiveBoard {
  const over = !mine || !rival;
  return {
    moves: [],
    fen: new Chess().fen(),
    sans: [],
    rng: hash(seed),
    opening: hash(seed) % OPENINGS.length,
    userWhite,
    plan: "positional",
    decisions: 0,
    over,
    score: over ? (mine ? 1 : rival ? 0 : 0.5) : null,
    reason: over ? "Incomparecencia: falta un jugador disponible." : "",
    estimate: 0,
    messages: [],
    agreedDraw: false,
  };
}
export function gameOf(board: LiveBoard): Chess {
  // Replay, rather than FEN alone, preserves threefold-repetition and 50-move rules.
  const game = new Chess();
  for (const uci of board.moves)
    game.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      ...(uci[4] ? { promotion: uci[4] } : {}),
    });
  return game;
}
export function needsDecision(b: LiveBoard): boolean {
  return (
    !b.over &&
    b.decisions < DECISION_PLIES.length &&
    b.moves.length >= DECISION_PLIES[b.decisions]! &&
    (b.fen.split(" ")[1] === "w") === b.userWhite
  );
}
export function planRating(p: Player, plan: Plan): number {
  const skill = p.skills[PLAN_INFO[plan].skill];
  const phaseSkill = plan === "simplify" ? p.skills.finales : p.skills.medioJuego;
  return (
    p.elo +
    (skill - 50) * 1.8 +
    (phaseSkill - 50) * 0.5 +
    (p.form - 60) * 0.8 +
    (p.morale - 60) * 0.5 -
    p.fatigue * 1.5 +
    lifeRating(p)
  );
}
function value(game: Chess, color: Color): number {
  let score = 0;
  for (const row of game.board())
    for (const p of row) {
      if (!p) continue;
      const file = p.square.charCodeAt(0) - 97;
      const rank = Number(p.square[1]) - 1;
      const center = 7 - Math.abs(file - 3.5) - Math.abs(rank - 3.5);
      const activity =
        p.type === "p" ? (p.color === "w" ? rank : 7 - rank) * 5 : p.type === "k" ? 0 : center * 5;
      score += (p.color === color ? 1 : -1) * (VALUES[p.type] + activity);
    }
  return score;
}
function candidateScore(game: Chess, m: Move, color: Color, plan: Plan, ability: number): number {
  game.move(m);
  if (game.isCheckmate()) {
    game.undo();
    return 100000;
  }
  const replies = game.moves({ verbose: true });
  const threatened = replies.reduce(
    (best, r) => Math.max(best, r.captured ? VALUES[r.captured] - VALUES[r.piece] * 0.12 : 0),
    0,
  );
  const mateThreat = replies.some((r) => r.san.endsWith("#"));
  const material = value(game, color);
  const capture = m.captured ? VALUES[m.captured] : 0;
  const check = game.isCheck() ? 1 : 0;
  const advancement = color === "w" ? Number(m.to[1]) - 1 : 8 - Number(m.to[1]);
  const enemyKing = game
    .board()
    .flat()
    .find((p) => p?.type === "k" && p.color !== color);
  const distance = enemyKing
    ? Math.abs(m.to.charCodeAt(0) - enemyKing.square.charCodeAt(0)) +
      Math.abs(Number(m.to[1]) - Number(enemyKing.square[1]))
    : 8;
  let style = 0;
  if (plan === "attack") style = check * 55 + (8 - distance) * 5 + advancement * 3;
  if (plan === "defend") style = -threatened * 0.45 + (m.san.startsWith("O-O") ? 40 : 0);
  if (plan === "passive") style = -threatened * 0.55 - advancement * 4 - (capture ? 10 : 0);
  if (plan === "positional")
    style = (7 - Math.abs(m.to.charCodeAt(0) - 100.5) - Math.abs(Number(m.to[1]) - 4.5)) * 8;
  if (plan === "allIn") style = check * 100 + (8 - distance) * 11 + advancement * 6;
  if (plan === "simplify")
    style = capture * (0.1 + ability / 600) + (m.piece === "k" ? advancement * 5 : 0);
  const safety = plan === "allIn" ? 0.45 : plan === "passive" || plan === "defend" ? 1.2 : 0.9;
  const result = material - threatened * safety + style - (mateThreat ? 50000 : 0);
  game.undo();
  return result;
}
/** Local bounded heuristic manager simulation, NOT Stockfish or a centipawn engine. */
export function advanceBoard(board: LiveBoard, mine: Player, rival: Player): LiveBoard {
  if (board.over || needsDecision(board)) return board;
  const b: LiveBoard = {
    ...board,
    moves: [...board.moves],
    sans: [...board.sans],
    messages: [...board.messages],
  };
  const game = gameOf(b);
  const color = game.turn();
  const userTurn = (color === "w") === b.userWhite;
  const p = userTurn ? mine : rival;
  const opponent = userTurn ? rival : mine;
  const plan: Plan = userTurn
    ? b.plan
    : p.skills.finales > p.skills.tactica + 8
      ? "simplify"
      : p.skills.tactica > p.skills.posicional
        ? "attack"
        : "positional";
  const rng = random(b.rng);
  b.rng = Math.floor(rng() * 4294967296);
  const edge = planRating(p, plan) - planRating(opponent, userTurn ? "positional" : b.plan);
  // Attributes, both ratings and temporary states affect error size, not a preselected winner.
  const temperature = Math.max(
    8,
    Math.min(
      180,
      60 - edge * 0.08 + p.fatigue * 0.5 + (plan === "allIn" ? 55 : 0) - p.skills.calculo * 0.25,
    ),
  );
  const legal = game.moves({ verbose: true });
  const bookMove = OPENINGS[b.opening ?? 0]?.[b.moves.length];
  const opening = bookMove
    ? legal.find((m) => m.from + m.to + (m.promotion ?? "") === bookMove)
    : undefined;
  const chosen =
    opening ??
    legal
      .map((move) => ({
        move,
        score:
          candidateScore(game, move, color, plan, p.skills[PLAN_INFO[plan].skill]) +
          (rng() - 0.5) * temperature * 2,
      }))
      .sort((a, c) => c.score - a.score)[0]?.move;
  if (!chosen) return { ...b, over: true, score: 0.5, reason: "Tablas: sin jugadas legales." };
  game.move(chosen);
  b.moves.push(chosen.from + chosen.to + (chosen.promotion ?? ""));
  b.sans.push(chosen.san);
  b.fen = game.fen();
  b.estimate = Math.max(-10, Math.min(10, value(game, b.userWhite ? "w" : "b") / 100));
  if (game.isCheckmate()) {
    const whiteWins = game.turn() === "b";
    b.over = true;
    b.score = whiteWins === b.userWhite ? 1 : 0;
    b.reason = "Jaque mate.";
  } else if (game.isDraw()) {
    b.over = true;
    b.score = 0.5;
    b.reason = "Tablas reglamentarias (ahogado, repetición, material o regla de 50 movimientos).";
  } else if (b.moves.length >= MAX_PLIES) {
    // Honest adjudication at the simulation limit: no invented mate or historical attribution.
    const advantage =
      b.estimate + (planRating(mine, b.plan) - planRating(rival, "positional")) / 300;
    const roll = rng();
    const win = 1 / (1 + Math.exp(-advantage / 2));
    const draw = Math.max(0.1, 0.65 - Math.abs(advantage) * 0.08);
    b.score = roll < draw ? 0.5 : (roll - draw) / (1 - draw) < win ? 1 : 0;
    b.over = true;
    b.reason =
      "Adjudicación del simulador al llegar a 80 jugadas; no es un mate ni una partida histórica.";
  }
  return b;
}
export function choosePlan(board: LiveBoard, plan: Plan, mine: Player, rival: Player): LiveBoard {
  if (!needsDecision(board) || !PLANS.includes(plan)) return board;
  const skill = PLAN_INFO[plan].skill;
  const feedback = `${PLAN_INFO[plan].title}: ${mine.skills[skill]} frente a ${rival.skills[skill]} del rival. ${PLAN_INFO[plan].detail} No garantiza el resultado.`;
  return {
    ...board,
    plan,
    decisions: board.decisions + 1,
    messages: [feedback, ...board.messages].slice(0, 6),
  };
}
export function decisionPrompt(board: LiveBoard, mine: Player, rival: Player): string {
  const game = gameOf(board);
  const material = game
    .board()
    .flat()
    .filter((p) => p && p.type !== "k" && p.type !== "p").length;
  return `${game.isCheck() ? "Tu rey está en jaque: hay que responder legalmente. " : ""}${board.estimate < -1 ? "La posición necesita atención defensiva." : board.estimate > 1 ? "Tienes ventaja estimada: decide cómo aprovecharla." : "La posición está equilibrada según la heurística local."} ${material <= 6 ? "Quedan pocas piezas: valora el final." : "Hay piezas suficientes para maniobrar o buscar iniciativa."} Finales ${mine.skills.finales}/${rival.skills.finales}, táctica ${mine.skills.tactica}/${rival.skills.tactica} (propio/rival).`;
}
export function agreeDraw(b: LiveBoard, mine: Player, rival: Player): LiveBoard {
  if (b.over) return b;
  const accepts =
    b.estimate > -0.7 ||
    planRating(rival, "positional") < planRating(mine, b.plan) ||
    rival.fatigue > 70;
  return accepts
    ? {
        ...b,
        over: true,
        score: 0.5,
        reason: "Tablas pactadas por los capitanes.",
        agreedDraw: true,
      }
    : {
        ...b,
        messages: ["El rival rechaza las tablas y sigue jugando.", ...b.messages].slice(0, 6),
      };
}
