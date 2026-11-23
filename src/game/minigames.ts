/**
 * Catálogo de minijuegos del club.
 *
 * Cada mini app entrena una pieza o un bloque de rasgos y, al superar niveles,
 * entrega un código QR con la mejora que se canjea en este juego.
 *
 * ── PARA AÑADIR O CAMBIAR UN MINIJUEGO ─────────────────────────────────────
 * `url`  → ficha de Google Play (se abre en otra pestaña).
 * `web`  → versión web de la mini app (opcional).
 * `code` → código de ejemplo para probar el canje sin salir del juego.
 * `trait` es la clave que entiende `parseReward` en rewards.ts (peones,
 * caballos, alfiles, torres, dama, tactica, aperturas, medio_juego, posicional,
 * finales, calculo, resistencia, problemista).
 */
/**
 * Imágenes de las fichas de Google Play, descargadas al proyecto para que la app
 * no dependa de servidores externos (y funcione con datos móviles flojos).
 */
import mg0 from "@/assets/minigames/w526-h296-1GahJ2Yc4-i1lPaRsZ.png";
import mg1 from "@/assets/minigames/w526-h296-4KmglBu6cfQvxfEU5t.png";
import mg2 from "@/assets/minigames/w526-h296-D8ZPosaB6BOWbAEv-9.png";
import mg3 from "@/assets/minigames/w526-h296-EvODJgUrCkLaTPNW9x.png";
import mg4 from "@/assets/minigames/w526-h296-JDaxJlzNRBn-TIr_nF.png";
import mg5 from "@/assets/minigames/icon-MdYTnqxl5NwzN3v9KH.png";
import mg6 from "@/assets/minigames/w526-h296-ORLaVT-eaUgQWrxqtq.png";
import mg7 from "@/assets/minigames/w526-h296-R0uSLL1OPwLwP81cls.png";
import mg8 from "@/assets/minigames/w526-h296-Us3M5pcy-5tMTFEpzg.png";
import mg9 from "@/assets/minigames/icon-ZY8w5nxj0ODEZuwHE9.png";
import mg10 from "@/assets/minigames/w526-h296-bJJE8WxmHsPpcAuNxK.png";
import mg11 from "@/assets/minigames/w526-h296-d9sT6JjGN-4HhPZMFK.png";
import mg12 from "@/assets/minigames/w526-h296-iuBFxo9NRMnNcKAt9I.png";
import mg13 from "@/assets/minigames/icon-jnZENJ4wvJmwyniQTt.png";
import mg14 from "@/assets/minigames/w526-h296-qKdEpmsPzKcnLQHHpY.png";
import mg15 from "@/assets/minigames/w526-h296-rUYqmw8cexeTAUJDi9.png";
import mg16 from "@/assets/minigames/icon-uU7uQ5d9YuXumF69t6.png";
import mg17 from "@/assets/minigames/w526-h296-x8BAJFneMQWCiho2e7.png";
import mg18 from "@/assets/minigames/icon-yE69GPNsHeIIuKLBoW.png";
import mg19 from "@/assets/minigames/icon-ykJg4LxNdt3hWwoMQb.png";


export type MiniGame = {
  id: string;
  name: string;
  /** Pieza o bloque temático, en corto. */
  piece: string;
  /** Rasgos que entrena, tal y como se llaman en el juego. */
  traits: string[];
  /** Qué hace el jugador, en una o dos líneas. */
  pitch: string;
  /** Lo que se lleva al club al superarlo. */
  prize: string;
  /** Ficha de Google Play. */
  url: string;
  /** Versión web de la mini app. */
  web?: string;
  /** Código QR de ejemplo (JSON) para probar el canje. */
  code: string;
  /** Icono de la ficha de Google Play. */
  icon?: string;
  /** Capturas de la ficha de Google Play. */
  shots?: string[];
  emoji: string;
  /** "externo" = mini app aparte · "interno" = se juega dentro del juego. */
  kind: "externo" | "interno";
  /** Grupo del escaparate. */
  group: "Arcades de pieza" | "Extras del club" | "Dentro del juego";
};

