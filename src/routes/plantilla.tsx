import { ClubLifePanel } from "@/components/game/ClubLifePanel";
import { createFileRoute, Link } from "@tanstack/react-router";
import { GameLayout } from "@/components/game/Layout";
import { Interior } from "@/components/game/Interior";
import { PlayerCard } from "@/components/game/PlayerCard";
import { useUserTeam } from "@/game/store";

export const Route = createFileRoute("/plantilla")({
  head: () => ({
    meta: [
      { title: "Plantilla del club — Interclubs Manager 26" },
      {
        name: "description",
        content: "Consulta los rasgos ajedrecísticos de tus jugadores: aperturas, finales, cálculo y control de piezas.",
      },
      { property: "og:title", content: "Plantilla del club — Interclubs Manager 26" },
      { property: "og:description", content: "Rasgos, Elo, forma y fatiga de todos tus ajedrecistas." },
    ],
  }),
  component: () => (
    <GameLayout>
      <Interior id="taberna" active="/plantilla" />
      <Squad />
    </GameLayout>
  ),
});

function Squad() {
  const team = useUserTeam();
  if (!team) return null;
  const players = [...team.players].sort((a, b) => b.elo - a.elo);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-4xl leading-none">Plantilla</h1>
        <div className="flex flex-wrap gap-2">
          <Link to="/cantera" className="wood-sign px-3 py-1.5 font-display text-base tracking-wide brass-text">
            CANTERA
          </Link>
          <Link to="/homenajes" className="wood-sign px-3 py-1.5 font-display text-base tracking-wide brass-text">
            HOMENAJES
          </Link>
        </div>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{team.name} · {players.length} ajedrecistas</p>
      <ClubLifePanel />
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {players.map((p) => (
          <PlayerCard key={p.id} player={p} />
        ))}
      </div>
    </div>
  );
}
