import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useGame, useUserTeam } from "@/game/store";
import { divisionName } from "@/game/engine";
import { currentDate, formatLong } from "@/game/calendar";
import { NewGameScreen } from "./NewGameScreen";
import townBg from "@/assets/town/town-topdown.jpg";
import trophyHouseImg from "@/assets/town/edificio-trofeos.png";
import delegateImg from "@/assets/town/delegate.png";
import delegateStepImg from "@/assets/town/delegate-step.png";
import delegatePassImg from "@/assets/town/delegate-pass.png";
import delegateBackImg from "@/assets/town/delegate-back.png";
import delegateBackStepImg from "@/assets/town/delegate-back-step.png";
import delegateSideImg from "@/assets/town/delegate-side.png";
import delegateSideStepImg from "@/assets/town/delegate-side-step.png";
import delegateDiagImg from "@/assets/town/delegate-diag.png";
import delegateDiagStepImg from "@/assets/town/delegate-diag-step.png";
import delegateDiagBackImg from "@/assets/town/delegate-diag-back.png";
import delegateDiagBackStepImg from "@/assets/town/delegate-diag-back-step.png";
import delegateStep2Img from "@/assets/town/delegate-step2.png";
import delegateBackPassImg from "@/assets/town/delegate-back-pass.png";
import delegateBackStep2Img from "@/assets/town/delegate-back-step2.png";
import delegateSidePassImg from "@/assets/town/delegate-side-pass.png";
import delegateSideStep2Img from "@/assets/town/delegate-side-step2.png";
import delegateDiagPassImg from "@/assets/town/delegate-diag-pass.png";
import delegateDiagStep2Img from "@/assets/town/delegate-diag-step2.png";
import delegateDiagBackPassImg from "@/assets/town/delegate-diag-back-pass.png";
import delegateDiagBackStep2Img from "@/assets/town/delegate-diag-back-step2.png";

type Face = "down" | "up" | "left" | "right" | "down-right" | "down-left" | "up-right" | "up-left";
import npc1 from "@/assets/staff/s1.jpg";
import npc2 from "@/assets/staff/s2.jpg";
import npc3 from "@/assets/staff/s3.jpg";
import npc4 from "@/assets/staff/s4.jpg";
import npc5 from "@/assets/staff/s5.jpg";
import shopkeeperImg from "@/assets/town/shopkeeper.jpg";
import { PlazaTable } from "./PlazaTable";
import { TownLife } from "./TownLife";
import { SoundToggle } from "./SoundToggle";
import { play, startAmbient, stopAmbient } from "@/game/sound";
import { isTownWalkable, TOWN_RATIO } from "@/game/townGeometry";


type Door = {
  id: string;
  name: string;
  npc: string;
  npcImg: string;
  greeting: string;
  x: number; // % horizontal del mapa
  y: number; // % vertical (línea de la puerta)
  links: { to: string; label: string }[];
};

