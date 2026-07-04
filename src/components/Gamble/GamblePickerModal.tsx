"use client";

import type { GambleSide } from "@/api/types";
import { useGame } from "@/context/GameContext";
import { ActionButton } from "@/components/Controls/ActionButton";
import type { GambleView } from "@/hooks/useSlotGame";
import { GambleCard } from "./GambleCard";

interface GamblePickerModalProps {
  view: GambleView | null;
  currentWin: number;
  onPick: (side: GambleSide) => void;
  onCollect: () => void;
  onGambleAgain: () => void;
  canGambleAgain: boolean;
}

const SIDES: readonly GambleSide[] = ["left", "right"];

export function GamblePickerModal({
  view,
  currentWin,
  onPick,
  onCollect,
  onGambleAgain,
  canGambleAgain,
}: GamblePickerModalProps) {
  const { game } = useGame();

  if (!view) return null;

  const currency = game.economy.currency;
  const isSubmitting = view.phase === "submitting";
  const isRevealed = view.phase === "revealed";
  const pickedSide = view.phase !== "picking" ? view.pick : null;
  const winningSide = isRevealed ? view.winningSide : null;

  const title = !isRevealed
    ? "PICK A CARD"
    : view.won
      ? "DOUBLED!"
      : "NO LUCK";
  const titleClass = !isRevealed
    ? "text-yellow-300"
    : view.won
      ? "text-green-400"
      : "text-red-400";

  const subtitle = !isRevealed
    ? `Risk ${currentWin.toLocaleString()} ${currency} for ${(currentWin * 2).toLocaleString()} ${currency}`
    : view.won
      ? `You now have ${view.totalWin.toLocaleString()} ${currency}`
      : `Lost ${currentWin.toLocaleString()} ${currency}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-md rounded-xl border border-yellow-500/20 bg-gray-900 p-6 text-center shadow-2xl sm:p-8">
        <h2 className={`text-xl font-bold sm:text-2xl ${titleClass}`}>
          {title}
        </h2>
        <p className="mt-2 text-sm text-gray-300 sm:text-base">{subtitle}</p>

        <div className="mt-6 flex items-center justify-center gap-4 sm:gap-6">
          {SIDES.map((side) => (
            <GambleCard
              key={side}
              side={side}
              isFlipped={isRevealed}
              isWinning={isRevealed && winningSide === side}
              isPicked={pickedSide === side}
              disabled={view.phase !== "picking"}
              onSelect={onPick}
            />
          ))}
        </div>

        {isSubmitting && (
          <p className="mt-6 text-xs uppercase tracking-widest text-gray-400">
            Revealing…
          </p>
        )}

        {isRevealed && (
          <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <ActionButton onClick={onCollect} variant="primary">
              COLLECT
            </ActionButton>
            {view.won && canGambleAgain && (
              <ActionButton onClick={onGambleAgain} variant="secondary">
                DOUBLE AGAIN
              </ActionButton>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
