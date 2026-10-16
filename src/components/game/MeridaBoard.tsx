// Tablero "verde torneo" con piezas Mérida (SVG de lichess, GPL).
import wK from "@/assets/pieces/wK.svg";
import wQ from "@/assets/pieces/wQ.svg";
import wR from "@/assets/pieces/wR.svg";
import wB from "@/assets/pieces/wB.svg";
import wN from "@/assets/pieces/wN.svg";
import wP from "@/assets/pieces/wP.svg";
import bK from "@/assets/pieces/bK.svg";
import bQ from "@/assets/pieces/bQ.svg";
import bR from "@/assets/pieces/bR.svg";
import bB from "@/assets/pieces/bB.svg";
import bN from "@/assets/pieces/bN.svg";
import bP from "@/assets/pieces/bP.svg";

const IMG: Record<string, string> = { K: wK, Q: wQ, R: wR, B: wB, N: wN, P: wP, k: bK, q: bQ, r: bR, b: bB, n: bN, p: bP };
const LIGHT = "#eeeed2";
const DARK = "#769656";

export function MeridaBoard({
  fen, size = 320, selected, targets = [], last, onSquare,
}: {
  fen: string; size?: number; selected?: string | null; targets?: string[]; last?: string[]; onSquare?: (sq: string) => void;
}) {
  const rows = fen.split(" ")[0]!.split("/").map((r) => r.replace(/\d/g, (d) => ".".repeat(Number(d))).split(""));
  const cell = size / 8;
  return (
    <div className="rounded-md p-1.5 shadow-xl" style={{ backgroundColor: "#3f5a2a", width: size + 12 }}>
      <div className="grid" style={{ width: size, height: size, gridTemplateColumns: "repeat(8, 1fr)", gridTemplateRows: "repeat(8, 1fr)" }}>
        {rows.flatMap((row, r) =>
          row.map((c, f) => {
            const sq = `${"abcdefgh"[f]}${8 - r}`;
            const dark = (r + f) % 2 === 1;
            const hl = selected === sq ? "#f6f669" : last?.includes(sq) ? (dark ? "#bbcb2b" : "#f6f6a0") : dark ? DARK : LIGHT;
            const coord = dark ? LIGHT : DARK;
            return (
              <button
                key={sq}
                type="button"
                aria-label={sq}
                onClick={() => onSquare?.(sq)}
                className="relative flex items-center justify-center p-0"
                style={{ backgroundColor: hl, width: cell, height: cell }}
              >
                {f === 0 && <span className="absolute left-0.5 top-0 text-[10px] font-bold" style={{ color: coord }}>{8 - r}</span>}
                {r === 7 && <span className="absolute bottom-0 right-0.5 text-[10px] font-bold" style={{ color: coord }}>{"abcdefgh"[f]}</span>}
                {c !== "." && <img src={IMG[c]} alt="" draggable={false} className="h-[92%] w-[92%] select-none" />}
                {targets.includes(sq) && (
                  <span className="absolute rounded-full" style={{ width: cell * 0.3, height: cell * 0.3, backgroundColor: "rgba(0,0,0,0.22)" }} />
                )}
              </button>
            );
          }),
        )}
      </div>
    </div>
  );
}
