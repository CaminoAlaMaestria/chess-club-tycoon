import { useState } from "react";
import { useGame } from "@/game/store";
import { play } from "@/game/sound";

type Puzzle = { id: string; title: string; fen: string; options: string[]; answer: string; why: string };

const PUZZLES: Puzzle[] = [
  { id: "p1", title: "El pasillo trasero", fen: "6k1/5ppp/8/8/8/8/5PPP/3R2K1", options: ["Td7", "Td8#", "f4"], answer: "Td8#", why: "El rey negro está encerrado por sus propios peones: mate del pasillo." },
  { id: "p2", title: "El pastor despistado", fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR", options: ["Dxf7#", "Dxe5+", "Ag5"], answer: "Dxf7#", why: "La dama apoyada por el alfil remata en f7, el punto débil." },
  { id: "p3", title: "La ahogadita", fen: "6rk/6pp/7N/8/8/8/8/6K1", options: ["Cg4", "Cf7#", "Rf2"], answer: "Cf7#", why: "El rey está rodeado por sus piezas: el caballo da mate ahogado." },
  { id: "p4", title: "Rey en la esquina", fen: "k7/8/1K6/8/8/8/8/7Q", options: ["Da1+", "Dh7", "Dh8#"], answer: "Dh8#", why: "La dama controla la octava y el rey blanco cubre a7 y b7." },
];

const GLYPH: Record<string, string> = { K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙", k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };

function Board({ fen }: { fen: string }) {
  const rows = fen.split("/").map((r) => r.replace(/\d/g, (d) => ".".repeat(Number(d))).split(""));
  return (
    <div className="grid w-56 grid-cols-8 overflow-hidden rounded-sm">
      {rows.flatMap((row, r) =>
        row.map((c, f) => (
          <div key={`${r}-${f}`} className={`flex aspect-square items-center justify-center text-2xl leading-none ${(r + f) % 2 ? "bg-[oklch(0.55_0.08_55)]" : "bg-[oklch(0.86_0.05_80)]"} ${c === c.toUpperCase() ? "text-[oklch(0.99_0_0)] [text-shadow:0_0_2px_oklch(0_0_0)]" : "text-[oklch(0.15_0_0)]"}`}>
            {c !== "." ? GLYPH[c] : ""}
          </div>
        )),
      )}
    </div>
  );
}

export function PlazaTable() {
  const { state, solvePlaza } = useGame();
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  if (!state) return null;
  const week = `${state.season}-${state.phase}-${state.round}`;
  const idx = (state.season * 15 + state.round) % PUZZLES.length;
  const weekly = [PUZZLES[idx], PUZZLES[(idx + 1) % PUZZLES.length]].filter((p): p is Puzzle => !!p);
  const tried = state.plaza?.week === week ? state.plaza.tried : [];
  const current = weekly.find((p) => !tried.includes(p.id));
  const streak = state.plaza?.streak ?? 0;

  return (
    <>
      <button
        onClick={() => { play("piece"); setOpen(true); setFeedback(null); }}
        aria-label="Mesa de retos de la plaza"
        className="absolute z-10 flex flex-col items-center"
        style={{ left: "41%", top: "44%" }}
      >
        <span className="text-4xl drop-shadow-[0_2px_6px_oklch(0_0_0_/_0.9)]">♞</span>
        <span className="font-display text-sm text-[oklch(0.99_0_0)] drop-shadow-[0_2px_6px_oklch(0_0_0_/_0.9)]">Mesa de la plaza</span>
      </button>
      {open && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[oklch(0_0_0_/_0.6)] p-4" onClick={() => setOpen(false)}>
          <div className="max-w-sm space-y-3 text-[oklch(0.99_0_0)]" onClick={(e) => e.stopPropagation()}>
            <p className="font-display text-xl">Abuelo Ernesto, el retador</p>
            <p className="text-sm">"Juegan blancas. Si aciertas, el pueblo habla bien del club." Racha: {streak}</p>
            {feedback && <p className="text-sm font-semibold">{feedback}</p>}
            {current ? (
              <>
                <p className="font-display text-lg">{current.title}</p>
                <Board fen={current.fen} />
                <div className="flex flex-wrap gap-2">
                  {current.options.map((o) => (
                    <button key={o} className="rounded border border-[oklch(0.99_0_0_/_0.6)] px-3 py-1 font-display"
                      onClick={() => {
                        const ok = o === current.answer;
                        play(ok ? "capture" : "piece");
                        window.setTimeout(() => play(ok ? "success" : "fail"), 180);
                        if (ok) window.setTimeout(() => play("coins"), 480);
                        solvePlaza(week, current.id, ok);
                        setFeedback(ok ? `¡Correcto! ${current.why}` : `No era eso: la buena era ${current.answer}. ${current.why}`);
                      }}>
                      {o}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-sm">Ya no quedan retos esta semana. Vuelve tras la próxima jornada.</p>
            )}
            <button className="font-display underline" onClick={() => setOpen(false)}>Volver a la calle</button>
          </div>
        </div>
      )}
    </>
  );
}
