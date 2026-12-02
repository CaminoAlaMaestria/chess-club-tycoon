import { parsePieceTheme, type PieceTheme } from "./pieceThemes";
const chessnut = import.meta.glob<string>("/src/assets/pieces/chessnut/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
});
// Original SVG source is retained verbatim in JSON; PNG renders are losslessly base64 encoded.
// Embedding avoids external requests and keeps the browser upload below 100 files for the whole v4 package.
const sets = import.meta.glob<Record<string, string>>("/src/assets/pieces/sets/*.json", {
  eager: true,
  import: "default",
});
const urls: Record<string, Record<string, string>> = {};
for (const [path, pieces] of Object.entries(sets)) {
  const name = path.split("/").pop()!.replace(".json", "");
  if (name === "SOURCES") continue;
  urls[name] = Object.fromEntries(
    Object.entries(pieces).map(([key, value]) => [
      key,
      value.startsWith("<svg")
        ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(value)}`
        : value,
    ]),
  );
}
export function pieceImage(piece: string, requested: PieceTheme): string {
  if (!/^[kqrbnp]$/i.test(piece)) return "";
  const name = `${piece === piece.toUpperCase() ? "w" : "b"}${piece.toUpperCase()}`;
  const fallback = chessnut[`/src/assets/pieces/chessnut/${name}.svg`] ?? "";
  const theme = parsePieceTheme(requested);
  return urls[theme]?.[name] ?? fallback;
}
