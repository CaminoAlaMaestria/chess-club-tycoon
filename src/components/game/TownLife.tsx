import { useEffect, useRef, useState } from "react";
import v1 from "@/assets/town/vill-1.png";
import v1Step from "@/assets/town/vill-1-step.png";
import v2 from "@/assets/town/vill-2.png";
import v2Step from "@/assets/town/vill-2-step.png";
import v1Pass from "@/assets/town/vill-1-pass.png";
import v2Pass from "@/assets/town/vill-2-pass.png";
import dog from "@/assets/town/dog.png";
import dogStep from "@/assets/town/dog-step.png";
import { isTownWalkable, TOWN_RATIO, TOWN_HEIGHT_PERCENT, type TownPoint } from "@/game/townGeometry";

type Walker = {
  img: string;
  stepImg: string;
  passImg?: string;
  name: string;
  h: number;
  pct?: number;
  speed: number;
  route: TownPoint[];
  lines: string[];
};

const WALKERS: Walker[] = [
  { img: v1, stepImg: v1Step, passImg: v1Pass, name: "Tío Paco", h: 7, pct: 8.6, speed: 1.7, route: [{ x: 29, y: 58 }, { x: 35, y: 57 }, { x: 43, y: 55 }, { x: 53, y: 56 }, { x: 61, y: 54 }], lines: ["¡Menudo final de torre hicisteis el domingo!", "Dicen en el periódico que el rival viene fuerte.", "Yo a tu edad jugaba la siciliana con los ojos cerrados."] },
  { img: v2, stepImg: v2Step, passImg: v2Pass, name: "Lucía", h: 8, pct: 8.4, speed: 2.0, route: [{ x: 57, y: 58 }, { x: 63, y: 56 }, { x: 71, y: 54 }, { x: 78.8, y: 58 }, { x: 78.8, y: 61 }, { x: 84, y: 64 }, { x: 91, y: 69 }], lines: ["Voy al club a repasar aperturas, ¿te vienes?", "¿Habéis fichado a alguien nuevo? ¡Cuéntame!", "Este tablero me lo vendió Cosme, es una joya."] },
  { img: dog, stepImg: dogStep, name: "Peón, el perro", h: 3.5, speed: 2.6, route: [{ x: 28, y: 77 }, { x: 29, y: 73.5 }, { x: 31, y: 68 }, { x: 34, y: 61 }, { x: 43, y: 58 }, { x: 54, y: 60 }, { x: 61, y: 58 }], lines: ["¡Guau!", "*mueve la cola y te sigue un rato*", "*olfatea tu bolsillo buscando galletas*"] },
];

type WalkerState = TownPoint & { target: number; direction: 1 | -1; facingLeft: boolean; moving: boolean };

const initialWalkers = (): WalkerState[] => WALKERS.map((walker) => ({
  ...(walker.route[0] ?? { x: 30, y: 60 }),
  target: 1,
  direction: 1,
  facingLeft: false,
  moving: true,
}));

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
  const [walkers, setWalkers] = useState<WalkerState[]>(initialWalkers);
  const talkRef = useRef(talk);
  talkRef.current = talk;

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

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    const move = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      setWalkers((current) => current.map((position, index) => {
        if (talkRef.current?.i === index) return { ...position, moving: false };
        const walker = WALKERS[index];
        if (!walker) return position;
        const target = walker.route[position.target];
        if (!target) return position;
        const dx = target.x - position.x;
        const dy = target.y - position.y;
        const distance = Math.hypot(dx, dy / TOWN_RATIO);
        if (distance < 0.18) {
          let direction = position.direction;
          let nextTarget = position.target + direction;
          if (nextTarget >= walker.route.length || nextTarget < 0) {
            direction = direction === 1 ? -1 : 1;
            nextTarget = position.target + direction;
          }
          return { ...position, x: target.x, y: target.y, target: nextTarget, direction, moving: true };
        }
        const step = Math.min(walker.speed * dt, distance);
        const nx = position.x + (dx / distance) * step;
        const ny = position.y + (dy / distance) * step;
        if (!isTownWalkable(nx, ny)) return { ...position, direction: position.direction === 1 ? -1 : 1, moving: false };
        return { ...position, x: nx, y: ny, facingLeft: dx < 0, moving: true };
      }));
      frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <div className="pointer-events-none absolute inset-0 z-[5] transition-[background] duration-1000" style={{ background: TINT[phase], height: `${TOWN_HEIGHT_PERCENT}%` }} />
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
      {WALKERS.map((w, i) => {
        const position = walkers[i] ?? initialWalkers()[i];
        if (!position) return null;
        return (
        <button
          key={w.name}
          onClick={() => setTalk({ i, line: w.lines[Math.floor(Math.random() * w.lines.length)] ?? "" })}
          className={`villager z-[9] -translate-x-1/2 -translate-y-full ${w.pct ? "" : "p-3"}`}
          style={{
            left: `${position.x}%`,
            top: `${position.y}%`,
            height: w.pct ? `${w.pct}%` : undefined,
          }}
          aria-label={`Hablar con ${w.name}`}
        >
          {talk?.i === i && (
            <span className="absolute bottom-full left-1/2 mb-1 w-48 -translate-x-1/2 text-center text-xs font-semibold text-[oklch(0.99_0_0)] drop-shadow-[0_2px_6px_oklch(0_0_0_/_0.95)]">
              <span className="block font-display text-sm">{w.name}</span>
              {talk.line}
            </span>
          )}
          <span
            className={`relative block ${position.moving ? "walk-cycle" : ""}`}
            style={{ height: w.pct ? "100%" : `${w.h}vh`, transform: position.facingLeft ? "scaleX(-1)" : undefined }}
          >
            <img src={w.img} alt={w.name} loading="lazy" className="walk-frame walk-frame-a h-full w-auto drop-shadow-[0_6px_8px_oklch(0_0_0_/_0.45)]" />
            <img src={w.passImg ?? w.img} alt="" aria-hidden="true" loading="lazy" className="walk-frame walk-frame-p absolute bottom-0 left-1/2 h-full w-auto -translate-x-1/2 drop-shadow-[0_6px_8px_oklch(0_0_0_/_0.45)]" />
            <img src={w.stepImg} alt="" aria-hidden="true" loading="lazy" className="walk-frame walk-frame-b absolute bottom-0 left-1/2 h-full w-auto -translate-x-1/2 drop-shadow-[0_6px_8px_oklch(0_0_0_/_0.45)]" />
          </span>
        </button>
        );
      })}
    </>
  );
}
