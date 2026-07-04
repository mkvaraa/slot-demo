"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { SlotGameDefinition, SymbolDefinition, SymbolId } from "@/engine/types";

interface GameContextValue {
  game: SlotGameDefinition;
  getSymbol: (id: SymbolId) => SymbolDefinition | undefined;
}

const GameContext = createContext<GameContextValue | null>(null);

interface GameProviderProps {
  game: SlotGameDefinition;
  children: ReactNode;
}

export function GameProvider({ game, children }: GameProviderProps) {
  const value = useMemo<GameContextValue>(() => {
    const symbolIndex = new Map(game.symbols.map((s) => [s.id, s]));
    return {
      game,
      getSymbol: (id) => symbolIndex.get(id),
    };
  }, [game]);

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
  const value = useContext(GameContext);
  if (!value) {
    throw new Error("useGame must be used within GameProvider");
  }
  return value;
}
