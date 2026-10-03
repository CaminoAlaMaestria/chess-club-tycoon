import { bestPiece, bestSkill } from "@/game/engine";
import { PIECE_LABEL, SKILL_LABEL, type Player } from "@/game/types";

function Bar({ label, value, tone }: { label: string; value: number; tone: "good" | "bad" }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  const color =
    tone === "good"
      ? v >= 60 ? "oklch(0.75 0.15 140)" : v >= 40 ? "oklch(0.8 0.14 85)" : "oklch(0.65 0.2 30)"
      : v >= 70 ? "oklch(0.62 0.21 28)" : v >= 40 ? "oklch(0.78 0.15 70)" : "oklch(0.75 0.15 140)";
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-12 shrink-0">{label}</span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-foreground/15">
        <div className="h-full rounded-full transition-all" style={{ width: `${v}%`, background: color }} />
      </div>
      <span className="w-7 text-right tabular-nums">{v}</span>
    </div>
  );
}

/** Moral, fatiga, especialidad, pieza y sección más fuerte del jugador. */
export function PlayerTraits({ player }: { player: Player }) {
  const sk = bestSkill(player);
  const pc = bestPiece(player);
  return (
    <div className="mt-2 space-y-1">
      <Bar label="Moral" value={player.morale} tone="good" />
      <Bar label="Fatiga" value={player.fatigue} tone="bad" />
      <div className="flex flex-wrap gap-x-3 gap-y-0.5 pt-1 text-xs">
        <span>⭐ Especialidad: <b>{player.combo}</b></span>
        <span>♞ Pieza: <b>{PIECE_LABEL[pc]} {player.pieces[pc]}</b></span>
        <span>📖 Sección: <b>{SKILL_LABEL[sk]} {player.skills[sk]}</b></span>
      </div>
    </div>
  );
}
