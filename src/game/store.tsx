import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { MAX_SQUAD, MIN_SQUAD, makeFreeAgents, newGame, playRound, playerValue } from "./engine";
import type { GameState, TrainingKey } from "./types";

const KEY = "interclubs-manager-26";

type Ctx = {
  state: GameState | null;
  start: (club: string, manager: string) => void;
  reset: () => void;
  next: () => void;
  setTraining: (playerId: string, key: TrainingKey) => void;
  setLineup: (ids: string[]) => void;
  signPlayer: (playerId: string) => { ok: boolean; message: string };
  sellPlayer: (playerId: string) => { ok: boolean; message: string };
};

const GameContext = createContext<Ctx | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const loaded = JSON.parse(raw) as GameState;
        // partidas guardadas antes del mercado de fichajes
        if (!loaded.market) loaded.market = makeFreeAgents(8, 56);
        setState(loaded);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (state) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  const start = useCallback((club: string, manager: string) => setState(newGame(club, manager)), []);
  const reset = useCallback(() => {
    localStorage.removeItem(KEY);
    setState(null);
  }, []);
  const next = useCallback(() => setState((s) => (s ? playRound(s) : s)), []);
  const setTraining = useCallback(
    (playerId: string, key: TrainingKey) =>
      setState((s) => (s ? { ...s, training: { ...s.training, [playerId]: key } } : s)),
    [],
  );
  const setLineup = useCallback((ids: string[]) => setState((s) => (s ? { ...s, lineup: ids } : s)), []);

  const signPlayer = useCallback(
    (playerId: string) => {
      if (!state) return { ok: false, message: "No hay partida en curso." };
      const club = state.teams.find((t) => t.isUser);
      const player = state.market.find((p) => p.id === playerId);
      if (!club || !player) return { ok: false, message: "Ese jugador ya no está disponible." };
      const price = playerValue(player);
      if (club.players.length >= MAX_SQUAD)
        return { ok: false, message: `La plantilla está llena (máx. ${MAX_SQUAD}).` };
      if (club.budget < price) return { ok: false, message: "Presupuesto insuficiente para este fichaje." };

      setState((s) =>
        s
          ? {
              ...s,
              teams: s.teams.map((t) =>
                t.isUser ? { ...t, budget: t.budget - price, players: [...t.players, player] } : t,
              ),
              market: s.market.filter((p) => p.id !== playerId),
              training: { ...s.training, [player.id]: "medioJuego" as const },
              news: [
                `Fichaje: ${player.name} (Elo ${player.elo}) llega por ${price.toLocaleString("es-ES")} €.`,
                ...s.news,
              ].slice(0, 25),
            }
          : s,
      );
      return { ok: true, message: `${player.name} firma por ${price.toLocaleString("es-ES")} €.` };
    },
    [state],
  );

  const sellPlayer = useCallback(
    (playerId: string) => {
      if (!state) return { ok: false, message: "No hay partida en curso." };
      const club = state.teams.find((t) => t.isUser);
      const player = club?.players.find((p) => p.id === playerId);
      if (!club || !player) return { ok: false, message: "Ese jugador ya no está en tu plantilla." };
      if (club.players.length <= MIN_SQUAD)
        return { ok: false, message: `Necesitas al menos ${MIN_SQUAD} jugadores en plantilla.` };
      const fee = Math.round(playerValue(player) * 0.7);

      setState((s) =>
        s
          ? {
              ...s,
              teams: s.teams.map((t) =>
                t.isUser
                  ? { ...t, budget: t.budget + fee, players: t.players.filter((p) => p.id !== playerId) }
                  : t,
              ),
              lineup: s.lineup.filter((id) => id !== playerId),
              market: [player, ...s.market].slice(0, 12),
              news: [`Venta: ${player.name} deja el club por ${fee.toLocaleString("es-ES")} €.`, ...s.news].slice(0, 25),
            }
          : s,
      );
      return { ok: true, message: `${player.name} vendido por ${fee.toLocaleString("es-ES")} €.` };
    },
    [state],
  );

  const value = useMemo(
    () => ({ state, start, reset, next, setTraining, setLineup, signPlayer, sellPlayer }),
    [state, start, reset, next, setTraining, setLineup, signPlayer, sellPlayer],
  );
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame debe usarse dentro de GameProvider");
  return ctx;
}

export function useUserTeam() {
  const { state } = useGame();
  return state?.teams.find((t) => t.isUser) ?? null;
}
