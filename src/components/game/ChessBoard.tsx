import { pieceImage } from "@/game/pieceImages";
import type { PieceTheme } from "@/game/pieceThemes";
const PIECE_NAMES: Record<string, string> = {
  p: "peón",
  n: "caballo",
  b: "alfil",
  r: "torre",
  q: "dama",
  k: "rey",
};
// Conjuntos locales con atribución en el selector y licencias en assets/pieces/sets.
// Tablero reglamentario: a1 oscura, h1 clara, coordenadas 1-8 y A-H.
export type Board = (string | null)[][]; // [fila 0 = fila 8][columna 0 = a]

const START = ["rnbqkbnr", "pppppppp", "8", "8", "8", "8", "PPPPPPPP", "RNBQKBNR"];
export function initialBoard(): Board {
  return START.map((r) => (r === "8" ? Array(8).fill(null) : r.split("")));
}

// Partidas reales (UCI) que se reproducen jugada a jugada.
export const GAMES: string[][] = [
  // Italiana
  "e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3 d7d6 b1d2 a7a6 e1g1 e8g8 a2a4 c8e6 c4e6 f7e6 b2b4 c5a7 d1b3 d8d7 c1b2 f6g4 h2h3 g4f2".split(
    " ",
  ),
  // Española
  "e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7 f1e1 b7b5 a4b3 d7d6 c2c3 e8g8 h2h3 c6a5 b3c2 c7c5 d2d4 d8c7 b1d2 c8d7 d2f1 f8e8".split(
    " ",
  ),
  // Siciliana
  "e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6 c1g5 e7e6 f2f4 f8e7 d1f3 d8c7 e1c1 b8d7 g2g4 b7b5 g5f6 d7f6 g4g5 f6d7 f4f5 e7g5".split(
    " ",
  ),
  // Gambito de dama
  "d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 e2e3 e8g8 g1f3 b8d7 a1c1 c7c6 f1d3 d5c4 d3c4 f6d5 g5e7 d8e7 e1g1 d5c3 c1c3 e6e5 d4e5 d7e5".split(
    " ",
  ),
];

const ES: Record<string, string> = { K: "R", Q: "D", R: "T", B: "A", N: "C", P: "" };

/** Aplica una jugada UCI y devuelve tablero nuevo y notación en español. */
export function applyMove(b: Board, uci: string): { board: Board; san: string } {
  const fc = uci.charCodeAt(0) - 97,
    fr = 8 - Number(uci[1]);
  const tc = uci.charCodeAt(2) - 97,
    tr = 8 - Number(uci[3]);
  const nb = b.map((r) => [...r]);
  const piece = nb[fr]![fc]!;
  let capture = !!nb[tr]![tc];
  if (piece.toUpperCase() === "P" && fc !== tc && !nb[tr]![tc]) {
    nb[fr]![tc] = null; // captura al paso
    capture = true;
  }
  const promo = uci[4];
  nb[tr]![tc] = promo ? (piece === "P" ? promo.toUpperCase() : promo.toLowerCase()) : piece;
  nb[fr]![fc] = null;
  const up = piece.toUpperCase();
  if (up === "K" && Math.abs(tc - fc) === 2) {
    const rookFrom = tc > fc ? 7 : 0,
      rookTo = tc > fc ? 5 : 3;
    nb[tr]![rookTo] = nb[tr]![rookFrom]!;
    nb[tr]![rookFrom] = null;
    return { board: nb, san: tc > fc ? "O-O" : "O-O-O" };
  }
  const dest = uci.slice(2, 4);
  const san =
    up === "P"
      ? (capture ? `${uci[0]}x${dest}` : dest) + (promo ? `=${ES[promo.toUpperCase()]}` : "")
      : `${ES[up]}${capture ? "x" : ""}${dest}`;
  return { board: nb, san };
}

export function ChessBoard({
  board,
  last,
  size = 220,
  theme = "chessnut",
  flipped = false,
}: {
  board: Board;
  last?: string | undefined;
  size?: number;
  theme?: PieceTheme;
  flipped?: boolean;
}) {
  const rows = flipped ? board.map((r) => [...r].reverse()).reverse() : board;
  const hl = last ? [last.slice(0, 2), last.slice(2, 4)] : [];
  return (
    <div
      data-piece-theme={theme}
      className="inline-block rounded-sm p-[3px] shadow-lg"
      style={{ width: size + 22, backgroundColor: "#5a3418" }}
    >
      <div className="flex">
        <div className="flex w-[14px] flex-col" style={{ height: size }}>
          {(flipped ? [1, 2, 3, 4, 5, 6, 7, 8] : [8, 7, 6, 5, 4, 3, 2, 1]).map((n) => (
            <span
              key={n}
              className="flex flex-1 items-center justify-center text-[9px] font-semibold text-[oklch(0.97_0_0)]"
            >
              {n}
            </span>
          ))}
        </div>
        <div
          className="grid"
          style={{
            width: size,
            height: size,
            gridTemplateColumns: "repeat(8, minmax(0, 1fr))",
            gridTemplateRows: "repeat(8, minmax(0, 1fr))",
          }}
        >
          {rows.flatMap((row, vr) =>
            row.map((c, vf) => {
              const r = flipped ? 7 - vr : vr;
              const f = flipped ? 7 - vf : vf;
              const sq = `${String.fromCharCode(97 + f)}${8 - r}`;
              const dark = (r + f) % 2 === 1; // a1 (r7,f0) => oscura
              const lit = hl.includes(sq);
              const white = c !== null && c === c.toUpperCase();
              return (
                <div
                  key={sq}
                  className="relative flex items-center justify-center overflow-hidden leading-none"
                  style={{
                    backgroundColor: lit
                      ? dark
                        ? "#c9a13f"
                        : "#f2dc7a"
                      : dark
                        ? "#b58863"
                        : "#f0d9b5",
                    fontSize: (size / 8) * 0.82,
                    width: size / 8,
                    height: size / 8,
                  }}
                >
                  {c && (
                    <img
                      src={pieceImage(c, theme)}
                      alt={`${PIECE_NAMES[c.toLowerCase()]} ${white ? "blanco" : "negro"}`}
                      draggable={false}
                      className="h-full w-full select-none p-[1px]"
                    />
                  )}
                </div>
              );
            }),
          )}
        </div>
      </div>
      <div className="ml-[14px] grid grid-cols-8" style={{ width: size }}>
        {(flipped ? "HGFEDCBA" : "ABCDEFGH").split("").map((l) => (
          <span key={l} className="text-center text-[9px] font-semibold text-[oklch(0.97_0_0)]">
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}
