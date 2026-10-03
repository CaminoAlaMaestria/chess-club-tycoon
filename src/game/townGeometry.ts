export type TownPoint = { x: number; y: number };

export const TOWN_RATIO = 1600 / 1008;

// Zonas ocupadas por los edificios (x1, x2, y1, y2 en % del mapa).
export const TOWN_BLOCKS: [number, number, number, number][] = [
  [7, 26, 3, 35],
  [31, 52, 6, 30],
  [55, 69, 6, 31],
  [5, 27, 46, 73],
  [37, 58, 65, 84],
  [79, 99, 33, 60],
  // Mesa de ajedrez de la plaza.
  [39.5, 47, 42, 52],
];

export function isTownWalkable(x: number, y: number) {
  if (x < 3 || x > 97 || y < 6 || y > 94) return false;
  for (const [x1, x2, y1, y2] of TOWN_BLOCKS) {
    if (x > x1 && x < x2 && y > y1 && y < y2) return false;
  }

  // El cauce ocupa esta franja vertical. Solo el puente (y 49–59) es transitable.
  if (x > 63.5 && x < 78.5 && !(y > 49 && y < 59)) return false;
  return true;
}