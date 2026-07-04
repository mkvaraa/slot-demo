export type SymbolId = string;

export interface SymbolDefinition {
  id: SymbolId;
  label: string;
  display: string;
  assetUrl?: string;
  payout: number;
  weight?: number;
  isWild?: boolean;
  isScatter?: boolean;
}

export interface Position {
  row: number;
  col: number;
}

export interface Payline {
  id: string;
  positions: Position[];
}

export interface LayoutConfig {
  rows: number;
  cols: number;
}

export interface AnimationConfig {
  waitStripLength: number;
  landStripLength: number;
  waitScrollSpeedPxPerMs: number;
  baseLandingDurationMs: number;
  perColumnStaggerMs: number;
}

export interface EconomyConfig {
  startingBalance: number;
  minBet: number;
  maxBet: number;
  defaultBet: number;
  currency: string;
}

export interface FreeSpinsConfig {
  triggerScatterCount: number;
  awardedSpins: number;
}

export interface SlotGameDefinition {
  id: string;
  name: string;
  layout: LayoutConfig;
  symbols: SymbolDefinition[];
  paylines: Payline[];
  animation: AnimationConfig;
  economy: EconomyConfig;
  freeSpins: FreeSpinsConfig;
  assets: string[];
}

export type Board = SymbolId[][];