const DOORS: Door[] = [
  {
    id: "sede",
    name: "Sede del Club",
    npc: "Don Vicente, presidente",
    npcImg: npc1,
    greeting:
      "Pasa, pasa. Aquí llevamos la temporada, la alineación de los tableros y las cuentas del club. Al fondo está la sala de trofeos. ¿Qué miramos hoy?",
    x: 16.5,
    y: 38,
    links: [
      { to: "/temporada", label: "Temporada y calendario" },
      { to: "/alineacion", label: "Preparar alineación" },
      { to: "/trofeos", label: "Sala de trofeos" },
      { to: "/", label: "Oficina del club" },
    ],
  },
  {
    id: "taberna",
    name: "Taberna de Ojeadores",
    npc: "Amparo, la ojeadora",
    npcImg: npc2,
    greeting:
      "Siéntate y escucha. Hay fichas libres por ahí, y también técnicos buscando equipo. Te lo cuento todo.",
    x: 40,
    y: 32.5,
    links: [
      { to: "/mercado", label: "Mercado de fichajes" },
      { to: "/tecnico", label: "Departamento técnico" },
    ],
  },
  {
    id: "escuela",
    name: "Escuela Juvenil",
    npc: "Pau, entrenador de juveniles",
    npcImg: npc3,
    greeting:
      "Los chavales están dando guerra en las mesas. Mira cómo crecen y dime a quién subimos al primer equipo.",
    x: 62,
    y: 34,
    links: [
      { to: "/cantera", label: "Cantera" },
      { to: "/liga-cantera", label: "Liga de cantera" },
      { to: "/homenajes", label: "Homenajes" },
    ],
  },
  {
    id: "academia",
    name: "Academia de Análisis",
    npc: "Marta, preparadora",
    npcImg: npc4,
    greeting:
      "Aquí se estudian aperturas hasta que duele la cabeza. Repartimos el trabajo de la semana, ¿te parece?",
    x: 16,
    y: 76,
    links: [
      { to: "/entrenamiento", label: "Entrenamiento semanal" },
      { to: "/campana", label: "Campaña de objetivos" },
    ],
  },
  {
    id: "pabellon",
    name: "Pabellón de Torneos",
    npc: "Ramón, árbitro del pueblo",
    npcImg: npc5,
    greeting:
      "Las clasificaciones están puestas en el tablón. También las de los filiales y las demás categorías.",
    x: 88,
    y: 63,
    links: [
      { to: "/liga", label: "Clasificación de liga" },
      { to: "/categorias", label: "Categorías y filiales" },
      { to: "/ligas", label: "Todas las ligas" },
    ],
  },
  {
    id: "trofeos",
    name: "Sala de Trofeos",
    npc: "Don Vicente, presidente",
    npcImg: npc1,
    greeting:
      "Aquí están todos los títulos del club, con su año. La vitrina se llena sola si el equipo hace las cosas bien.",
    x: 31,
    y: 92,
    links: [
      { to: "/trofeos", label: "Ver la vitrina" },
      { to: "/club", label: "Sala de juego" },
    ],
  },
  {
    id: "tienda",
    name: "Bazar de las 64 Casillas",
    npc: "Cosme, el tendero",
    npcImg: shopkeeperImg,
    greeting:
      "Buenas. Tengo tableros recién barnizados, relojes, libros de aperturas y hasta sillas buenas. Pasa y mira.",
    x: 44.5,
    y: 87,
    links: [
      { to: "/tienda", label: "Comprar material" },
      { to: "/club", label: "Sala de juego" },
    ],
  },
];


/** La sala de trofeos: puerta propia y edificio dibujado en el mapa. */
const TROPHY_DOOR = DOORS.find((d) => d.id === "trofeos")!;

const SPEED = 7.5; // % de ancho por segundo (paseo)
const NEAR = 6;

