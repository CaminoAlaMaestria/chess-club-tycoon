import { useState } from "react";
import { useGame } from "@/game/store";

export function NewGameScreen() {
  const { start } = useGame();
  const [club, setClub] = useState("Torre de Marfil");
  const [manager, setManager] = useState("");

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="panel w-full max-w-lg p-8">
        <div className="checker-strip mb-6 h-1.5 w-24 rounded-full opacity-80" />
        <h1 className="font-display text-5xl leading-none brass-text">INTERCLUBS MANAGER 26</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Dirige un club de ajedrez: ficha talento, diseña entrenamientos por rasgo y pelea la liga
          interclubs a cuatro tableros.
        </p>

        <label className="mt-6 block text-xs uppercase tracking-widest text-muted-foreground">Nombre del club</label>
        <input
          value={club}
          onChange={(e) => setClub(e.target.value)}
          className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary"
        />
        <label className="mt-4 block text-xs uppercase tracking-widest text-muted-foreground">Tu nombre</label>
        <input
          value={manager}
          onChange={(e) => setManager(e.target.value)}
          placeholder="Manager"
          className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary"
        />

        <button
          onClick={() => start(club.trim() || "Torre de Marfil", manager.trim() || "Manager")}
          className="mt-6 w-full rounded-md bg-primary px-4 py-2.5 font-display text-xl tracking-wide text-primary-foreground transition-transform hover:scale-[1.01]"
        >
          EMPEZAR TEMPORADA 2026
        </button>
      </div>
    </div>
  );
}
