"use client";

import { useGame } from "@/context/GameContext";

interface BetControlProps {
  bet: number;
  onChange: (bet: number) => void;
  disabled: boolean;
}

const BET_STEP_DIVISOR = 5;

export function BetControl({ bet, onChange, disabled }: BetControlProps) {
  const { game } = useGame();
  const { minBet, maxBet, currency } = game.economy;
  const step = Math.max(1, Math.round((maxBet - minBet) / BET_STEP_DIVISOR));

  const decrement = () => onChange(Math.max(minBet, bet - step));
  const increment = () => onChange(Math.min(maxBet, bet + step));

  const buttonClass =
    "flex h-9 w-9 items-center justify-center rounded-md border border-gray-700 bg-gray-800 text-lg font-bold text-white transition-colors hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-40 sm:h-10 sm:w-10";

  return (
    <div className="flex items-center gap-2" aria-label="Bet control">
      <button
        type="button"
        onClick={decrement}
        disabled={disabled || bet <= minBet}
        className={buttonClass}
        aria-label="Decrease bet"
      >
        −
      </button>
      <div className="min-w-[5.5rem] rounded-md border border-yellow-500/30 bg-gray-900 px-3 py-1.5 text-center">
        <p className="text-[10px] uppercase tracking-wider text-gray-400">Bet</p>
        <p className="text-sm font-semibold text-yellow-300 sm:text-base">
          {bet} {currency}
        </p>
      </div>
      <button
        type="button"
        onClick={increment}
        disabled={disabled || bet >= maxBet}
        className={buttonClass}
        aria-label="Increase bet"
      >
        +
      </button>
    </div>
  );
}