export function TownMap() {
  const { state, reset } = useGame();
  const team = useUserTeam();
  const navigate = useNavigate();

  const [pos, setPos] = useState({ x: 41, y: 60 });
  const [face, setFace] = useState<Face>("down");
  const [moving, setMoving] = useState(false);
  const [open, setOpen] = useState<Door | null>(null);
  const [miniOpen, setMiniOpen] = useState(false);
  const keys = useRef<Set<string>>(new Set());
  const stick = useRef({ x: 0, y: 0 });
  const raf = useRef<number | null>(null);
  const [vp, setVp] = useState({ w: 1280, h: 800 });
  const [touch, setTouch] = useState(false);
  useEffect(() => {
    const upd = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    upd();
    setTouch(window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0);
    window.addEventListener("resize", upd);
    return () => window.removeEventListener("resize", upd);
  }, []);
  const openRef = useRef<Door | null>(null);
  openRef.current = open;

  const near = useMemo(() => {
    let best: Door | null = null;
    let bestD = Infinity;
    for (const d of DOORS) {
      const dist = Math.hypot(d.x - pos.x, (d.y - pos.y) / TOWN_RATIO);
      if (dist < NEAR && dist < bestD) {
        best = d;
        bestD = dist;
      }
    }
    return best;
  }, [pos]);
  const nearRef = useRef<Door | null>(null);
  nearRef.current = near;

  // Crujido de puerta al entrar y brisa del pueblo de fondo.
  useEffect(() => {
    if (open) play("door");
  }, [open]);

  useEffect(() => {
    const go = () => startAmbient();
    startAmbient();
    window.addEventListener("pointerdown", go, { once: true });
    window.addEventListener("keydown", go, { once: true });
    return () => {
      window.removeEventListener("pointerdown", go);
      window.removeEventListener("keydown", go);
      stopAmbient();
    };
  }, []);


  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d", " "].includes(k)) e.preventDefault();
      if (k === "escape") {
        setOpen(null);
        return;
      }
      if (k === "enter" || k === " ") {
        if (!openRef.current && nearRef.current) setOpen(nearRef.current);
        return;
      }
      keys.current.add(k);
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  useEffect(() => {
    let last = performance.now();
    let stepT = 0;
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!openRef.current) {
        const k = keys.current;
        let dx = stick.current.x;
        let dy = stick.current.y;
        if (k.has("arrowleft") || k.has("a")) dx -= 1;
        if (k.has("arrowright") || k.has("d")) dx += 1;
        if (k.has("arrowup") || k.has("w")) dy -= 1;
        if (k.has("arrowdown") || k.has("s")) dy += 1;
        if (dx || dy) {
          const len = Math.hypot(dx, dy) || 1;
          const ang = (Math.atan2(dy, dx) * 180) / Math.PI; // 0=derecha, 90=abajo
          const dirs: Face[] = ["right", "down-right", "down", "down-left", "left", "up-left", "up", "up-right"];
          setFace(dirs[((Math.round(ang / 45) % 8) + 8) % 8] ?? "down");
          setMoving(true);
          stepT -= dt;
          if (stepT <= 0) { play("step"); stepT = 0.48; }
          setPos((p) => {
            const nx = p.x + (dx / len) * SPEED * dt;
            const ny = p.y + (dy / len) * SPEED * TOWN_RATIO * dt;
            if (isTownWalkable(nx, ny)) return { x: nx, y: ny };
            if (isTownWalkable(nx, p.y)) return { x: nx, y: p.y };
            if (isTownWalkable(p.x, ny)) return { x: p.x, y: ny };
            return p;
          });
        } else setMoving(false);
      }
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, []);

  if (!state || !team) return <NewGameScreen />;

  const date = formatLong(currentDate(state));

  const onStick = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dx = (e.clientX - cx) / (r.width / 2);
    const dy = (e.clientY - cy) / (r.height / 2);
    const len = Math.hypot(dx, dy) || 1;
    const clamp = Math.min(1, len);
    stick.current = { x: (dx / len) * clamp, y: (dy / len) * clamp };
  };
  const stopStick = () => {
    stick.current = { x: 0, y: 0 };
  };

  // Cámara: el mapa se desplaza para mantener al delegado centrado.
  const mapW = Math.max(vp.w, vp.h * TOWN_RATIO);
  const mapH = mapW / TOWN_RATIO;
  const camX = Math.min(0, Math.max(vp.w - mapW, vp.w / 2 - (pos.x / 100) * mapW));
  const camY = Math.min(0, Math.max(vp.h - mapH, vp.h / 2 - (pos.y / 100) * mapH));

  return (
    <div className="relative h-screen min-h-screen overflow-hidden bg-[oklch(0.2_0.03_150)] select-none">
      <div
        className="absolute left-0 top-0"
        style={{ width: mapW, height: mapH, transform: `translate3d(${camX}px, ${camY}px, 0)` }}
      >
      <div className="absolute inset-0">
      <img src={townBg} alt="Mapa del pueblo visto desde arriba" width={1600} height={1008} className="absolute inset-0 h-full w-full" />
      {/* La sala de trofeos tiene su propio edificio en el mapa. */}
      <button
        onClick={() => setOpen(TROPHY_DOOR)}
        aria-label="Entrar en la sala de trofeos"
        className="absolute z-[12] -translate-x-1/2 -translate-y-full transition-transform hover:-translate-y-[calc(100%+4px)]"
        style={{ left: "31%", top: "92%", width: "13.5%", aspectRatio: "1120 / 647" }}
      >
        <img
          src={trophyHouseImg}
          alt=""
          className="h-full w-full object-contain drop-shadow-[0_10px_10px_oklch(0_0_0_/_0.5)]"
          style={{ filter: "brightness(0.82) saturate(0.9) sepia(0.12)" }}
        />
      </button>
      <TownLife />
      <PlazaTable />




      {/* Carteles de los edificios */}
      {DOORS.map((d) => (
        <button
          key={d.id}
          onClick={() => setOpen(d)}
          className="absolute z-10 -translate-x-1/2 -translate-y-full text-center"
          style={{ left: `${d.x}%`, top: `${d.y - 3}%` }}
        >
          <span
            className={`block font-display text-sm leading-tight text-[oklch(0.99_0_0)] drop-shadow-[0_2px_6px_oklch(0_0_0_/_0.9)] sm:text-lg ${
              near?.id === d.id ? "underline decoration-2 underline-offset-4" : ""
            }`}
          >
            {d.name}
          </span>
          {near?.id === d.id && !open && (
            <span className="mt-1 block animate-bounce font-display text-xs text-[oklch(0.99_0_0)] drop-shadow-[0_2px_6px_oklch(0_0_0_/_0.9)]">
              ▼ Entrar / Hablar
            </span>
          )}
        </button>
      ))}

      {/* Personaje: 8 direcciones (frente, espalda, perfiles y diagonales 3/4). */}
      {(() => {
        // [reposo, contacto A, paso, contacto B]
        const frames =
          face === "up"
            ? [delegateBackImg, delegateBackStepImg, delegateBackPassImg, delegateBackStep2Img]
            : face === "down"
              ? [delegateImg, delegateStepImg, delegatePassImg, delegateStep2Img]
              : face === "up-right" || face === "up-left"
                ? [delegateDiagBackImg, delegateDiagBackStepImg, delegateDiagBackPassImg, delegateDiagBackStep2Img]
                : face === "down-right" || face === "down-left"
                  ? [delegateDiagImg, delegateDiagStepImg, delegateDiagPassImg, delegateDiagStep2Img]
                  : [delegateSideImg, delegateSideStepImg, delegateSidePassImg, delegateSideStep2Img];
        const flip = face === "left" || face === "up-left" || face === "down-left";
        const cls = "walk-frame absolute bottom-0 left-1/2 h-full w-auto -translate-x-1/2 drop-shadow-[0_6px_6px_oklch(0_0_0_/_0.5)]";
        return (
          <div
            key={face}
            className={`delegate-sprite absolute z-[15] ${moving ? "walk-cycle" : ""}`}
            style={{
              left: `${pos.x}%`,
              top: `${pos.y}%`,
              height: "9%",
              aspectRatio: "656 / 1024",
              transform: `translate(-50%, -100%) scaleX(${flip ? -1 : 1})`,
            }}
          >
            <img src={frames[0]} alt="Delegado del club" className={`${cls} walk-frame-idle`} />
            <img src={frames[1]} alt="" aria-hidden="true" className={`${cls} walk-frame-a`} />
            <img src={frames[2]} alt="" aria-hidden="true" className={`${cls} walk-frame-p`} />
            <img src={frames[3]} alt="" aria-hidden="true" className={`${cls} walk-frame-b`} />
          </div>
        );
      })()}
      </div>
      </div>

      {/* Cabecera */}
      <div className="absolute inset-x-0 top-0 z-20 flex flex-wrap items-center gap-2 p-3 sm:p-4">
        <span className="font-display text-xl leading-none text-[oklch(0.99_0_0)] drop-shadow-[0_2px_6px_oklch(0_0_0_/_0.85)] sm:text-2xl">
          INTERCLUBS MANAGER 26
        </span>
        <span className="text-[11px] font-semibold text-[oklch(0.98_0_0)] drop-shadow-[0_2px_6px_oklch(0_0_0_/_0.9)]">
          {team.name} · {divisionName(state.division)} · Temporada {state.season} ·{" "}
          {state.phase === "pretemporada" ? "Pretemporada" : `Jornada ${Math.min(state.round, 14)}/14`} · {date}
        </span>
        <SoundToggle className="ml-auto text-xl" />
        <Link
          to="/"
          className="font-display text-base leading-none text-[oklch(0.99_0_0)] underline decoration-2 underline-offset-4 drop-shadow-[0_2px_6px_oklch(0_0_0_/_0.9)]"
        >
          Menú directo
        </Link>
        <button
          onClick={reset}
          className="font-display text-base leading-none text-[oklch(0.99_0_0)] underline decoration-2 underline-offset-4 drop-shadow-[0_2px_6px_oklch(0_0_0_/_0.9)]"
        >
          Nueva partida
        </button>
      </div>

      {/* Minimapa */}
      {!miniOpen ? (
        <button
          onClick={() => setMiniOpen(true)}
          className="absolute bottom-36 right-3 z-20 font-display text-sm text-[oklch(0.99_0_0)] underline decoration-2 underline-offset-4 drop-shadow-[0_2px_6px_oklch(0_0_0_/_0.9)] sm:bottom-10"
        >
          🗺️ Minimapa
        </button>
      ) : (
      <div className="absolute bottom-36 right-3 z-20 w-40 overflow-hidden rounded-md border-2 border-[oklch(0.75_0.12_80)] shadow-lg sm:bottom-10 sm:w-56">
        <button
          onClick={() => setMiniOpen(false)}
          aria-label="Minimizar minimapa"
          className="absolute right-1 top-1 z-10 rounded bg-[oklch(0.15_0.02_60_/_0.75)] px-1.5 text-sm leading-5 text-[oklch(0.99_0_0)]"
        >
          —
        </button>
        <div className="relative" style={{ aspectRatio: "1600 / 1008" }}>
          <img src={townBg} alt="Minimapa" width={1600} height={1008} className="absolute inset-0 h-full w-full opacity-90" />
          {DOORS.map((d) => (
            <span
              key={d.id}
              title={d.name}
              className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-sm bg-[oklch(0.85_0.15_85)] ring-1 ring-[oklch(0.2_0_0)]"
              style={{ left: `${d.x}%`, top: `${d.y}%` }}
            />
          ))}
          <span
            className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-full bg-[oklch(0.65_0.22_25)] ring-2 ring-[oklch(0.99_0_0)]"
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
          />
        </div>
      </div>
      )}

      {/* Mando táctil */}
      <div className={`absolute bottom-4 left-4 z-20 ${touch ? "" : "sm:hidden"}`}>
        <div
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            onStick(e);
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) onStick(e);
          }}
          onPointerUp={stopStick}
          onPointerCancel={stopStick}
          className="flex h-28 w-28 items-center justify-center rounded-full border-2 border-[oklch(0.99_0_0_/_0.6)] text-3xl text-[oklch(0.99_0_0)] drop-shadow-[0_2px_6px_oklch(0_0_0_/_0.9)]"
        >
          ✥
        </div>
      </div>
      {near && !open && (
        <button
          onClick={() => setOpen(near)}
          className={`absolute bottom-8 right-6 z-20 font-display text-xl text-[oklch(0.99_0_0)] underline decoration-2 underline-offset-4 drop-shadow-[0_2px_6px_oklch(0_0_0_/_0.9)] ${touch ? "" : "sm:hidden"}`}
        >
          Entrar
        </button>
      )}

      <p className="absolute bottom-3 left-1/2 z-20 hidden -translate-x-1/2 text-center text-[11px] font-semibold text-[oklch(0.98_0_0)] drop-shadow-[0_2px_6px_oklch(0_0_0_/_0.9)] sm:block">
        Camina con las flechas o WASD · Entra con Intro
      </p>

      {/* Diálogo */}
      {open && (
        <div className="absolute inset-0 z-30 flex items-end justify-center bg-[oklch(0.15_0.02_250_/_0.45)] p-4">
          <div className="w-full max-w-3xl">
            <div className="flex items-end gap-3">
              <img
                src={open.npcImg}
                alt={open.npc}
                width={256}
                height={256}
                loading="lazy"
                className="h-24 w-24 shrink-0 rounded-full object-cover drop-shadow-[0_6px_10px_oklch(0_0_0_/_0.6)]"
              />
              <div className="min-w-0 flex-1">
                <div className="font-display text-2xl leading-none text-[oklch(0.99_0_0)] drop-shadow-[0_2px_6px_oklch(0_0_0_/_0.9)]">
                  {open.npc}
                </div>
                <p className="mt-2 text-sm font-semibold text-[oklch(0.98_0_0)] drop-shadow-[0_2px_6px_oklch(0_0_0_/_0.95)]">
                  {open.greeting}
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-4">
              {open.links.map((l) => (
                <button
                  key={l.to + l.label}
                  onClick={() => navigate({ to: l.to })}
                  className="font-display text-lg leading-none text-[oklch(0.99_0_0)] underline decoration-2 underline-offset-4 drop-shadow-[0_2px_6px_oklch(0_0_0_/_0.9)]"
                >
                  {l.label}
                </button>
              ))}
              <button
                onClick={() => setOpen(null)}
                className="ml-auto font-display text-lg leading-none text-[oklch(0.99_0_0)] drop-shadow-[0_2px_6px_oklch(0_0_0_/_0.9)]"
              >
                Salir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
