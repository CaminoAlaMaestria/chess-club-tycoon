import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { GameLayout } from "@/components/game/Layout";
import { Interior } from "@/components/game/Interior";
import { PlayerCard } from "@/components/game/PlayerCard";
import { useGame, useUserTeam } from "@/game/store";
import { MIN_SQUAD, playerValue, squadLimit } from "@/game/engine";

export const Route = createFileRoute("/mercado")({
  head: () => ({
    meta: [
      { title: "Mercado de fichajes — Interclubs Manager 26" },
      {
        name: "description",
        content:
          "Ficha agentes libres y vende jugadores: precios según Elo, edad y potencial, con control de presupuesto y nóminas.",
      },
      { property: "og:title", content: "Mercado de fichajes — Interclubs Manager 26" },
      { property: "og:description", content: "Ficha talento ajedrecístico y equilibra el presupuesto de tu club." },
    ],
  }),
  component: () => (
    <GameLayout>
      <Interior id="taberna" active="/mercado" />
      <Market />
    </GameLayout>
  ),
});

const eur = (n: number) => `${n.toLocaleString("es-ES")} €`;

function Market() {
  const { state, signPlayer, sellPlayer } = useGame();
  const team = useUserTeam();
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  const [years, setYears] = useState<Record<string, number>>({});
  if (!state || !team) return null;

  const wages = Math.round(team.players.reduce((a, p) => a + p.salary, 0) / 14);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-4xl leading-none">Mercado de fichajes</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Plantilla {team.players.length}/{squadLimit(state)} (mínimo {MIN_SQUAD}) · nómina por jornada {eur(wages)}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-background/40 px-4 py-2 text-right">
          <div className={`font-display text-2xl ${team.budget < 0 ? "text-destructive" : "text-primary"}`}>
            {eur(team.budget)}
          </div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Presupuesto</div>
        </div>
      </div>

      {msg ? (
        <p
          className={`mt-4 rounded-md border px-3 py-2 text-sm ${
            msg.ok ? "border-accent text-accent" : "border-destructive text-destructive"
          }`}
        >
          {msg.message}
        </p>
      ) : null}

      <h2 className="mt-8 text-2xl">Agentes libres</h2>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        {state.market.map((p) => {
          const price = playerValue(p);
          const affordable = team.budget >= price && team.players.length < squadLimit(state);
          return (
            <PlayerCard
              key={p.id}
              player={p}
              footer={
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-display text-xl text-primary">{eur(price)}</div>
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                      Ficha anual {eur(p.salary)}
                    </div>
                  </div>
                  <label className="text-xs">
                    Años
                    <select
                      value={years[p.id] ?? 2}
                      onChange={(e) => setYears((y) => ({ ...y, [p.id]: Number(e.target.value) }))}
                      className="ml-2 rounded-md border border-border bg-background/60 px-2 py-1 text-sm"
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    onClick={() => setMsg(signPlayer(p.id, years[p.id] ?? 2))}
                    disabled={!affordable}
                    className="rounded-md bg-primary px-4 py-2 font-display text-lg tracking-wide text-primary-foreground disabled:opacity-40"
                  >
                    FICHAR
                  </button>
                </div>
              }
            />
          );
        })}
      </div>

      <h2 className="mt-10 text-2xl">Vender jugadores</h2>
      <div className="panel mt-3 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-[10px] uppercase tracking-widest text-muted-foreground">
            <tr className="border-b border-border">
              <th className="px-4 py-3">Jugador</th>
              <th className="px-4 py-3">Edad</th>
              <th className="px-4 py-3">Elo</th>
              <th className="px-4 py-3">Ficha</th>
              <th className="px-4 py-3">Años</th>
              <th className="px-4 py-3">Oferta</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {[...team.players]
              .sort((a, b) => b.elo - a.elo)
              .map((p) => (
                <tr key={p.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3">{p.name}</td>
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">{p.age}</td>
                  <td className="px-4 py-3 tabular-nums text-primary">{p.elo}</td>
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">{eur(p.salary)}</td>
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">{p.contractYears}</td>
                  <td className="px-4 py-3 tabular-nums">{eur(Math.round(playerValue(p) * 0.7))}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => setMsg(sellPlayer(p.id))}
                      disabled={team.players.length <= MIN_SQUAD}
                      className="rounded-md border border-border px-3 py-1.5 text-sm hover:bg-secondary disabled:opacity-40"
                    >
                      Vender
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
