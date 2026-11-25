export type TownPoint = { x: number; y: number };

// Coordinates remain in the original map's units; the southern district adds
// real navigable area without changing character size or existing door positions.
export const TOWN_RATIO = 1600 / 1008;
export const TOWN_HEIGHT_PERCENT = 1962 / 1008 * 100;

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
  if (x < 3 || x > 97 || y < 6 || y > TOWN_HEIGHT_PERCENT - 6) return false;
  // The opening through the trees leads from the old path into the south.
  if (y > 94 && y < 111 && (x < 10 || x > 42)) return false;
  // Trophy hall (the doorway remains reachable from the path below).
  if (x > 51 && x < 90 && y > 98 && y < 145) return false;
  for (const [x1, x2, y1, y2] of TOWN_BLOCKS) {
    if (x > x1 && x < x2 && y > y1 && y < y2) return false;
  }

  // El cauce ocupa esta franja vertical. Solo el puente (y 49–59) es transitable.
  if (y < 94 && x > 63.5 && x < 78.5 && !(y > 49 && y < 59)) return false;
  return true;
}