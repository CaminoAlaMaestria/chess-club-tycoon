import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { GameLayout } from "@/components/game/Layout";
import { Interior } from "@/components/game/Interior";
import { useGame, useUserTeam } from "@/game/store";
import { MINIGAMES, MINIGAME_STEPS, REWARD_TRAITS, type MiniGame } from "@/game/minigames";

export const Route = createFileRoute("/minijuegos")({
  head: () => ({
    meta: [
      { title: "Minijuegos del club — Interclubs Manager 26" },
      {
        name: "description",
        content:
          "Escaparate de los minijuegos del club: Alfil, Dama, medio juego, táctica y la mesa de la plaza. Cada reto superado sube el rasgo que entrenas.",
      },
      { property: "og:title", name: "Minijuegos del club — Interclubs Manager 26" },
      { property: "og:description", content: "Juega los retos, consigue el código y mejora a tus jugadores." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <GameLayout>
      <Interior id="pabellon" active="/minijuegos" />
      <MiniGames />
    </GameLayout>
  ),
});

function MiniGames() {
  const { state } = useGame();
  const team = useUserTeam();
  const [copied, setCopied] = useState<string | null>(null);
  if (!state || !team) return null;
  const redeemed = state.redeemed ?? [];

  const copy = async (mg: MiniGame) => {
    try {
      await navigator.clipboard.writeText(mg.code);
      setCopied(mg.id);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-4xl leading-none">Minijuegos del club</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Seis arcades de pieza más Cromos de Ajedrez: cada minijuego entrena un rasgo concreto (peón, caballo, alfil, torre, dama, táctica, medio juego…) y cada nivel superado da un código con la mejora para tu club.
          </p>
        </div>
        <Link to="/recompensas" className="wood-sign px-4 py-2 font-display text-lg tracking-wide brass-text">
          CANJEAR CÓDIGO
        </Link>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {MINIGAME_STEPS.map((s) => (
          <div key={s.title} className="parchment-card p-4">
            <h2 className="font-display text-lg leading-none">{s.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
          </div>
        ))}
      </div>

      {(["Arcades de pieza", "Extras del club", "Dentro del juego"] as const).map((group) => {
        const list = MINIGAMES.filter((m) => m.group === group);
        if (list.length === 0) return null;
        return (
          <section key={group} className="mt-8">
            <h2 className="border-b border-border pb-1 font-display text-2xl leading-none brass-text">{group}</h2>
            {group === "Arcades de pieza" && (
              <p className="mt-1 text-sm text-muted-foreground">
                Un arcade por pieza. Cada nivel superado da un código con la mejora de esa pieza.
              </p>
            )}
            <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {list.map((mg) => {
                const used = redeemed.includes(mg.id.toUpperCase()) || redeemed.some((r) => r.includes(mg.id.toUpperCase()));
                return (
                  <article key={mg.id} className="parchment-card flex flex-col p-4">
                    <div className="flex items-start gap-3">
                      {mg.icon ? (
                        <img
                          src={mg.icon}
                          alt={`Icono de ${mg.name}`}
                          loading="lazy"
                          className="h-14 w-14 flex-none rounded-xl border border-border object-cover"
                        />
                      ) : (
                        <span className="font-display text-4xl leading-none text-primary">{mg.emoji}</span>
                      )}
                      <div className="min-w-0">
                        <h3 className="font-display text-xl leading-none">{mg.name}</h3>
                        <p className="mt-1 text-[11px] uppercase tracking-widest text-muted-foreground">
                          {mg.piece} · {mg.kind === "interno" ? "dentro del juego" : "Google Play"}
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 flex-1 text-sm">{mg.pitch}</p>

                    <div className="mt-2 flex flex-wrap gap-1">
                      {mg.traits.map((t) => (
                        <span key={t} className="rounded-full border border-border bg-background/60 px-2 py-0.5 text-[11px]">
                          {t}
                        </span>
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">🎁 {mg.prize}</p>

                    {mg.shots && mg.shots.length > 0 && (
                      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                        {mg.shots.map((src) => (
                          <img
                            key={src}
                            src={src}
                            alt={`Captura de ${mg.name}`}
                            loading="lazy"
                            className="h-24 flex-none rounded-md border border-border object-cover"
                          />
                        ))}
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {mg.kind === "interno" ? (
                        <Link to="/pueblo" className="gold-button rounded-md px-3 py-1.5 text-sm font-semibold">
                          Jugar en el pueblo
                        </Link>
                      ) : (
                        <a
                          href={mg.url}
                          target="_blank"
                          rel="noreferrer"
                          className="gold-button rounded-md px-3 py-1.5 text-sm font-semibold"
                        >
                          Instalar desde Google Play ↗
                        </a>
                      )}
                      {mg.web && (
                        <a
                          href={mg.web}
                          target="_blank"
                          rel="noreferrer"
                          className="wood-sign px-3 py-1.5 text-xs font-semibold"
                          title="Jugar en el navegador, sin instalar"
                        >
                          JUGAR EN EL NAVEGADOR ↗
                        </a>
                      )}
                      {mg.code && (
                        <button
                          onClick={() => copy(mg)}
                          className="wood-sign px-3 py-1.5 text-xs font-semibold"
                          title="Copia un código de prueba para ver cómo funciona el canje"
                        >
                          {copied === mg.id ? "¡COPIADO!" : "CÓDIGO DE PRUEBA"}
                        </button>
                      )}
                    </div>
                    {used && <p className="mt-2 text-[11px] text-muted-foreground">Ya has canjeado un código de aquí.</p>}
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}

      <section className="mt-8 grid gap-4 lg:grid-cols-2">
        <div className="panel p-4">
          <h2 className="font-display text-2xl leading-none">Qué puede subir</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Las recompensas mejoran una pieza o un rasgo. Cuanto más joven el jugador, más asimila: cantera 100 %, jóvenes 75 %,
            adultos 50 %, veteranos 25 %.
          </p>
          <div className="mt-3 flex flex-wrap gap-1">
            {REWARD_TRAITS.map((t) => (
              <span key={t} className="rounded-full border border-border bg-background/60 px-2 py-0.5 text-xs">
                {t}
              </span>
            ))}
          </div>
        </div>

        <div className="panel p-4">
          <h2 className="font-display text-2xl leading-none">Tus códigos</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {redeemed.length === 0
              ? "Todavía no has canjeado ningún código."
              : `Llevas ${redeemed.length} código${redeemed.length === 1 ? "" : "s"} canjeado${redeemed.length === 1 ? "" : "s"}.`}
          </p>
          <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
            {redeemed.slice(-8).reverse().map((r) => (
              <li key={r} className="truncate rounded border border-border bg-background/40 px-2 py-1">
                {r}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">
            Un mismo código solo se puede canjear una vez. Los minijuegos internos, como la mesa de la plaza, dan premio directo
            sin código.
          </p>
        </div>
      </section>
    </div>
  );
}
