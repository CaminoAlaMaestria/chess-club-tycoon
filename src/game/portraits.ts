import p1 from "@/assets/portraits/p1.jpg";
import p2 from "@/assets/portraits/p2.jpg";
import p3 from "@/assets/portraits/p3.jpg";
import p4 from "@/assets/portraits/p4.jpg";
import p5 from "@/assets/portraits/p5.jpg";
import p6 from "@/assets/portraits/p6.jpg";
import p7 from "@/assets/portraits/p7.jpg";
import p8 from "@/assets/portraits/p8.jpg";
import p9 from "@/assets/portraits/p9.jpg";
import p10 from "@/assets/portraits/p10.jpg";
import p11 from "@/assets/portraits/p11.jpg";
import p12 from "@/assets/portraits/p12.jpg";
import p13 from "@/assets/portraits/p13.jpg";
import p14 from "@/assets/portraits/p14.jpg";
import p15 from "@/assets/portraits/p15.jpg";
import p16 from "@/assets/portraits/p16.jpg";
import type { Player } from "@/game/types";

const YOUNG_M = [p1, p9, p15];
const YOUNG_F = [p5, p16, p10];
const ADULT_M = [p3, p6, p9, p11];
const ADULT_F = [p2, p7, p10, p12];
const VETERAN_M = [p4, p8, p13];
const VETERAN_F = [p2, p7, p14];

function hash(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h;
}

function isFemale(name: string) {
  const first = (name.split(" ")[0] ?? "").toLowerCase();
  return /(a|ia|ne|elle|ina)$/.test(first);
}


/** Retrato en miniatura (estilo ilustrado) asignado de forma estable a cada jugador. */
export function portraitFor(player: Player): string {
  const f = isFemale(player.name);
  const pool =
    player.age <= 21 ? (f ? YOUNG_F : YOUNG_M) : player.age >= 50 ? (f ? VETERAN_F : VETERAN_M) : f ? ADULT_F : ADULT_M;
  return pool[hash(player.id) % pool.length]!;
}
