import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { newGame, playRound } from "./engine";
import type { GameState, TrainingKey } from "./types";

const KEY = "interclubs-manager-26";

type Ctx = {
  state: GameState | null;
  start: (club: string, manager: string) => void;
  reset: () => void;
  next: () => void;
  setTraining: (playerId: string, key: TrainingKey) => void;
  setLineup: (ids: string[]) => void;
};

const GameContext = createContext<Ctx | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState(JSON.parse(raw) as GameState);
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

  const value = useMemo(
    () => ({ state, start, reset, next, setTraining, setLineup }),
    [state, start, reset, next, setTraining, setLineup],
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
