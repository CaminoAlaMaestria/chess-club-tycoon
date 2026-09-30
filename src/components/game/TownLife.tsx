import { useEffect, useState } from "react";
import v1 from "@/assets/town/vill-1.png";
import v2 from "@/assets/town/vill-2.png";
import dog from "@/assets/town/dog.png";

type Walker = { img: string; name: string; y: number; h: number; dur: number; delay: number; back?: boolean; lines: string[] };

const WALKERS: Walker[] = [
  { img: v1, name: "Tío Paco", y: 80, h: 17, dur: 46, delay: -8, lines: ["¡Menudo final de torre hicisteis el domingo!", "Dicen en el periódico que el rival viene fuerte.", "Yo a tu edad jugaba la siciliana con los ojos cerrados."] },
  { img: v2, name: "Lucía", y: 88, h: 21, dur: 34, delay: -20, back: true, lines: ["Voy al club a repasar aperturas, ¿te vienes?", "¿Habéis fichado a alguien nuevo? ¡Cuéntame!", "Este tablero me lo vendió Cosme, es una joya."] },
  { img: dog, name: "Peón, el perro", y: 92, h: 8, dur: 22, delay: -5, lines: ["¡Guau!", "*mueve la cola y te sigue un rato*", "*olfatea tu bolsillo buscando galletas*"] },
];

function phaseOf(h: number) {
  if (h >= 7 && h < 18) return "dia";
  if (h >= 18 && h < 21) return "tarde";
  return "noche";
}

const TINT: Record<string, string> = {
  dia: "transparent",
  tarde: "linear-gradient(oklch(0.55 0.15 40 / 0.18), oklch(0.4 0.12 30 / 0.22))",
  noche: "linear-gradient(oklch(0.2 0.06 265 / 0.55), oklch(0.12 0.05 265 / 0.6))",
};

const LAMPS = [{ x: 20, y: 62 }, { x: 45, y: 60 }, { x: 64, y: 62 }, { x: 84, y: 63 }];

export function TownLife() {
  const [phase, setPhase] = useState("dia");
  const [talk, setTalk] = useState<{ i: number; line: string } | null>(null);

  useEffect(() => {
    const upd = () => setPhase(phaseOf(new Date().getHours()));
    upd();
    const t = setInterval(upd, 60000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!talk) return;
    const t = setTimeout(() => setTalk(null), 3500);
    return () => clearTimeout(t);
  }, [talk]);

  return (
    <>
      <div className="pointer-events-none absolute inset-0 z-[5] transition-[background] duration-1000" style={{ background: TINT[phase] }} />
      {phase !== "dia" &&
        LAMPS.map((l, i) => (
          <div key={i} className="lamp-glow z-[6]" style={{ left: `${l.x}%`, top: `${l.y}%`, width: "14vw", height: "14vw", transform: "translate(-50%,-50%)", animationDelay: `${i * 0.7}s` }} />
        ))}
      {Array.from({ length: 10 }).map((_, i) => (
        <span
          key={i}
          className="leaf z-[7]"
          style={{
            left: `${(i * 37) % 100}%`,
            background: `oklch(${0.55 + (i % 3) * 0.08} 0.14 ${40 + (i % 4) * 12})`,
            animationDuration: `${9 + (i % 5) * 2}s`,
            animationDelay: `${-i * 1.7}s`,
          }}
        />
      ))}
      {WALKERS.map((w, i) => (
        <button
          key={w.name}
          onClick={() => setTalk({ i, line: w.lines[Math.floor(Math.random() * w.lines.length)] ?? "" })}
          className="villager z-[9] -translate-x-1/2 -translate-y-full p-3 hover:[animation-play-state:paused] focus:[animation-play-state:paused]"
          style={{
            top: `${w.y}%`,
            animationName: w.back ? "vill-walk-back" : "vill-walk",
            animationDuration: `${w.dur}s`,
            animationDelay: `${w.delay}s`,
            animationPlayState: talk?.i === i ? "paused" : undefined,
          }}
          aria-label={`Hablar con ${w.name}`}
        >
          {talk?.i === i && (
            <span className="absolute bottom-full left-1/2 mb-1 w-48 -translate-x-1/2 text-center text-xs font-semibold text-[oklch(0.99_0_0)] drop-shadow-[0_2px_6px_oklch(0_0_0_/_0.95)]">
              <span className="block font-display text-sm">{w.name}</span>
              {talk.line}
            </span>
          )}
          <img
            src={w.img}
            alt={w.name}
            loading="lazy"
            className="w-auto drop-shadow-[0_6px_8px_oklch(0_0_0_/_0.45)]"
            style={{ height: `${w.h}vh`, transform: w.back ? "scaleX(-1)" : undefined }}
          />
        </button>
      ))}
    </>
  );
}
