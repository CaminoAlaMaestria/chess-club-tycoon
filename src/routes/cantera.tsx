import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { GameLayout } from "@/components/game/Layout";
import { Interior } from "@/components/game/Interior";
import { PlayerCard } from "@/components/game/PlayerCard";
import { useGame, useUserTeam } from "@/game/store";
import { SCOUT_COST, squadLimit, youthLimit } from "@/game/engine";

export const Route = createFileRoute("/cantera")({
  head: () => ({
    meta: [
      { title: "Cantera y promociones — Interclubs Manager 26" },
      {
        name: "description",
        content:
          "Gestiona la academia de tu club: jóvenes de 12 a 19 años, captación de talento y promoción al primer equipo.",
      },
      { property: "og:title", content: "Cantera — Interclubs Manager 26" },
      { property: "og:description", content: "Forma jóvenes ajedrecistas y súbelos a la plantilla principal." },
    ],
  }),
  component: () => (
    <GameLayout>
      <Interior id="escuela" active="/cantera" />
      <Academy />
    </GameLayout>
  ),
});

function Academy() {
  const { state, promoteYouth, scoutYouth } = useGame();
  const team = useUserTeam();
  const [msg, setMsg] = useState<string | null>(null);
  if (!state || !team) return null;

  const youth = [...team.youth].sort((a, b) => b.potential - a.potential);

  return (
    <div className="space-y-8">
      <header className="panel flex flex-wrap items-end justify-between gap-4 p-5">
        <div>
          <h1 className="text-3xl leading-none">Cantera</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {youth.length}/{youthLimit(state)} canteranos · promocionan a partir de 16 años · plantilla {team.players.length}/
            {squadLimit(state)}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="font-display text-2xl brass-text">{team.budget.toLocaleString("es-ES")} €</div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Presupuesto</div>
          </div>
          <button
            onClick={() => setMsg(scoutYouth().message)}
            className="rounded-md border border-primary/60 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/20"
          >
            Captar joven ({SCOUT_COST.toLocaleString("es-ES")} €)
          </button>
        </div>
      </header>

      {msg && <p className="text-sm text-primary">{msg}</p>}

      {youth.length === 0 ? (
        <p className="text-sm text-muted-foreground">No queda nadie en la academia. Capta nuevos talentos.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {youth.map((p) => (
            <div key={p.id} className="space-y-2">
              <PlayerCard player={p} />
              <div className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-xs">
                <span className="text-muted-foreground">
                  {p.age} años · techo {p.potential} · {p.played} partidas cantera
                </span>
                <button
                  onClick={() => setMsg(promoteYouth(p.id).message)}
                  disabled={p.age < 16 || team.players.length >= squadLimit(state)}
                  className="rounded-md border border-primary/60 px-3 py-1 font-semibold text-primary hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Promocionar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
