import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BOARDS, drawAccepted, rivalLineup, strength } from "@/game/engine";
import type { GameState, Player } from "@/game/types";
import { play } from "@/game/sound";
import { PlayerTraits } from "./PlayerTraits";
import { ChessBoard, applyMove, initialBoard, type Board } from "./ChessBoard";
import { portraitFor } from "@/game/portraits";

const MATCH_MS = 10 * 60 * 1000; // 10 minutos a velocidad x1
const PHASE = (ply: number) => (ply < 24 ? "Apertura" : ply < 70 ? "Medio juego" : "Final");

type DbGame = { r: "1-0" | "0-1" | "1/2-1/2"; w: string; b: string; y: string; m: string; x: number };
type BoardLive = {
  eval: number; draw: "none" | "accepted" | "rejected"; msg?: string;
  moves: string[]; ply: number; pos: Board; last?: string | undefined; sans: string[];
  score: number; mate: boolean; src: string; over: boolean;
};

function playTo(b: BoardLive, n: number): BoardLive {
  let pos = b.pos, last = b.last;
  const sans = [...b.sans];
  for (let k = b.ply; k < n; k++) {
    const r = applyMove(pos, b.moves[k]!);
    pos = r.board; last = b.moves[k]; sans.push(r.san);
  }
  return { ...b, pos, last, sans, ply: n, over: b.over || n >= b.moves.length };
}

