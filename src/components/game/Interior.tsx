import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "@tanstack/react-router";
import { play } from "@/game/sound";

import npc1 from "@/assets/town/sprite-vicente.png";
import npc2 from "@/assets/town/sprite-amparo.png";
import npc3 from "@/assets/town/sprite-pau.png";
import npc4 from "@/assets/town/sprite-marta.png";
import npc5 from "@/assets/town/sprite-ramon.png";
import shopkeeper from "@/assets/town/sprite-cosme.png";
import intSede from "@/assets/town/int-sede.jpg";
import intTaberna from "@/assets/town/int-taberna.jpg";
import intEscuela from "@/assets/town/int-escuela.jpg";
import intAcademia from "@/assets/town/int-academia.jpg";
import intPabellon from "@/assets/town/int-pabellon.jpg";
import intTrofeos from "@/assets/town/int-trofeos.jpg";
import intTienda from "@/assets/town/int-tienda.jpg";


export type InteriorId =
  | "sede"
  | "taberna"
  | "escuela"
  | "academia"
  | "pabellon"
  | "trofeos"
  | "tienda";

type Room = { to: string; label: string };

type Building = {
  place: string;
  npc: string;
  npcImg: string;
  scene: string;
  lines: string[];
  rooms: Room[];
};

const BUILDINGS: Record<InteriorId, Building> = {
  sede: {
    place: "Sede del Club",
    npc: "Don Vicente, presidente",
    npcImg: npc1,
    scene: intSede,
    lines: [
      "Este despacho huele a barniz y a café frío, pero aquí se decide todo.",
      "Mira bien el calendario antes de mover a nadie de tablero.",
      "Las cuentas mandan: si no cuadran, no hay fichajes que valgan.",
      "Cuando ganemos la liga, el trofeo va justo ahí, sobre la chimenea.",
      "La sala de trofeos está al fondo del pasillo: entra y mira la vitrina cuando quieras.",
    ],
    rooms: [
      { to: "/temporada", label: "Temporada y calendario" },
      { to: "/pretemporada", label: "Pretemporada" },
      { to: "/alineacion", label: "Preparar alineación" },
      { to: "/trofeos", label: "Sala de trofeos" },
      { to: "/", label: "Oficina del club" },
    ],
  },
  taberna: {
    place: "Taberna de Ojeadores",
    npc: "Amparo, la ojeadora",
    npcImg: npc2,
    scene: intTaberna,
    lines: [
      "Siéntate. En esta taberna se entera uno de todo antes que en el periódico.",
      "Hay fichas libres esperando club, y técnicos que no tienen dónde caer.",
      "No pagues de más: el que pide mucho suele rendir poco en el cuarto tablero.",
      "Los contratos largos salen más caros, pero te quitan sustos.",
    ],
    rooms: [
      { to: "/mercado", label: "Mercado de fichajes" },
      { to: "/tecnico", label: "Departamento técnico" },
      { to: "/plantilla", label: "Ver la plantilla" },
    ],
  },
  escuela: {
    place: "Escuela Juvenil",
    npc: "Pau, entrenador de juveniles",
    npcImg: npc3,
    scene: intEscuela,
    lines: [
      "Los chavales han montado un jaleo con un mate en dos que no veían.",
      "Con un buen entrenador de juveniles crecen el doble de rápido.",
      "A partir de los dieciséis ya puedes subirlos al primer equipo.",
      "Los veteranos también merecen su homenaje cuando lo dejan.",
    ],
    rooms: [
      { to: "/cantera", label: "Cantera" },
      { to: "/liga-cantera", label: "Liga de cantera" },
      { to: "/homenajes", label: "Homenajes" },
    ],
  },
  academia: {
    place: "Academia de Análisis",
    npc: "Marta, preparadora",
    npcImg: npc4,
    scene: intAcademia,
    lines: [
      "Aquí se estudian aperturas hasta que duele la cabeza, y luego un poco más.",
      "Reparte el trabajo de la semana según lo que le falte a cada uno.",
      "Los finales ganan más puntos que las aperturas bonitas, créeme.",
      "Cumple los objetivos de la campaña y el club te premia.",
    ],
    rooms: [
      { to: "/entrenamiento", label: "Entrenamiento semanal" },
      { to: "/campana", label: "Campaña de objetivos" },
    ],
  },
  trofeos: {
    place: "Sala de Trofeos",
    npc: "Don Vicente, presidente",
    npcImg: npc1,
    scene: intTrofeos,
    lines: [
      "Aquí están todos los títulos del club, con su año y su categoría.",
      "La vitrina tiene huecos para todos: liga, ascensos, cantera y filiales.",
      "Un trofeo no se compra: se gana jornada a jornada.",
    ],
    rooms: [
      { to: "/trofeos", label: "Ver la vitrina" },
      { to: "/club", label: "Sala de juego" },
    ],
  },
  tienda: {
    place: "Bazar de las 64 Casillas",
    npc: "Cosme, el tendero",
    npcImg: shopkeeper,
    scene: intTienda,
    lines: [
      "Buenas, buenas. Tengo tableros nuevos recién barnizados.",
      "Si compras relojes, los chavales dejan de discutir por el tiempo.",
      "Los libros de aperturas salen caros, pero se notan en la mesa.",
      "Llévate algo y te pongo un café de la máquina, ¿eh?",
    ],
    rooms: [
      { to: "/tienda", label: "Mostrador y estantes" },
      { to: "/club", label: "Sala de juego" },
      { to: "/", label: "Oficina del club" },
    ],
  },
  pabellon: {
    place: "Pabellón de Torneos",
    npc: "Ramón, árbitro del pueblo",
    npcImg: npc5,
    scene: intPabellon,
    lines: [
      "Las clasificaciones están en el tablón, recién clavadas con chincheta.",
      "Los dos primeros suben y los dos últimos bajan. Sin discusión.",
      "Los filiales solo ascienden si acaban entre los dos primeros de su liga.",
      "Si quieres cotillear otras ligas, están todas apuntadas ahí.",
      "Y en el pasillo del fondo están los minijuegos: alfiles, dama, táctica… de ahí salen los códigos de mejora.",
    ],
    rooms: [
      { to: "/liga", label: "Clasificación de liga" },
      { to: "/categorias", label: "Categorías y filiales" },
      { to: "/liga-filiales", label: "Ligas de filiales" },
      { to: "/minijuegos", label: "Minijuegos" },
      { to: "/ligas", label: "Todas las ligas" },
    ],
  },
};