export const MINIGAMES: MiniGame[] = [
  {
    id: "peon",
    name: "Peón Arcade",
    piece: "Peón",
    traits: ["Peones", "Táctica"],
    pitch:
      "Supervivencia «Pawn Storm» y puzles: forma cadenas de peones, corona y barre el tablero. Incluye modo Escuela (peón pasado, doblados, regla del cuadrado).",
    prize: "Mejora de peones (nivel 1 a 5)",
    url: "https://play.google.com/store/apps/details?id=app.lovable.pawn_palace_playground.twa",
    web: "https://pawn-palace-playground.lovable.app/",
    code: JSON.stringify({ app: "interclubs26", id: "DEMO_PEON", mejoras: [{ tipo: "peones", fuerza: 3 }] }),
    emoji: "♟",
    icon:
      mg18,
    shots: [
      mg8,
      mg15
],
    kind: "externo",
    group: "Arcades de pieza",
  },
  {
    id: "caballo",
    name: "Knight Rush",
    piece: "Caballo",
    traits: ["Caballos", "Cálculo"],
    pitch:
      "Arcade neón de tres fases (la mansión, la carretera y la bóveda): salta en L, caza dobles ataques y refúgiate en puestos seguros.",
    prize: "Mejora de caballos (nivel 1 a 5)",
    url: "https://play.google.com/store/apps/details?id=app.lovable.knight_dash_escape.twa",
    web: "https://knight-dash-escape.lovable.app/",
    code: JSON.stringify({ app: "interclubs26", id: "DEMO_CABALLO", mejoras: [{ tipo: "caballos", fuerza: 3 }] }),
    emoji: "♞",
    icon:
      mg19,
    shots: [
      mg14,
      mg6
],
    kind: "externo",
    group: "Arcades de pieza",
  },
  {
    id: "alfil",
    name: "Alfil Rompeplatos",
    piece: "Alfil",
    traits: ["Alfiles", "Posicional"],
    pitch:
      "Rompe todos los platos moviéndote solo por diagonales del mismo color, esquivando agujeros, muros y alfiles rivales que patrullan.",
    prize: "Mejora de alfiles (nivel 1 a 5)",
    url: "https://play.google.com/store/apps/details?id=app.lovable.bishop_break_blitz.twa",
    web: "https://bishop-break-blitz.lovable.app/",
    code: JSON.stringify({ app: "interclubs26", id: "DEMO_ALFIL", mejoras: [{ tipo: "alfil", fuerza: 3 }] }),
    emoji: "♝",
    icon:
      mg5,
    shots: [
      mg11,
      mg10,
      mg12
],
    kind: "externo",
    group: "Arcades de pieza",
  },
  {
    id: "torre",
    name: "Rook Rush",
    piece: "Torre",
    traits: ["Torres", "Táctica"],
    pitch:
      "Tres modos que se alternan por nivel: cadena de capturas ortogonales, Rook Dash contra obstáculos y Crossfire Arena por filas y columnas.",
    prize: "Mejora de torres (nivel 1 a 5)",
    url: "https://play.google.com/store/apps/details?id=app.lovable.rook_cascade_rush.twa",
    web: "https://rook-cascade-rush.lovable.app/",
    code: JSON.stringify({ app: "interclubs26", id: "DEMO_TORRE", mejoras: [{ tipo: "torres", fuerza: 3 }] }),
    emoji: "♜",
    icon:
      mg13,
    shots: [
      mg3,
      mg7
],
    kind: "externo",
    group: "Arcades de pieza",
  },
  {
    id: "dama",
    name: "Dama Rush",
    piece: "Dama",
    traits: ["Dama", "Táctica"],
    pitch:
      "Tres mundos y nueve niveles: el laberinto botánico, el golpe al museo y el asedio a la colmena. Domina las ocho direcciones y desata el Rayo Real.",
    prize: "Mejora de dama (nivel 1 a 5)",
    url: "https://play.google.com/store/apps/details?id=app.lovable.queen_of_gems.twa",
    web: "https://shadow-codes-app-atlas.lovable.app/apps/dama-rush",
    code: JSON.stringify({ app: "interclubs26", id: "DEMO_DAMA", mejoras: [{ tipo: "dama", fuerza: 3 }] }),
    emoji: "♛",
    icon:
      mg16,
    shots: [
      mg2,
      mg0,
      mg17
],
    kind: "externo",
    group: "Arcades de pieza",
  },
  {
    id: "cromos",
    name: "Cromos de Ajedrez",
    piece: "Perfil completo",
    traits: ["Táctica", "Aperturas", "Medio juego", "Posicional", "Finales"],
    pitch:
      "Cuestionario de estilo de juego y 35 ejercicios graduados: saca tu OVR y genera tu cromo (oro, plata o bronce) para imprimir y coleccionar.",
    prize: "Mejora de táctica, aperturas, medio juego, posicional o finales",
    url: "https://play.google.com/store/apps/details?id=app.lovable.grandmaster_grams.twa",
    web: "https://grandmaster-grams.lovable.app/",
    code: JSON.stringify({ app: "interclubs26", id: "DEMO_CROMOS", mejoras: [{ tipo: "medio_juego", fuerza: 4 }] }),
    emoji: "🃏",
    icon:
      mg9,
    shots: [
      mg1,
      mg4
],
    kind: "externo",
    group: "Extras del club",
  },
  {
    id: "plaza",
    name: "La Mesa de la Plaza",
    piece: "Problemista",
    traits: ["Problemista", "Táctica"],
    pitch:
      "Mate en dos con el abuelo Ernesto, en la plaza del pueblo. Siete niveles de dificultad y problemas reales de torneo.",
    prize: "Patrocinio local en metálico y racha de la plaza",
    url: "/pueblo",
    code: "",
    emoji: "⏱",
    kind: "interno",
    group: "Dentro del juego",
  },
];

/** Los minijuegos externos, en el orden del escaparate. */
export const EXTERNAL_MINIGAMES = MINIGAMES.filter((m) => m.kind === "externo");

/** Cómo funciona el circuito minijuego → código → mejora. */
export const MINIGAME_STEPS = [
  {
    title: "1. Juega el reto",
    text: "Abre un arcade desde aquí (se instala desde Google Play o se juega en el navegador). Cada uno entrena una pieza.",
  },
  {
    title: "2. Consigue el código",
    text: "Cada nivel superado te da un código QR con la mejora y su fuerza, de nivel 1 a 5. El código es único y antifraude.",
  },
  {
    title: "3. Canjéalo en el club",
    text: "En «Canjear recompensa» escanéalo o pégalo y elige quién mejora: un jugador, la plantilla entera o la cantera.",
  },
];

/** Rasgos que hoy pueden subir con recompensas. */
export const REWARD_TRAITS = [
  "Peones",
  "Caballos",
  "Alfiles",
  "Torres",
  "Dama",
  "Rey",
  "Táctica",
  "Cálculo",
  "Aperturas",
  "Medio juego",
  "Finales",
  "Resistencia",
  "Posicional",
  "Problemista",
];
