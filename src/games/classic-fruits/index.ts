import type { SlotGameDefinition } from "@/engine/types";
import { CLASSIC_FRUIT_SYMBOLS } from "./symbols";
import { CLASSIC_FRUIT_PAYLINES } from "./paylines";

export const CLASSIC_FRUITS_GAME: SlotGameDefinition = {
  id: "classic-fruits",
  name: "Classic Fruits",
  layout: { rows: 3, cols: 5 },
  symbols: CLASSIC_FRUIT_SYMBOLS,
  paylines: CLASSIC_FRUIT_PAYLINES,
  animation: {
    waitStripLength: 16,
    landStripLength: 24,
    waitScrollSpeedPxPerMs: 0.55,
    baseLandingDurationMs: 850,
    perColumnStaggerMs: 220,
  },
  economy: {
    startingBalance: 1000,
    minBet: 1,
    maxBet: 50,
    defaultBet: 5,
    currency: "CR",
  },
  freeSpins: {
    triggerScatterCount: 3,
    awardedSpins: 10,
  },
  assets: [],
};