export function Interior({
  id,
  active,
  chrome = true,
}: {
  id: InteriorId;
  active?: string;
  /** false = no pinta el título, los enlaces de la sala ni el "Salir a la calle". */
  chrome?: boolean;
}) {
  const b = BUILDINGS[id];
  const [line, setLine] = useState(0);
  const [talking, setTalking] = useState(0);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // En pantallas grandes el personaje aparece hablando; en móvil, para no tapar el texto,
  // espera a que le toques.
  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined" && window.innerWidth >= 640) setOpen(true);
  }, []);


  // La estancia ocupa toda la pantalla: da la sensación de estar dentro.
  // En pantallas anchas se reserva sitio a la izquierda para que el personaje no tape el texto.
  useEffect(() => {
    const body = document.body;
    const prevImg = body.style.backgroundImage;
    const prevPadB = body.style.paddingBottom;
    const prevPadL = body.style.paddingLeft;
    body.style.backgroundImage = "none";
    body.style.paddingBottom = "6rem";
    const fit = () => {
      body.style.paddingLeft = window.innerWidth >= 900 ? "240px" : "";
    };
    fit();
    window.addEventListener("resize", fit);
    return () => {
      window.removeEventListener("resize", fit);
      body.style.backgroundImage = prevImg;
      body.style.paddingBottom = prevPadB;
      body.style.paddingLeft = prevPadL;
    };
  }, []);


  const speak = () => {
    play("talk");
    setLine((n) => n + 1);
    setTalking((n) => n + 1);
  };

  const scene = (
    <div className="interior-scene pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <img src={b.scene} alt="" className="h-full w-full object-cover" />
      {/* luz de lámpara y penumbra de la estancia */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_85%_at_50%_18%,transparent_20%,oklch(0.08_0.02_50/0.55)_100%)]" />
      <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-[oklch(0.1_0.02_50/0.72)] to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[oklch(0.09_0.02_45/0.68)] to-transparent" />
    </div>
  );

  const character = (
    <div className="pointer-events-none fixed bottom-0 left-0 z-[5] flex max-w-[96vw] items-end">
      {open ? (
        <div className="npc-stage flex items-end gap-1 sm:gap-3">
          <img
            key={talking}
            src={b.npcImg}
            alt={b.npc}
            width={768}
            height={1152}
            className={`npc-sprite ${talking ? "npc-sprite-talk" : ""} h-[30vh] w-auto max-h-[380px] drop-shadow-[0_18px_28px_oklch(0_0_0/0.65)] sm:h-[52vh] sm:max-h-[600px]`}
          />
          <div className="pointer-events-auto mb-[16vh] flex max-w-[15rem] flex-col items-start gap-1 sm:mb-[38vh] sm:max-w-sm">
            <button
              onClick={speak}
              className="npc-bubble px-3 py-2.5 text-left text-[13px] sm:px-4 sm:py-3 sm:text-base"
            >
              <span className="block font-display text-sm leading-none text-[oklch(0.3_0.06_40)] sm:text-lg">
                {b.npc}
              </span>
              <span className="mt-1.5 block leading-snug">{b.lines[line % b.lines.length]}</span>
              <span className="mt-1.5 block text-[10px] font-bold uppercase tracking-widest opacity-60">
                Seguir hablando →
              </span>
            </button>
            <button
              onClick={() => setOpen(false)}
              className="ml-1 text-[10px] font-bold uppercase tracking-widest text-white drop-shadow-[0_1px_5px_rgba(0,0,0,1)] hover:text-[oklch(0.92_0.12_84)]"
            >
              Dejar de hablar
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="pointer-events-auto m-3 flex items-center gap-2 rounded-full pr-3"
        >
          <img
            src={b.npcImg}
            alt={b.npc}
            className="h-12 w-12 rounded-full object-cover object-top ring-2 ring-white/70"
          />
          <span className="font-display text-sm text-white drop-shadow-[0_2px_5px_rgba(0,0,0,0.9)]">Hablar</span>
        </button>
      )}
    </div>
  );

  return (
    <section className={chrome ? "mb-6" : ""}>
      {chrome && (
        <p className="font-display text-3xl leading-none text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
          {b.place}
        </p>
      )}

      <nav className={chrome ? "mt-3 flex flex-wrap items-center gap-x-4 gap-y-2" : "hidden"}>
        {b.rooms.map((r) => (
          <Link
            key={r.to}
            to={r.to}
            className={`font-display text-lg tracking-wide text-white drop-shadow-[0_2px_5px_rgba(0,0,0,0.9)] ${
              active === r.to ? "text-primary underline" : "opacity-80 hover:opacity-100"
            }`}
          >
            {r.label}
          </Link>
        ))}
        <Link
          to="/pueblo"
          className="text-xs font-bold uppercase tracking-widest text-white/75 drop-shadow-[0_2px_5px_rgba(0,0,0,0.9)] hover:text-white"
        >
          ← Salir a la calle
        </Link>
      </nav>

      {mounted ? createPortal(<>{scene}{character}</>, document.body) : null}
    </section>
  );
}


