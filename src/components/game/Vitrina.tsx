import type { Trophy } from "@/game/types";

import vitrinaMueble from "@/assets/town/vitrina.jpg";
import sprGold from "@/assets/town/trophy-gold.png";
import sprSilver from "@/assets/town/trophy-silver.png";
import sprBronze from "@/assets/town/trophy-bronze.png";
import sprMedal from "@/assets/town/trophy-medal.png";

/** Un hueco de la vitrina del dibujo. Porcentajes sobre la imagen (1058 x 740). */
type Slot = { x: number; base: number; h: number };

/**
 * Huecos medidos sobre el dibujo (1058 x 740). `base` es la altura de la balda
 * donde se apoya el trofeo y `h` su altura, ambos en % de la imagen.
 * Se llenan de arriba abajo y de izquierda a derecha.
 */
const SLOTS: Slot[] = [
  // balda de arriba (bajo las lámparas)
  { x: 20.3, base: 55.4, h: 15 },
  { x: 54.6, base: 55.4, h: 15 },
  { x: 82.7, base: 55.4, h: 14.5 },
  // balda de en medio
  { x: 20.3, base: 30.4, h: 15 },
  { x: 54.6, base: 30.4, h: 15 },
  { x: 82.7, base: 30.4, h: 14.5 },
  // balda de abajo
  { x: 20.3, base: 11.5, h: 13 },
  { x: 54.6, base: 11.5, h: 13 },
  { x: 82.7, base: 11.5, h: 12.5 },
];

/** Los títulos gordos van al estante de arriba, que es el que se ve más. */
const PESO: Record<Trophy["kind"], number> = {
  liga: 0,
  ascenso: 1,
  cantera: 2,
  filial: 2,
  evento: 3,
};

function sprite(kind: Trophy["kind"]) {
  switch (kind) {
    case "ascenso":
      return sprSilver;
    case "cantera":
      return sprBronze;
    case "evento":
      return sprMedal;
    default:
      return sprGold; // liga y filial: copa grande de oro
  }
}

/** El dibujo de cada tipo de trofeo, reutilizado en fichas y listas. */
export function TrophySprite({ kind, className = "h-6 w-auto" }: { kind: Trophy["kind"]; className?: string }) {
  return <img src={sprite(kind)} alt="" aria-hidden className={`inline-block ${className}`} />;
}

/**
 * La vitrina de la sala de trofeos. Empieza vacía y los trofeos van apareciendo
 * encima de las baldas a medida que el club gana títulos.
 */
export function Vitrina({ trophies, className = "" }: { trophies: Trophy[]; className?: string }) {
  const orden = [...trophies].sort(
    (a, b) => a.season - b.season || PESO[a.kind] - PESO[b.kind] || a.id.localeCompare(b.id),
  );
  const visibles = orden.slice(-SLOTS.length);
  const fuera = orden.length - visibles.length;

  return (
    <figure className={className}>
      {/* el marco relativo envuelve SOLO el dibujo: los % de los huecos van sobre la imagen */}
      <div className="relative">
        <img src={vitrinaMueble} alt="Vitrina de la sala de trofeos" className="block w-full rounded-md" />

        {visibles.map((t, i) => {
          const s = SLOTS[i]!;
          return (
            <img
              key={t.id ?? `${t.season}-${i}`}
              src={sprite(t.kind)}
              alt={t.title}
              title={`${t.title} · ${t.detail}`}
              className="vitrina-trophy pointer-events-auto absolute -translate-x-1/2 drop-shadow-[0_6px_10px_rgba(0,0,0,0.55)]"
              style={{
                left: `${s.x}%`,
                bottom: `${s.base}%`,
                height: `${s.h}%`,
                animationDelay: `${i * 90}ms`,
              }}
            />
          );
        })}
      </div>

      <figcaption className="mt-2 text-center text-xs text-white/85 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
        {visibles.length === 0
          ? "La vitrina está vacía. Gana tu primera liga y estrena el primer hueco."
          : fuera > 0
            ? `Los ${visibles.length} títulos más recientes de ${orden.length} en la vitrina.`
            : `${visibles.length} de ${SLOTS.length} huecos ocupados.`}
      </figcaption>
    </figure>
  );
}
