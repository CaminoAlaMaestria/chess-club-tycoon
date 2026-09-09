import p1 from "@/assets/portraits/p1.jpg";
import p2 from "@/assets/portraits/p2.jpg";
import p3 from "@/assets/portraits/p3.jpg";
import p4 from "@/assets/portraits/p4.jpg";
import p5 from "@/assets/portraits/p5.jpg";
import p6 from "@/assets/portraits/p6.jpg";
import p7 from "@/assets/portraits/p7.jpg";
import p8 from "@/assets/portraits/p8.jpg";
import type { Player } from "@/game/types";

const YOUNG_M = [p1];
const YOUNG_F = [p5];
const ADULT_M = [p3, p6];
const ADULT_F = [p2, p7];
const VETERAN_M = [p4, p8];
const VETERAN_F = [p2, p7];

function hash(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h;
}

function isFemale(name: string) {
  const first = name.split(" ")[0] ?? "";
  return /(a|ia|ne|el)$/i.test(first) && !/(ka|sha|ba|ra\b)$/i.test("");
}

/** Retrato en miniatura (estilo ilustrado) asignado de forma estable a cada jugador. */
export function portraitFor(player: Player): string {
  const f = isFemale(player.name);
  const pool =
    player.age <= 21 ? (f ? YOUNG_F : YOUNG_M) : player.age >= 50 ? (f ? VETERAN_F : VETERAN_M) : f ? ADULT_F : ADULT_M;
  return pool[hash(player.id) % pool.length]!;
}

