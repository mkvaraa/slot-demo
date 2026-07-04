import type { CSSProperties } from "react";
import type { SymbolId } from "@/engine/types";
import { useGame } from "@/context/GameContext";

interface CellProps {
  symbolId: SymbolId;
  isWinning: boolean;
  heightPx?: number;
  fill?: boolean;
}

export function Cell({ symbolId, isWinning, heightPx, fill }: CellProps) {
  const { getSymbol } = useGame();
  const symbol = getSymbol(symbolId);

  const style: CSSProperties = {};
  if (heightPx !== undefined) style.height = heightPx;

  return (
    <div
      className={`
        flex items-center justify-center
        border-b border-gray-800/80 last:border-b-0
        text-xl sm:text-2xl md:text-3xl
        transition-colors duration-150
        ${fill ? "flex-1 min-h-0" : ""}
        ${
          isWinning
            ? "reel-win-cell scale-105 bg-yellow-400/30 text-yellow-100"
            : "bg-gray-900"
        }
      `}
      style={style}
      aria-label={symbol?.label ?? symbolId}
    >
      {symbol?.display ?? symbolId}
    </div>
  );
}
