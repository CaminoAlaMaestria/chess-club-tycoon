import { createFileRoute } from "@tanstack/react-router";
import { TownMap } from "@/components/game/TownMap";

export const Route = createFileRoute("/pueblo")({
  head: () => ({
    meta: [
      { title: "El pueblo — Interclubs Manager 26" },
      {
        name: "description",
        content:
          "Pasea por el pueblo de tu club de ajedrez y entra en la sede, la taberna de ojeadores, la escuela juvenil, la academia de análisis y el pabellón de torneos.",
      },
      { property: "og:title", content: "El pueblo — Interclubs Manager 26" },
      {
        property: "og:description",
        content: "Mapa del pueblo: habla con el presidente, la ojeadora, los entrenadores y el árbitro para dirigir tu club.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <TownMap />,
});
