import type { SlotGameDefinition, SymbolDefinition } from "@/engine/types";
import { generateBoard } from "@/engine/board";
import { evaluateBoard } from "@/engine/paylines";
import { createRng, pickInt, pickOne, type Rng } from "@/engine/rng";
import type { SlotBackend } from "./backend";
import {
  BackendError,
  type DoubleRequest,
  type DoubleResponse,
  type GambleSide,
  type SpinRequest,
  type SpinResponse,
} from "./types";

interface MockSessionState {
  balance: number;
  lastRoundWin: number;
  lastRoundId: string | null;
  gambleConsumed: boolean;
}

interface MockConfig {
  spinLatencyMs: number;
  doubleLatencyMs: number;
  errorRate: number;
  forcedWinRate: number;
}

const DEFAULT_MOCK_CONFIG: MockConfig = {
  spinLatencyMs: 900,
  doubleLatencyMs: 700,
  errorRate: 0.1,
  forcedWinRate: 0.55,
};

const sessionRegistry = new Map<string, MockSessionState>();

function getSession(gameDef: SlotGameDefinition, sessionId: string) {
  const existing = sessionRegistry.get(sessionId);
  if (existing) return existing;

  const created: MockSessionState = {
    balance: gameDef.economy.startingBalance,
    lastRoundWin: 0,
    lastRoundId: null,
    gambleConsumed: true,
  };
  sessionRegistry.set(sessionId, created);
  return created;
}

function generateRoundId(rng: Rng): string {
  return `round_${Date.now().toString(36)}_${pickInt(rng, 1_000_000).toString(36)}`;
}

function plantWinningLine(
  board: string[][],
  gameDef: SlotGameDefinition,
  rng: Rng,
): void {
  const payingSymbols = gameDef.symbols.filter(
    (s) => !s.isScatter && !s.isWild,
  );
  if (payingSymbols.length === 0 || gameDef.paylines.length === 0) return;

  const line = pickOne(rng, gameDef.paylines);
  const symbol = pickOne(rng, payingSymbols);
  const matchCount = 3 + pickInt(rng, line.positions.length - 2);

  for (let i = 0; i < matchCount; i++) {
    const pos = line.positions[i];
    board[pos.row][pos.col] = symbol.id;
  }

  if (matchCount < line.positions.length) {
    const nextPos = line.positions[matchCount];
    const differentSymbol =
      payingSymbols.find((s) => s.id !== symbol.id) ?? symbol;
    board[nextPos.row][nextPos.col] = differentSymbol.id;
  }
}

function plantScatters(
  board: string[][],
  scatterSymbol: SymbolDefinition,
  count: number,
  gameDef: SlotGameDefinition,
  rng: Rng,
): void {
  const { rows, cols } = gameDef.layout;
  const placed = new Set<string>();

  while (placed.size < count) {
    const row = pickInt(rng, rows);
    const col = pickInt(rng, cols);
    const key = `${row}:${col}`;
    if (placed.has(key)) continue;
    placed.add(key);
    board[row][col] = scatterSymbol.id;
  }
}

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new BackendError("aborted", "Request aborted"));
      return;
    }
    const timeoutId = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timeoutId);
      reject(new BackendError("aborted", "Request aborted"));
    };
    signal?.addEventListener("abort", onAbort);
  });
}

export function createMockBackend(
  gameDef: SlotGameDefinition,
  config: MockConfig = DEFAULT_MOCK_CONFIG,
): SlotBackend {
  const rng = createRng();

  const spin = async (
    request: SpinRequest,
    signal?: AbortSignal,
  ): Promise<SpinResponse> => {
    await delay(config.spinLatencyMs, signal);

    if (rng() < config.errorRate) {
      throw new BackendError("timeout", "Connection timeout. Please try again.");
    }

    const session = getSession(gameDef, request.sessionId);

    if (request.bet < gameDef.economy.minBet || request.bet > gameDef.economy.maxBet) {
      throw new BackendError("invalid_bet", "Invalid bet amount.");
    }
    if (session.balance < request.bet) {
      throw new BackendError("insufficient_funds", "Insufficient balance.");
    }

    session.balance -= request.bet;

    const board = generateBoard(gameDef, rng);
    if (rng() < config.forcedWinRate) {
      plantWinningLine(board, gameDef, rng);
    }

    const scatterSymbol = gameDef.symbols.find((s) => s.isScatter);
    const shouldTriggerFreeSpins =
      scatterSymbol && rng() < 0.15;
    if (scatterSymbol && shouldTriggerFreeSpins) {
      plantScatters(
        board,
        scatterSymbol,
        gameDef.freeSpins.triggerScatterCount,
        gameDef,
        rng,
      );
    }

    const evaluation = evaluateBoard(board, gameDef, request.bet);
    session.balance += evaluation.totalWin;

    const freeSpinsAwarded =
      scatterSymbol && evaluation.scatterCount >= gameDef.freeSpins.triggerScatterCount
        ? gameDef.freeSpins.awardedSpins
        : 0;

    const roundId = generateRoundId(rng);
    session.lastRoundId = roundId;
    session.lastRoundWin = evaluation.totalWin;
    session.gambleConsumed = evaluation.totalWin === 0;

    return {
      roundId,
      board,
      winLines: evaluation.winLines,
      totalWin: evaluation.totalWin,
      balanceAfter: session.balance,
      freeSpinsAwarded,
      gambleAvailable: evaluation.totalWin > 0,
    };
  };

  const double = async (
    request: DoubleRequest,
    signal?: AbortSignal,
  ): Promise<DoubleResponse> => {
    await delay(config.doubleLatencyMs, signal);

    if (rng() < config.errorRate) {
      throw new BackendError("timeout", "Connection timeout. Please try again.");
    }

    const session = getSession(gameDef, request.sessionId);

    if (session.lastRoundId !== request.roundId) {
      throw new BackendError("invalid_round", "Round no longer available.");
    }
    if (session.gambleConsumed || session.lastRoundWin <= 0) {
      throw new BackendError("no_gamble", "No pending gamble for this round.");
    }

    const stake = session.lastRoundWin;
    const winningSide: GambleSide = rng() < 0.5 ? "left" : "right";
    const won = request.pick === winningSide;

    if (won) {
      session.balance += stake;
      session.lastRoundWin = stake * 2;
      session.gambleConsumed = false;
    } else {
      session.balance -= stake;
      session.lastRoundWin = 0;
      session.gambleConsumed = true;
    }

    return {
      roundId: request.roundId,
      won,
      winningSide,
      totalWin: session.lastRoundWin,
      balanceAfter: session.balance,
      gambleAvailable: won,
    };
  };

  return { spin, double };
}
