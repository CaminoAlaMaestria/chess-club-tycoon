import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Chess, type Square } from "chess.js";
import { useGame } from "@/game/store";
import { play } from "@/game/sound";
import { MeridaBoard } from "./MeridaBoard";

/** Problema de mate: `moves` en UCI alternando blancas/negras; `mate` = nº de jugadas blancas (1, 2, 3...). */
export type MatePuzzle = { id: string; fen: string; mate: number; moves: string[]; author: string; source: string; year: string };

const ES: Record<string, string> = { K: "R", Q: "D", R: "T", B: "A", N: "C" };
const uciObj = (u: string) => (u[4] ? { from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] } : { from: u.slice(0, 2), to: u.slice(2, 4) });
const toEs = (san: string) => san.replace(/[KQRBN]/g, (p) => ES[p] ?? p);

export function PlazaTable() {
  const { state, solvePlaza } = useGame();
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState<MatePuzzle[] | null>(null);

  useEffect(() => {
    if (open && !all) import("@/game/matePuzzles.json").then((m) => setAll(m.default as MatePuzzle[]));
  }, [open, all]);

  if (!state) return null;
  const week = `${state.season}-${state.phase}-${state.round}`;
  const tried = state.plaza?.week === week ? state.plaza.tried : [];
  const streak = state.plaza?.streak ?? 0;
  let weekly: MatePuzzle[] = [];
  if (all) {
    const idx = ((state.season * 31 + state.round) % all.length + all.length) % all.length;
    weekly = [0, 1, 2, 3, 4].map((i) => all[(idx * 5 + i) % all.length]!);
  }
  const current = weekly.find((p) => !tried.includes(p.id));

  return (
    <>
      <button
        onClick={() => { play("piece"); setOpen(true); }}
        aria-label="Mesa de retos de la plaza"
        className="absolute z-10 flex flex-col items-center"
        style={{ left: "41%", top: "44%" }}
      >
        <span className="text-4xl drop-shadow-[0_2px_6px_oklch(0_0_0_/_0.9)]">♞</span>
        <span className="font-display text-sm text-[oklch(0.99_0_0)] drop-shadow-[0_2px_6px_oklch(0_0_0_/_0.9)]">Mesa de la plaza</span>
      </button>
      {open && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-3" style={{ backgroundColor: "rgba(10,14,10,0.88)" }} onClick={() => setOpen(false)}>
          <div className="w-full max-w-md space-y-3 rounded-xl border-2 p-4 shadow-2xl" style={{ backgroundColor: "#2a1f15", borderColor: "#c9a35a", color: "#fbf6ea" }} onClick={(e) => e.stopPropagation()}>
            <p className="font-display text-xl">Abuelo Ernesto, el retador</p>
            <p className="text-sm">"Juegan blancas y dan mate. Si aciertas, el pueblo habla bien del club." Racha: {streak}</p>
            {!all ? (
              <p className="text-sm">Colocando las piezas…</p>
            ) : current ? (
              <PuzzlePlayer key={current.id} puzzle={current} onDone={(ok) => solvePlaza(week, current.id, ok)} />
            ) : (
              <p className="text-sm">Ya no quedan retos esta semana. Vuelve tras la próxima jornada.</p>
            )}
            <button className="w-full rounded-md py-2 font-display" style={{ backgroundColor: "#c9a35a", color: "#2a1f15" }} onClick={() => setOpen(false)}>
              Volver a la calle
            </button>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

function PuzzlePlayer({ puzzle, onDone }: { puzzle: MatePuzzle; onDone: (ok: boolean) => void }) {
  const game = useMemo(() => new Chess(puzzle.fen), [puzzle.fen]);
  const [fen, setFen] = useState(puzzle.fen);
  const [ply, setPly] = useState(0);
  const [sel, setSel] = useState<string | null>(null);
  const [last, setLast] = useState<string[]>([]);
  const [log, setLog] = useState<string[]>([]);
  const [status, setStatus] = useState<"play" | "won" | "lost">("play");
  const [msg, setMsg] = useState<string | null>(null);
  const [secs, setSecs] = useState(60);
  const [code, setCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (status !== "play") return;
    if (secs <= 0) { finish(false, `¡Se acabó el tiempo! La solución era: ${solution()}`); return; }
    const t = window.setTimeout(() => setSecs((x) => x - 1), 1000);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secs, status]);
  const size = typeof window !== "undefined" ? Math.min(340, window.innerWidth - 56) : 320;

  const targets = sel ? game.moves({ square: sel as Square, verbose: true }).map((m) => m.to) : [];

  const finish = (ok: boolean, text: string) => {
    setStatus(ok ? "won" : "lost");
    setMsg(text);
    play(ok ? "success" : "fail");
    if (ok) {
      window.setTimeout(() => play("coins"), 350);
      const rnd = Math.random().toString(36).slice(2, 10).toUpperCase();
      setCode(JSON.stringify({ app: "interclubs26", id: `PLAZA_${puzzle.id}_${rnd}`, mejoras: [{ tipo: "problemista", fuerza: 1 }] }, null, 2));
    }
    onDone(ok);
  };

  const solution = () => {
    const c = new Chess(puzzle.fen);
    return puzzle.moves.map((u) => toEs(c.move(uciObj(u)).san)).join(" ");
  };

  const onSquare = (sq: string) => {
    if (status !== "play" || game.turn() !== "w") return;
    const piece = game.get(sq as Square);
    if (!sel || (piece && piece.color === "w")) { setSel(piece?.color === "w" ? sq : null); return; }
    const expected = puzzle.moves[ply]!;
    const promo = (expected.slice(0, 4) === sel + sq ? expected[4] : undefined) ?? "q";
    let mv;
    try { mv = game.move({ from: sel, to: sq, promotion: promo }); } catch { setSel(null); return; }
    setSel(null);
    const uci = mv.from + mv.to + (mv.promotion ?? "");
    setFen(game.fen()); setLast([mv.from, mv.to]); setLog((l) => [...l, toEs(mv.san)]);
    play(mv.captured ? "capture" : "piece");
    const isFinal = ply === puzzle.moves.length - 1;
    if (isFinal) {
      if (game.isCheckmate()) finish(true, "¡Jaque mate! El abuelo te estrecha la mano.");
      else finish(false, `No es mate. La solución era: ${solution()}`);
      return;
    }
    if (uci !== expected) { finish(false, `Esa no era la clave. La solución era: ${solution()}`); return; }
    // Respuesta de las negras
    const reply = puzzle.moves[ply + 1]!;
    window.setTimeout(() => {
      const r = game.move(uciObj(reply));
      setFen(game.fen()); setLast([r.from, r.to]); setLog((l) => [...l, toEs(r.san)]);
      play(r.captured ? "capture" : "piece");
      setPly(ply + 2);
    }, 600);
  };

  const left = Math.ceil((puzzle.moves.length - ply) / 2);
  return (
    <div className="space-y-2">
      <p className="font-display text-lg">Mate en {puzzle.mate}</p>
      <p className="text-xs" style={{ color: "#e7dcc4" }}>{puzzle.author}{puzzle.source && puzzle.source !== "?" ? ` · ${puzzle.source}` : ""}{puzzle.year ? ` · ${puzzle.year}` : ""}</p>
      <div className="flex justify-center"><MeridaBoard fen={fen} size={size} selected={sel} targets={targets} last={last} onSquare={onSquare} /></div>
      <p className="min-h-5 text-sm">{log.length ? log.join("  ") : "Toca una pieza blanca y luego su casilla."}</p>
      {status === "play" && <p className="font-display text-lg" style={{ color: secs <= 10 ? "#ff8a7a" : "#f5d97a" }}>⏱ {secs}s</p>}
      {status === "play" && <p className="text-xs" style={{ color: "#e7dcc4" }}>{left === 1 ? "¡Ahora da mate!" : `Te quedan ${left} jugadas.`}</p>}
      {msg && <p className="rounded-md p-2 text-sm font-semibold" style={{ backgroundColor: status === "won" ? "#2f5a2a" : "#5a2a22" }}>{msg}</p>}
      {code && (
        <div className="space-y-2 rounded-md border p-2" style={{ borderColor: "#c9a35a", backgroundColor: "#1c140d" }}>
          <p className="text-sm font-semibold">Código de entrenamiento (Problemista +1). Canjéalo en Recompensas:</p>
          <pre className="overflow-x-auto whitespace-pre-wrap break-all text-[11px]" style={{ color: "#f5d97a" }}>{code}</pre>
          <button className="w-full rounded-md py-1.5 text-sm font-semibold" style={{ backgroundColor: "#f5d97a", color: "#2a1f15" }}
            onClick={() => { navigator.clipboard?.writeText(code).then(() => setCopied(true)); }}>
            {copied ? "¡Copiado!" : "Copiar código"}
          </button>
        </div>
      )}
      <p className="pt-1 text-[10px] opacity-80" style={{ color: "#e7dcc4" }}>Piezas Mérida de Armando Hernández Marroquín (licencia GPL, vía Lichess).</p>
    </div>
  );
}
