import { useEffect, useMemo, useRef, useState } from "react";
import { BOARDS, drawAccepted, rivalLineup, strength } from "@/game/engine";
import type { GameState, Player } from "@/game/types";
import { play } from "@/game/sound";
import { PlayerTraits } from "./PlayerTraits";

const TOTAL = 40; // pasos de la partida
const PHASE = (t: number) => (t < 12 ? "Apertura" : t < 28 ? "Medio juego" : "Final y apuros de reloj");

type BoardLive = { eval: number; draw: "none" | "accepted" | "rejected"; msg?: string };

export function MatchLive({
  state,
  onFinish,
  onClose,
}: {
  state: GameState;
  onFinish: (agreedDraws: number[]) => void;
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

  const [t, setT] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [paused, setPaused] = useState(false);
  const [boards, setBoards] = useState<BoardLive[]>(() => Array.from({ length: BOARDS }, () => ({ eval: 0, draw: "none" })));
  const done = useRef(false);

  useEffect(() => {
    if (paused || t >= TOTAL) return;
    const id = setTimeout(() => {
      setT((x) => x + 1);
      setBoards((bs) =>
        bs.map((b, i) => {
          if (b.draw === "accepted" || !mine[i] || !theirs[i]) return b;
          const bias = (strength(mine[i]!) - strength(theirs[i]!)) / 60;
          const next = Math.max(-5, Math.min(5, b.eval + bias + (Math.random() - 0.5) * 0.9));
          return { ...b, eval: next };
        }),
      );
      if (Math.random() < 0.35) play("piece");
    }, 600 / speed);
    return () => clearTimeout(id);
  }, [t, paused, speed, mine, theirs]);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    play("bell");
    onFinish(boards.map((b, i) => (b.draw === "accepted" ? i + 1 : 0)).filter(Boolean));
  };

  const propose = (i: number) => {
    const ok = drawAccepted(mine[i]!, theirs[i]!, boards[i]!.eval);
    play(ok ? "success" : "fail");
    setBoards((bs) =>
      bs.map((b, j) =>
        j !== i
          ? b
          : ok
            ? { ...b, draw: "accepted", eval: 0, msg: `${theirs[i]!.name} acepta las tablas. ½ - ½` }
            : { ...b, draw: "rejected", msg: `${theirs[i]!.name} rechaza la oferta y sigue luchando.` },
      ),
    );
  };

  const agreed = boards.filter((b) => b.draw === "accepted").length * 0.5;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-background/85 p-3 backdrop-blur-sm">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-3xl leading-none">En directo · J{state.round}</h2>
            <p className="text-sm opacity-80">
              {user.name} vs {rival?.name ?? "—"} · {PHASE(t)} · tablas pactadas {agreed}
            </p>
          </div>
          <div className="flex gap-2 text-sm">
            <button className="wood-sign px-3 py-1" onClick={() => setPaused((p) => !p)}>{paused ? "▶" : "⏸"}</button>
            {[1, 2, 4].map((s) => (
              <button key={s} className={`wood-sign px-3 py-1 ${speed === s ? "brass-text" : ""}`} onClick={() => setSpeed(s)}>
                x{s}
              </button>
            ))}
            <button className="wood-sign px-3 py-1" onClick={() => setT(TOTAL)}>Saltar</button>
          </div>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/15">
          <div className="h-full bg-primary transition-all" style={{ width: `${(t / TOTAL) * 100}%` }} />
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {mine.map((p, i) => {
            const r = theirs[i];
            const b = boards[i]!;
            const pct = 50 + b.eval * 10;
            return (
              <div key={p.id} className="rounded-lg border border-foreground/20 p-3">
                <div className="flex items-center justify-between text-xs uppercase tracking-widest opacity-75">
                  <span>Mesa {i + 1}</span>
                  <span>{b.draw === "accepted" ? "Tablas" : PHASE(t)}</span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2 font-semibold">
                  <span>{p.name} <span className="opacity-70">({p.elo})</span></span>
                  <span className="opacity-60">vs</span>
                  <span className="text-right">{r?.name ?? "—"} <span className="opacity-70">({r?.elo})</span></span>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-[oklch(0.2_0.02_60)]" aria-label="Ventaja">
                  <div className="h-full bg-[oklch(0.92_0.03_85)] transition-all" style={{ width: `${pct}%` }} />
                </div>
                <PlayerTraits player={p} />
                {b.msg && <p className="mt-2 text-sm italic">🧑‍✈️ {b.msg}</p>}
                {b.draw === "none" && t < TOTAL && r && (
                  <button onClick={() => propose(i)} className="wood-sign mt-2 w-full px-3 py-1.5 text-sm">
                    Capitán: proponer tablas
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex justify-end gap-2">
          {t === 0 && <button className="px-3 py-2 text-sm opacity-70" onClick={onClose}>Cancelar</button>}
          <button
            disabled={t < TOTAL}
            onClick={finish}
            className="wood-sign px-4 py-2 font-display text-lg brass-text disabled:opacity-40"
          >
            Firmar el acta
          </button>
        </div>
      </div>
    </div>
  );
}
