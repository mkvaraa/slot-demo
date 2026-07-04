"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import type { Board as BoardType, Position } from "@/engine/types";
import { getBoardColumns } from "@/engine/board";
import { useGame } from "@/context/GameContext";
import { ReelColumn } from "./ReelColumn";

interface BoardProps {
  board: BoardType;
  targetBoard: BoardType | null;
  spinKey: number;
  isSpinning: boolean;
  winPositions: Position[];
  onAnimationComplete: () => void;
}

export function Board({
  board,
  targetBoard,
  spinKey,
  isSpinning,
  winPositions,
  onAnimationComplete,
}: BoardProps) {
  const { game } = useGame();
  const landedColumnsRef = useRef(new Set<number>());

  useEffect(() => {
    landedColumnsRef.current = new Set();
  }, [spinKey]);

  const displayColumns = useMemo(() => getBoardColumns(board), [board]);
  const targetColumns = useMemo(
    () => (targetBoard ? getBoardColumns(targetBoard) : null),
    [targetBoard],
  );

  const handleLanded = useCallback(
    (columnIndex: number) => {
      landedColumnsRef.current.add(columnIndex);
      if (
        isSpinning &&
        targetColumns !== null &&
        landedColumnsRef.current.size === displayColumns.length
      ) {
        onAnimationComplete();
      }
    },
    [displayColumns.length, isSpinning, targetColumns, onAnimationComplete],
  );

  const columnCount = game.layout.cols;

  return (
    <div className="relative w-full max-w-[min(100%,22rem)] sm:max-w-md md:max-w-lg">
      <div className="rounded-2xl border border-yellow-500/20 bg-gradient-to-b from-gray-900 to-black p-2 shadow-[0_0_40px_rgba(250,204,21,0.08)] sm:p-3">
        <div className="mb-2 hidden text-center text-[10px] uppercase tracking-[0.35em] text-yellow-500/70 sm:block">
          {game.name}
        </div>

        <div className="flex gap-1 sm:gap-2">
          {Array.from({ length: columnCount }, (_, columnIndex) => (
            <ReelColumn
              key={`${spinKey}-${columnIndex}`}
              finalColumn={
                targetColumns
                  ? targetColumns[columnIndex]
                  : !isSpinning
                    ? displayColumns[columnIndex]
                    : null
              }
              columnIndex={columnIndex}
              spinKey={spinKey}
              shouldStop={targetColumns !== null}
              winLine={isSpinning ? [] : winPositions}
              onLanded={handleLanded}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
