export const PIECE_THEMES = [
  { id: "chessnut", label: "Chessnut", author: "Alexis Luengas", license: "Apache-2.0" },
  { id: "cburnett", label: "Cburnett", author: "Colin M. L. Burnett", license: "GPL-2.0-or-later" },
  {
    id: "merida",
    label: "Mérida",
    author: "Armando Hernandez Marroquin",
    license: "GPL-2.0-or-later",
  },
  { id: "staunton", label: "Staunton 3D", author: "James Clarke", license: "MIT" },
  { id: "fantasy", label: "Fantasía", author: "Maurizio Monge", license: "MIT" },
  {
    id: "angular",
    label: "Angular · alternativa a Alpha",
    author: "Original para Interclubs Manager 26",
    license: "MIT",
  },
  {
    id: "costa",
    label: "Costa · alternativa a California",
    author: "Original para Interclubs Manager 26",
    license: "MIT",
  },
] as const;
export type PieceTheme = (typeof PIECE_THEMES)[number]["id"];
export const PIECE_THEME_KEY = "interclubs-manager-26-piece-theme";
export function parsePieceTheme(value: unknown): PieceTheme {
  return PIECE_THEMES.some((t) => t.id === value) ? (value as PieceTheme) : "chessnut";
}
export function pieceThemeInfo(theme: PieceTheme) {
  return PIECE_THEMES.find((t) => t.id === theme) ?? PIECE_THEMES[0];
}
export function readPieceTheme(): PieceTheme {
  try {
    return parsePieceTheme(localStorage.getItem(PIECE_THEME_KEY));
  } catch {
    return "chessnut";
  }
}
export function savePieceTheme(theme: PieceTheme): boolean {
  try {
    localStorage.setItem(PIECE_THEME_KEY, parsePieceTheme(theme));
    return true;
  } catch {
    return false;
  }
}
