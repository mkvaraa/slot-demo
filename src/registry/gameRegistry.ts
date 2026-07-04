import type { SlotGameDefinition } from "@/engine/types";
import { CLASSIC_FRUITS_GAME } from "@/games/classic-fruits";

const GAMES: SlotGameDefinition[] = [CLASSIC_FRUITS_GAME];

const gameById = new Map(GAMES.map((game) => [game.id, game]));

export const DEFAULT_GAME_ID = CLASSIC_FRUITS_GAME.id;

export function listGames(): SlotGameDefinition[] {
  return GAMES;
}

export function getGameById(id: string): SlotGameDefinition {
  const game = gameById.get(id);
  if (!game) {
    throw new Error(`Unknown game id: ${id}`);
  }
  return game;
}
