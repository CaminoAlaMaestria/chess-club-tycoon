import p1 from "@/assets/portraits/p1.jpg";
import p2 from "@/assets/portraits/p2.jpg";
import p3 from "@/assets/portraits/p3.jpg";
import p4 from "@/assets/portraits/p4.jpg";
import p5 from "@/assets/portraits/p5.jpg";
import p6 from "@/assets/portraits/p6.jpg";
import p7 from "@/assets/portraits/p7.jpg";
import p8 from "@/assets/portraits/p8.jpg";
import type { Player } from "@/game/types";

const YOUNG = [p1, p5];
const ADULT = [p2, p3, p6, p7];
const VETERAN = [p4, p8];

function hash(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h;
}

/** Retrato en miniatura (estilo ilustrado) asignado de forma estable a cada jugador. */
export function portraitFor(player: Player): string {
  const pool = player.age <= 21 ? YOUNG : player.age >= 50 ? VETERAN : ADULT;
  return pool[hash(player.id) % pool.length]!;
}