export function MatchLive({
  state,
  onFinish,
  onClose,
}: {
  state: GameState;
  onFinish: (agreedDraws: number[], userScores: number[]) => void;
  onClose: () => void;
}) {
  const user = state.teams.find((t) => t.isUser)!;
  const fx = state.fixtures.find((f) => f.round === state.round && (f.homeId === user.id || f.awayId === user.id));
  const rival = state.teams.find((t) => t.id === (fx?.homeId === user.id ? fx?.awayId : fx?.homeId));

  const mine: Player[] = useMemo(() => {
    const l = state.lineup.map((id) => user.players.find((p) => p.id === id)).filter(Boolean) as Player[];
    const rest = [...user.players].sort((a, b) => strength(b) - strength(a)).filter((p) => !l.includes(p));
    return [...l, ...rest].slice(0, BOARDS);
  }, [state, user]);
  const theirs: Player[] = useMemo(() => (rival ? rivalLineup(rival) : []), [rival]);

  const [speed, setSpeed] = useState(1);
  const [paused, setPaused] = useState(false);
  const [boards, setBoards] = useState<BoardLive[] | null>(null);
  const done = useRef(false);

  // Elegimos para cada mesa una partida real cuyo resultado encaje con la fuerza de los jugadores.
  useEffect(() => {
    let alive = true;
    import("@/game/pgnGames.json").then((mod) => {
      if (!alive) return;
      const db = (mod.default ?? mod) as unknown as DbGame[];
      setBoards(
        Array.from({ length: BOARDS }, (_, i) => {
          const a = mine[i], o = theirs[i];
          const diff = a && o ? strength(a) - strength(o) : 0;
          const pUser = Math.max(0.08, Math.min(0.92, 0.5 + diff / 120));
          const roll = Math.random();
          const score = roll < 0.28 ? 0.5 : Math.random() < pUser ? 1 : 0;
          const userWhite = i % 2 === 0;
          const ws = userWhite ? score : 1 - score;
          const want = ws === 1 ? "1-0" : ws === 0 ? "0-1" : "1/2-1/2";
          const pool = db.filter((g) => g.r === want);
          const mates = pool.filter((g) => g.x);
          const g = (mates.length && Math.random() < 0.6 ? mates : pool)[Math.floor(Math.random() * (mates.length && Math.random() < 0.6 ? mates.length : pool.length))] ?? pool[0]!;
          return {
            eval: 0, draw: "none", moves: g.m.split(" "), ply: 0, pos: initialBoard(), sans: [],
            score, mate: !!g.x, src: `${g.w} – ${g.b}${g.y && g.y !== "????" ? `, ${g.y}` : ""}`, over: false,
          } as BoardLive;
        }),
      );
    });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const maxPly = boards ? Math.max(...boards.map((b) => b.moves.length)) : 1;
  const allOver = !!boards && boards.every((b) => b.over);
  const curPly = boards ? Math.max(...boards.map((b) => b.ply)) : 0;

  useEffect(() => {
    if (!boards || paused || allOver) return;
    const id = setTimeout(() => {
      setBoards((bs) =>
        bs!.map((b) => {
          if (b.over) return b;
          const nb = playTo(b, b.ply + 1);
          const target = (b.score - 0.5) * 10 * (nb.ply / b.moves.length);
          nb.eval = Math.max(-5, Math.min(5, target + (Math.random() - 0.5) * 1.6 * (1 - nb.ply / b.moves.length)));
          if (nb.over) nb.eval = (b.score - 0.5) * 10;
          return nb;
        }),
      );
      if (Math.random() < 0.35) play("piece");
    }, MATCH_MS / maxPly / speed);
    return () => clearTimeout(id);
  }, [boards, paused, speed, maxPly, allOver]);

  const skip = () => setBoards((bs) => bs && bs.map((b) => (b.over ? b : { ...playTo(b, b.moves.length), eval: (b.score - 0.5) * 10 })));

  const finish = () => {
    if (done.current || !boards) return;
    done.current = true;
    play("bell");
    onFinish(boards.map((b, i) => (b.draw === "accepted" ? i + 1 : 0)).filter(Boolean), boards.map((b) => b.score));
  };

  const propose = (i: number) => {
    const ok = drawAccepted(mine[i]!, theirs[i]!, boards![i]!.eval);
    play(ok ? "success" : "fail");
    setBoards((bs) =>
      bs!.map((b, j) =>
        j !== i
          ? b
          : ok
            ? { ...b, draw: "accepted", over: true, score: 0.5, eval: 0, msg: `${theirs[i]!.name} acepta las tablas. ½ - ½` }
            : { ...b, draw: "rejected", msg: `${theirs[i]!.name} rechaza la oferta y sigue luchando.` },
      ),
    );
  };

  const resultText = (b: BoardLive, i: number) => {
    const userWhite = i % 2 === 0;
    const ws = userWhite ? b.score : 1 - b.score;
    const r = ws === 1 ? "1-0" : ws === 0 ? "0-1" : "½-½";
    const how = b.draw === "accepted" ? "tablas pactadas" : b.score === 0.5 ? "tablas" : b.mate ? "jaque mate" : "abandono";
    const who = b.score === 1 ? "¡Gana tu jugador!" : b.score === 0 ? "Gana el rival" : "Reparto del punto";
    return `${r} · ${how} · ${who}`;
  };
  const userPts = boards ? boards.filter((b) => b.over).reduce((a, b) => a + b.score, 0) : 0;
  const rivalPts = boards ? boards.filter((b) => b.over).reduce((a, b) => a + 1 - b.score, 0) : 0;

  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="fixed inset-0 z-[100] overflow-y-auto p-3" style={{ backgroundColor: "#1a120c", color: "#f3e6cf" }}>
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-3xl leading-none">En directo · J{state.round}</h2>
            <p className="text-sm opacity-80">
              {user.name} vs {rival?.name ?? "—"} · {PHASE(curPly)} · Marcador {userPts} - {rivalPts}
            </p>
          </div>
          <div className="flex gap-2 text-sm">
            <button className="wood-sign px-3 py-1" onClick={() => setPaused((p) => !p)}>{paused ? "▶" : "⏸"}</button>
            {[1, 2, 4, 8].map((s) => (
              <button key={s} className={`wood-sign px-3 py-1 ${speed === s ? "brass-text" : ""}`} onClick={() => setSpeed(s)}>
                x{s}
              </button>
            ))}
            <button className="wood-sign px-3 py-1" onClick={skip}>Saltar</button>
          </div>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/15">
          <div className="h-full bg-primary transition-all" style={{ width: `${(curPly / maxPly) * 100}%` }} />
        </div>

        {!boards && <p className="mt-6 text-center opacity-80">Colocando las piezas…</p>}
        {allOver && (
          <div className="mt-4 rounded-lg border p-3 text-center text-xl font-semibold" style={{ backgroundColor: "#3a2a12", borderColor: "#c9a13f", color: "#f2dc7a" }}>
            Resultado final: {user.name} {userPts} - {rivalPts} {rival?.name ?? ""}
          </div>
        )}
        {boards && <div className="mt-4 grid gap-3 md:grid-cols-2">
          {mine.map((p, i) => {
            const r = theirs[i];
            const b = boards[i]!;
            const pct = 50 + b.eval * 10;
            return (
              <div key={p.id} className="rounded-lg border p-3" style={{ backgroundColor: "#2e1f14", borderColor: "#7a5a36" }}>
                <div className="flex items-center justify-between text-xs uppercase tracking-widest opacity-75">
                  <span>Mesa {i + 1}</span>
                  <span>{b.over ? "Terminada" : `${PHASE(b.ply)} · jugada ${Math.ceil(b.ply / 2)}`}</span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2 font-semibold">
                  <span className="flex items-center gap-2">
                    <img src={portraitFor(p)} alt={p.name} className="h-11 w-11 rounded-full border-2 border-[oklch(0.8_0.12_85)] object-cover" />
                    <span>{p.name} <span className="block text-xs opacity-70">{p.elo} · {i % 2 === 0 ? "Blancas ♔" : "Negras ♚"}</span></span>
                  </span>
                  <span className="opacity-60">vs</span>
                  {r && (
                    <span className="flex items-center gap-2 text-right">
                      <span>{r.name} <span className="block text-xs opacity-70">{r.elo} · {i % 2 === 0 ? "Negras ♚" : "Blancas ♔"}</span></span>
                      <img src={portraitFor(r)} alt={r.name} className="h-11 w-11 rounded-full border-2 border-[oklch(0.8_0.12_85)] object-cover" />
                    </span>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap items-start gap-3">
                  <ChessBoard board={b.pos} last={b.last} size={200} />
                  <div className="min-w-[90px] flex-1 text-xs">
                    <p className="uppercase tracking-widest opacity-70">Jugadas</p>
                    <ol className="mt-1 space-y-0.5 font-mono">
                      {Array.from({ length: Math.ceil(b.sans.length / 2) }, (_, k) => ({ n: k + 1, w: b.sans[k * 2], bl: b.sans[k * 2 + 1] }))
                        .slice(-8)
                        .map((m) => (
                          <li key={m.n}>{m.n}. {m.w} {m.bl ?? ""}</li>
                        ))}
                    </ol>
                  </div>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-[oklch(0.2_0.02_60)]" aria-label="Ventaja">
                  <div className="h-full bg-[oklch(0.92_0.03_85)] transition-all" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-1 text-[10px] italic opacity-60">Partida real: {b.src}</p>
                {b.over && (
                  <p className="mt-2 rounded px-2 py-1 text-center text-sm font-bold" style={{ backgroundColor: b.score === 1 ? "#2f5a2a" : b.score === 0 ? "#6a2420" : "#4a4030", color: "#fff6e0" }}>
                    {resultText(b, i)}
                  </p>
                )}
                <PlayerTraits player={p} />
                {b.msg && <p className="mt-2 text-sm italic">🧑‍✈️ {b.msg}</p>}
                {b.draw === "none" && !b.over && r && (
                  <button onClick={() => propose(i)} className="wood-sign mt-2 w-full px-3 py-1.5 text-sm">
                    Capitán: proponer tablas
                  </button>
                )}
              </div>
            );
          })}
        </div>}

        <div className="mt-4 flex justify-end gap-2">
          {curPly === 0 && <button className="px-3 py-2 text-sm opacity-70" onClick={onClose}>Cancelar</button>}
          <button
            disabled={!allOver}
            onClick={finish}
            className="wood-sign px-4 py-2 font-display text-lg brass-text disabled:opacity-40"
          >
            Firmar el acta
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
