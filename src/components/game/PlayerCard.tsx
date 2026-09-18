import { PIECE_KEYS, PIECE_LABEL, SKILL_KEYS, SKILL_LABEL, type Player } from "@/game/types";
import { portraitFor } from "@/game/portraits";


function Bar({ label, value }: { label: string; value: number }) {
  const tone = value >= 80 ? "var(--success)" : value >= 60 ? "var(--primary)" : value >= 45 ? "var(--warning)" : "var(--destructive)";
  return (
    <div className="flex items-center gap-2">
      <span className="w-40 shrink-0 truncate text-xs text-muted-foreground">{label}</span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full" style={{ width: `${value}%`, background: tone }} />
      </div>
      <span className="w-7 text-right text-xs tabular-nums">{value}</span>
    </div>
  );
}

export function PlayerCard({ player, footer }: { player: Player; footer?: React.ReactNode }) {
  return (
    <article className="panel p-4">
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <img
            src={portraitFor(player)}
            alt={`Retrato de ${player.name}`}
            loading="lazy"
            width={256}
            height={256}
            className="h-16 w-16 shrink-0 rounded-lg border-2 border-border object-cover"
          />
          <div>
            <h3 className="text-xl leading-none">{player.name}</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {player.country} · {player.age} años · {player.combo}
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="font-display text-2xl leading-none text-primary">{player.elo}</div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Elo</div>
          <div className="mt-1 font-display text-lg leading-none">{(player.pm ?? player.potential).toFixed(2)}</div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">PM</div>
        </div>
      </header>


      <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-muted-foreground">
        <span className="rounded bg-secondary px-2 py-0.5">Forma {Math.round(player.form)}</span>
        <span className="rounded bg-secondary px-2 py-0.5">Fatiga {Math.round(player.fatigue)}</span>
        <span className="rounded bg-secondary px-2 py-0.5">Moral {Math.round(player.morale)}</span>
        <span className="rounded bg-secondary px-2 py-0.5">
          {player.points}/{player.played} pts
        </span>
        <span className="rounded bg-secondary px-2 py-0.5">
          Contrato {player.contractYears} {player.contractYears === 1 ? "año" : "años"}
        </span>
      </div>

      <div className="mt-4 grid gap-1.5">
        {SKILL_KEYS.map((k) => (
          <Bar key={k} label={SKILL_LABEL[k]} value={player.skills[k]} />
        ))}
      </div>
      <div className="mt-3 border-t border-border pt-3">
        <p className="mb-1.5 text-[10px] uppercase tracking-widest text-muted-foreground">Control de piezas</p>
        <div className="grid gap-1.5 sm:grid-cols-2">
          {PIECE_KEYS.map((k) => (
            <Bar key={k} label={PIECE_LABEL[k]} value={player.pieces[k]} />
          ))}
        </div>
      </div>
      {footer ? <div className="mt-4 border-t border-border pt-3">{footer}</div> : null}
    </article>
  );
}
