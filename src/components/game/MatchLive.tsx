import {
  PIECE_THEMES,
  parsePieceTheme,
  readPieceTheme,
  savePieceTheme,
  pieceThemeInfo,
  type PieceTheme,
} from "@/game/pieceThemes";
import { publicMatchMessage } from "@/game/match";
import { scoutTrait } from "@/game/scouting";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Chess } from "chess.js";
import type { GameState } from "@/game/types";
import { play } from "@/game/sound";
import { portraitFor } from "@/game/portraits";
import { ChessBoard, type Board } from "./ChessBoard";
import { lifeLabel } from "@/game/life";
import intEscuela from "@/assets/town/int-escuela.jpg";
import {
  advanceBoard,
  agreeDraw,
  choosePlan,
  decisionPrompt,
  gameOf,
  makeLiveBoard,
  MAX_PLIES,
  needsDecision,
  PLAN_INFO,
  PLANS,
  playersForMatch,
  type LiveBoard,
} from "@/game/match";

const SESSION_KEY = "interclubs-manager-26-live-v1";
function boardFromFen(fen: string): Board {
  return new Chess(fen)
    .board()
    .map((row) => row.map((p) => (p ? (p.color === "w" ? p.type.toUpperCase() : p.type) : null)));
}
function resume(key: string, fresh: LiveBoard[]): LiveBoard[] {
  if (typeof window === "undefined") return fresh;
  try {
    const saved = JSON.parse(localStorage.getItem(SESSION_KEY) ?? "null");
    if (saved?.key !== key || !Array.isArray(saved.boards) || saved.boards.length !== 4)
      return fresh;
    for (const b of saved.boards as LiveBoard[]) {
      if (
        !Array.isArray(b.moves) ||
        b.moves.length > MAX_PLIES ||
        !PLANS.includes(b.plan) ||
        !Number.isFinite(b.rng) ||
        !Number.isInteger(b.decisions) ||
        b.decisions < 0 ||
        b.decisions > 3 ||
        !Array.isArray(b.messages) ||
        !Array.isArray(b.sans) ||
        typeof b.over !== "boolean" ||
        typeof b.userWhite !== "boolean" ||
        !Number.isFinite(b.estimate) ||
        typeof b.reason !== "string" ||
        !b.messages.every((m) => typeof m === "string") ||
        !b.sans.every((m) => typeof m === "string") ||
        (b.score !== null && ![0, 0.5, 1].includes(b.score))
      )
        return fresh;
      if (gameOf(b).fen() !== b.fen) return fresh;
    }
    return saved.boards;
  } catch {
    return fresh;
  }
}
export function MatchLive({
  state,
  onFinish,
  onClose,
}: {
  state: GameState;
  onFinish: (draws: number[], scores: number[]) => void;
  onClose: () => void;
}) {
  const user = state.teams.find((t) => t.isUser)!;
  const fixture = state.fixtures.find(
    (f) => f.round === state.round && (f.homeId === user.id || f.awayId === user.id),
  );
  const rival = state.teams.find(
    (t) => t.id === (fixture?.homeId === user.id ? fixture.awayId : fixture?.homeId),
  );
  const [mine, theirs] = useMemo(
    () => (rival ? playersForMatch(user, rival, state.lineup) : [[], []]),
    [user, rival, state.lineup],
  );
  const isHome = fixture?.homeId === user.id;
  const key = `${state.season}:${state.round}:${user.id}:${fixture?.homeId}:${fixture?.awayId}:${mine.map((p) => p.id).join(",")}:${theirs.map((p) => p.id).join(",")}`;
  const [boards, setBoards] = useState<LiveBoard[]>(() =>
    resume(
      key,
      Array.from({ length: 4 }, (_, i) =>
        makeLiveBoard(`${key}:${i}`, (i % 2 === 0) === isHome, mine[i], theirs[i]),
      ),
    ),
  );
  const [pieceTheme, setPieceTheme] = useState<PieceTheme>(readPieceTheme);
  const [appearanceError, setAppearanceError] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [paused, setPaused] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);
  const done = useRef(false);
  const pending = boards.findIndex(needsDecision);
  const allOver = boards.every((b) => b.over);
  const ply = Math.max(...boards.map((b) => b.moves.length));
  const step = useCallback(
    (bs: LiveBoard[]) =>
      bs.map((b, i) => (!mine[i] || !theirs[i] ? b : advanceBoard(b, mine[i]!, theirs[i]!))),
    [mine, theirs],
  );

  useEffect(() => {
    if (done.current) return;
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify({ version: 1, key, boards }));
    } catch {
      setStorageError(true);
    }
  }, [boards, key]);
  useEffect(() => {
    if (paused || pending >= 0 || allOver) return;
    const id = window.setTimeout(
      () => {
        setBoards((bs) => step(bs));
        play("piece");
      },
      600000 / MAX_PLIES / speed,
    );
    return () => window.clearTimeout(id);
  }, [boards, paused, pending, allOver, speed, step]);

  const skip = () =>
    setBoards((bs) => {
      let next = bs;
      // Acceleration stops at EVERY decision; no auto-answer and no predetermined winner.
      for (
        let i = 0;
        i <= MAX_PLIES && !next.some(needsDecision) && !next.every((b) => b.over);
        i++
      )
        next = step(next);
      return next;
    });
  const finish = () => {
    if (done.current || !allOver) return;
    done.current = true;
    onFinish(
      boards.flatMap((b, i) => (b.agreedDraw ? [i + 1] : [])),
      boards.map((b) => b.score ?? 0.5),
    );
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      /* Season store reports its own save errors. */
    }
    play("bell");
  };
  const points = boards.reduce((sum, b) => sum + (b.over ? (b.score ?? 0) : 0), 0);
  const otherPoints = boards.reduce((sum, b) => sum + (b.over ? 1 - (b.score ?? 0.5) : 0), 0);
  if (typeof document === "undefined") return null;
  if (!fixture || !rival)
    return createPortal(
      <div role="alert" className="fixed inset-0 z-[100] bg-background p-6">
        No hay un encuentro pendiente. <button onClick={onClose}>Cerrar</button>
      </div>,
      document.body,
    );
  return createPortal(
    <div
      className="newspaper-page fixed inset-0 z-[100] overflow-y-auto p-3"
      style={{
        backgroundColor: "#061f17",
        backgroundImage: `linear-gradient(rgba(6,20,14,0.68), rgba(6,20,14,0.82)), url(${intEscuela})`,
        backgroundSize: "cover",
        backgroundPosition: "center top",
        backgroundRepeat: "no-repeat",
        color: "#f3e6cf",
      }}
    >
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-3xl">En directo · J{state.round}</h2>
            <p>
              {user.name} {points} – {otherPoints} {rival.name}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              className="wood-sign px-3 py-2"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Reanudar" : "Pausar"}
            >
              {paused ? "Reanudar" : "Pausar"}
            </button>
            {[1, 2, 4, 8].map((s) => (
              <button
                key={s}
                aria-pressed={speed === s}
                className="wood-sign px-3 py-2"
                onClick={() => setSpeed(s)}
              >
                ×{s}
              </button>
            ))}
            <button
              disabled={pending >= 0 || allOver}
              className="wood-sign px-3 py-2 disabled:opacity-40"
              onClick={skip}
            >
              Siguiente decisión
            </button>
          </div>
        </header>
        <section
          aria-label="Apariencia de las piezas"
          className="panel my-2 flex flex-wrap items-center gap-2 px-2 py-1.5 text-xs"
        >
          <label className="text-xs" htmlFor="interclubs-piece-theme">
            Estilo de piezas
          </label>
          <select
            id="interclubs-piece-theme"
            className="max-w-full rounded border border-border bg-background px-2 py-1 text-xs"
            value={pieceTheme}
            onChange={(e) => {
              const theme = parsePieceTheme(e.target.value);
              setPieceTheme(theme);
              setAppearanceError(!savePieceTheme(theme));
            }}
          >
            {PIECE_THEMES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
          <p className="text-[11px] opacity-80">
            {pieceThemeInfo(pieceTheme).author} · {pieceThemeInfo(pieceTheme).license}
          </p>
          <details className="w-full text-[11px] opacity-80">
            <summary className="cursor-pointer">Licencias y alternativas</summary>
            <p className="mt-2">
              Los originales Alpha y California no están incluidos por sus restricciones de uso
              comercial. Angular y Costa son diseños originales alternativos, no esos conjuntos.
              Staunton 3D utiliza los renders de James Clarke. No hay afiliación con Lichess.
            </p>
            <p className="mt-1">
              Cburnett y Mérida: GPL v2 o posterior; Fantasía y Staunton 3D: MIT; Chessnut: Apache
              2.0. Fuentes editables, atribuciones y textos de licencia incluidos en el código
              distribuido.
            </p>
            <p className="mt-1">
              <a
                className="underline"
                href="https://github.com/CaminoAlaMaestria/chess-club-tycoon/tree/main/src/assets/pieces/sets"
                target="_blank"
                rel="noopener noreferrer"
              >
                Consultar fuentes y licencias de las piezas
              </a>
            </p>
          </details>
          {appearanceError && (
            <p role="status" className="w-full text-sm">
              El estilo se ha aplicado, pero no se ha podido guardar en este dispositivo.
            </p>
          )}
        </section>
        <p className="mt-2 text-xs opacity-70">
          Simulación estratégica local con jugadas legales. Las valoraciones son aproximadas, no
          análisis de Stockfish. Se guarda el encuentro al avanzar.
        </p>
        {storageError && (
          <p role="alert">
            No se puede guardar el encuentro en este dispositivo. No cierres la página antes de
            firmar el acta.
          </p>
        )}
        <div className="my-3 h-1.5 overflow-hidden rounded bg-white/10">
          <div className="h-full bg-amber-400" style={{ width: `${(ply / MAX_PLIES) * 100}%` }} />
        </div>
        {pending >= 0 && (
          <section aria-labelledby="decision-title" className="cabinet my-4 p-4">
            <h3 id="decision-title" className="text-2xl" tabIndex={-1}>
              Capitán: decisión en el tablero {pending + 1}
            </h3>
            <p className="mt-2">{decisionPrompt(boards[pending]!)}</p>
            <p className="mt-1 text-sm">
              El encuentro queda pausado. Considera también el marcador global. Elegir un plan no
              garantiza ganar.
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {PLANS.map((plan) => (
                <button
                  key={plan}
                  className="wood-sign p-3 text-left transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2"
                  onClick={() =>
                    setBoards((bs) =>
                      bs.map((b, i) =>
                        i === pending ? choosePlan(b, plan, mine[i]!, theirs[i]!) : b,
                      ),
                    )
                  }
                >
                  <strong>{PLAN_INFO[plan].title}</strong>
                  <span className="mt-1 block text-xs">{PLAN_INFO[plan].detail}</span>
                  <span className="mt-1 block text-xs">
                    Rasgo propio: {mine[pending]!.skills[PLAN_INFO[plan].skill]} · Rival:{" "}
                    {scoutTrait(state, theirs[pending]!, PLAN_INFO[plan].skill)}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}
        {allOver && (
          <p role="status" className="my-4 rounded border border-amber-400 p-4 text-center text-xl">
            Resultado final: {points} – {otherPoints}. Firma el acta para registrar la jornada.
          </p>
        )}
        <div className="grid gap-3 md:grid-cols-2">
          {boards.map((b, i) => {
            const p = mine[i],
              r = theirs[i];
            const last = b.moves.at(-1);
            const size = expanded === i ? Math.min(420, window.innerWidth - 96) : 200;
            return (
              <article
                key={i}
                className={`panel rounded-lg border p-3 ${expanded === i ? "md:col-span-2" : ""}`}
              >
                <div className="flex justify-between text-xs uppercase tracking-widest">
                  <span>
                    Tablero {i + 1} · {b.userWhite ? "Blancas" : "Negras"}
                  </span>
                  <span>
                    {b.over ? "Terminado" : `Jugada ${Math.floor(b.moves.length / 2) + 1}`}
                  </span>
                </div>
                {(() => {
                  const mineSide = (
                    <span className="flex items-center gap-2">
                      {p && <img src={portraitFor(p)} alt="" className="h-10 w-10 rounded-full" />}
                      <span>
                        {p?.name ?? "Sin jugador"}
                        <small className="block">{p?.elo ?? "—"} Elo</small>
                      </span>
                    </span>
                  );
                  const rivalSide = (
                    <span className="text-right">
                      {r?.name ?? "Sin jugador"}
                      <small className="block">{r?.elo ?? "—"} Elo</small>
                    </span>
                  );
                  return (
                    <div className="my-2 flex items-center justify-between gap-2">
                      {b.userWhite ? mineSide : rivalSide}
                      <span>vs</span>
                      {b.userWhite ? rivalSide : mineSide}
                    </div>
                  );
                })()}
                {p && <p className="mb-2 text-xs opacity-75">{lifeLabel(p)}</p>}
                <button
                  aria-label={`Ampliar o reducir tablero ${i + 1}`}
                  className="block max-w-full"
                  onClick={() => setExpanded(expanded === i ? null : i)}
                >
                  <ChessBoard
                    board={boardFromFen(b.fen)}
                    last={last}
                    size={size}
                    theme={pieceTheme}
                    flipped={!b.userWhite}
                  />
                </button>
                <p className="mt-2 text-sm">
                  Plan: {PLAN_INFO[b.plan].title} · Decisiones: {b.decisions}/3
                </p>
                <p className="text-xs opacity-70">
                  Ventaja estimada propia: {b.estimate.toFixed(1)} (heurística de material y
                  actividad).
                </p>
                {b.messages[0] && (
                  <p className="mt-2 text-sm" aria-live="polite">
                    {publicMatchMessage(b.messages[0])}
                  </p>
                )}
                {b.over ? (
                  <p className="mt-2 rounded bg-black/20 p-2">
                    <strong>
                      {b.score === 1 ? "Victoria" : b.score === 0 ? "Derrota" : "Tablas"}
                    </strong>{" "}
                    · {b.reason}
                  </p>
                ) : (
                  p &&
                  r && (
                    <button
                      className="wood-sign mt-2 px-3 py-2 text-sm"
                      disabled={pending >= 0}
                      onClick={() =>
                        setBoards((bs) => bs.map((bb, j) => (j === i ? agreeDraw(bb, p, r) : bb)))
                      }
                    >
                      Proponer tablas
                    </button>
                  )
                )}
                <details className="mt-2 text-xs">
                  <summary>Jugadas y decisiones anteriores</summary>
                  <p className="mt-2 break-words font-mono">
                    {b.sans
                      .map((san, n) => `${n % 2 === 0 ? `${Math.floor(n / 2) + 1}. ` : ""}${san}`)
                      .join(" ")}
                  </p>
                  <ul>
                    {b.messages.map((msg, n) => (
                      <li key={n}>{publicMatchMessage(msg)}</li>
                    ))}
                  </ul>
                </details>
              </article>
            );
          })}
        </div>
        <footer className="my-5 flex justify-end gap-3">
          {ply === 0 && <button onClick={onClose}>Volver sin jugar</button>}
          <button
            disabled={!allOver}
            onClick={finish}
            className="wood-sign px-5 py-3 text-xl disabled:opacity-40"
          >
            Firmar el acta
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
