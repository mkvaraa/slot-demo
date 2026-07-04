import type { Board, SlotGameDefinition, SymbolId } from "./types";
import { pickWeighted, type Rng } from "./rng";

export function getSymbolAt(
  board: Board,
  row: number,
  col: number,
): SymbolId | undefined {
  return board[row]?.[col];
}

export function generateBoard(def: SlotGameDefinition, rng: Rng): Board {
  const { rows, cols } = def.layout;

  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => pickWeighted(rng, def.symbols).id),
  );
}

export function getBoardColumns(board: Board): SymbolId[][] {
  const columnCount = board[0]?.length ?? 0;

  return Array.from({ length: columnCount }, (_, columnIndex) =>
    board.map((row) => row[columnIndex]),
  );
}
