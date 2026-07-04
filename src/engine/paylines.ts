import type {
  Board,
  Payline,
  Position,
  SlotGameDefinition,
  SymbolDefinition,
  SymbolId,
} from "./types";
import { getSymbolAt } from "./board";

const MIN_MATCH = 3;

export interface WinLine {
  paylineId: string;
  symbolId: SymbolId;
  matchCount: number;
  positions: Position[];
  amount: number;
}

export interface EvaluationResult {
  winLines: WinLine[];
  totalWin: number;
  scatterCount: number;
}

function indexSymbols(
  symbols: readonly SymbolDefinition[],
): Map<SymbolId, SymbolDefinition> {
  return new Map(symbols.map((symbol) => [symbol.id, symbol]));
}

function evaluatePayline(
  board: Board,
  payline: Payline,
  symbols: Map<SymbolId, SymbolDefinition>,
  bet: number,
): WinLine | null {
  const anchorPos = payline.positions[0];
  const anchorId = getSymbolAt(board, anchorPos.row, anchorPos.col);
  const anchorSymbol = anchorId ? symbols.get(anchorId) : undefined;

  if (!anchorSymbol || anchorSymbol.isScatter || anchorSymbol.isWild) {
    return null;
  }

  let matchCount = 1;
  for (let i = 1; i < payline.positions.length; i++) {
    const pos = payline.positions[i];
    const cellId = getSymbolAt(board, pos.row, pos.col);
    const cellSymbol = cellId ? symbols.get(cellId) : undefined;

    if (!cellSymbol || cellSymbol.isScatter) {
      break;
    }

    const matches = cellId === anchorSymbol.id || cellSymbol.isWild;
    if (!matches) {
      break;
    }

    matchCount++;
  }

  if (matchCount < MIN_MATCH) {
    return null;
  }

  return {
    paylineId: payline.id,
    symbolId: anchorSymbol.id,
    matchCount,
    positions: payline.positions.slice(0, matchCount),
    amount: anchorSymbol.payout * matchCount * bet,
  };
}

export function evaluateBoard(
  board: Board,
  def: SlotGameDefinition,
  bet: number,
): EvaluationResult {
  const symbols = indexSymbols(def.symbols);
  const scatterIds = new Set(
    def.symbols.filter((s) => s.isScatter).map((s) => s.id),
  );

  const winLines: WinLine[] = [];
  let totalWin = 0;

  for (const payline of def.paylines) {
    const win = evaluatePayline(board, payline, symbols, bet);
    if (win) {
      winLines.push(win);
      totalWin += win.amount;
    }
  }

  let scatterCount = 0;
  for (const row of board) {
    for (const cell of row) {
      if (scatterIds.has(cell)) {
        scatterCount++;
      }
    }
  }

  return { winLines, totalWin, scatterCount };
}
