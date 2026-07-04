"use client";

import type { GambleSide } from "@/api/types";

interface GambleCardProps {
  side: GambleSide;
  isFlipped: boolean;
  isWinning: boolean;
  isPicked: boolean;
  disabled: boolean;
  onSelect: (side: GambleSide) => void;
}

const CARD_BACK_LABEL: Record<GambleSide, string> = {
  left: "L",
  right: "R",
};

export function GambleCard({
  side,
  isFlipped,
  isWinning,
  isPicked,
  disabled,
  onSelect,
}: GambleCardProps) {
  const highlightRing = isFlipped
    ? isWinning
      ? "ring-2 ring-green-400"
      : "ring-2 ring-red-500"
    : isPicked
      ? "ring-2 ring-yellow-300"
      : "ring-1 ring-white/10";

  return (
    <button
      type="button"
      onClick={() => onSelect(side)}
      disabled={disabled}
      aria-label={`Pick ${side} card`}
      aria-pressed={isPicked}
      className={`
        gamble-card-scene aspect-[3/4] w-full max-w-[8rem]
        rounded-xl transition-transform
        ${!disabled && !isFlipped ? "cursor-pointer hover:-translate-y-1" : ""}
        ${disabled && !isFlipped ? "cursor-not-allowed opacity-70" : ""}
        ${highlightRing}
      `}
    >
      <div className={`gamble-card ${isFlipped ? "is-flipped" : ""}`}>
        <div
          className={`gamble-card-face gamble-card-face-back
            border border-yellow-500/40 bg-gradient-to-br from-purple-800 via-indigo-900 to-black
            text-3xl font-black text-yellow-300 sm:text-4xl
          `}
        >
          {CARD_BACK_LABEL[side]}
        </div>
        <div
          className={`gamble-card-face gamble-card-face-front border
            text-4xl sm:text-5xl
            ${
              isWinning
                ? "border-green-400/60 bg-green-500/20 text-green-300"
                : "border-red-500/60 bg-red-500/20 text-red-300"
            }
          `}
        >
          {isWinning ? "💎" : "💀"}
        </div>
      </div>
    </button>
  );
}
