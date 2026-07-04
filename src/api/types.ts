import type { Board, Position, SymbolId } from "@/engine/types";

export interface SpinRequest {
  gameId: string;
  sessionId: string;
  bet: number;
}

export interface WinLinePayload {
  paylineId: string;
  symbolId: SymbolId;
  matchCount: number;
  positions: Position[];
  amount: number;
}

export interface SpinResponse {
  roundId: string;
  board: Board;
  winLines: WinLinePayload[];
  totalWin: number;
  balanceAfter: number;
  freeSpinsAwarded: number;
  gambleAvailable: boolean;
}

export type GambleSide = "left" | "right";

export interface DoubleRequest {
  gameId: string;
  sessionId: string;
  roundId: string;
  pick: GambleSide;
}

export interface DoubleResponse {
  roundId: string;
  won: boolean;
  winningSide: GambleSide;
  totalWin: number;
  balanceAfter: number;
  gambleAvailable: boolean;
}

export class BackendError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.code = code;
    this.name = "BackendError";
  }
}
