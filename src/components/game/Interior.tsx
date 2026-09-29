import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "@tanstack/react-router";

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
import intTienda from "@/assets/town/int-tienda.jpg";


export type InteriorId =
  | "sede"
  | "taberna"
  | "escuela"
  | "academia"
  | "pabellon"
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
    ],
    rooms: [
      { to: "/temporada", label: "Temporada y calendario" },
      { to: "/pretemporada", label: "Pretemporada" },
      { to: "/alineacion", label: "Preparar alineación" },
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
    ],
    rooms: [
      { to: "/liga", label: "Clasificación de liga" },
      { to: "/categorias", label: "Categorías y filiales" },
      { to: "/ligas", label: "Todas las ligas" },
    ],
  },
};

export function Interior({ id, active }: { id: InteriorId; active?: string }) {
  const b = BUILDINGS[id];
  const [line, setLine] = useState(0);

  return (
    <section className="mb-6">
      <div className="relative overflow-hidden rounded-lg">
        <img
          src={b.scene}
          alt={b.place}
          loading="lazy"
          width={1088}
          height={608}
          className="h-36 w-full object-cover opacity-70 sm:h-48"
        />
        <p className="absolute left-4 top-3 font-display text-2xl text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
          {b.place}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-start gap-4">
        <img
          src={b.npcImg}
          alt={b.npc}
          loading="lazy"
          width={512}
          height={512}
          className="h-24 w-24 shrink-0 rounded-full object-cover"
        />
        <div className="min-w-[14rem] flex-1">
          <p className="font-display text-xl leading-none text-white">{b.npc}</p>
          <p className="mt-2 text-sm">{b.lines[line % b.lines.length]}</p>
          <button
            onClick={() => setLine((n) => n + 1)}
            className="mt-2 text-xs font-bold uppercase tracking-widest opacity-70 hover:opacity-100"
          >
            Seguir hablando →
          </button>
        </div>
      </div>

      <nav className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        {b.rooms.map((r) => (
          <Link
            key={r.to}
            to={r.to}
            className={`font-display text-lg tracking-wide ${
              active === r.to ? "text-primary underline" : "opacity-75 hover:opacity-100"
            }`}
          >
            {r.label}
          </Link>
        ))}
        <Link to="/pueblo" className="text-xs font-bold uppercase tracking-widest opacity-70 hover:opacity-100">
          ← Salir a la calle
        </Link>
      </nav>
    </section>
  );
}
