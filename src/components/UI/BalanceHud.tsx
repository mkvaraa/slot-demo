"use client";

import { useGame } from "@/context/GameContext";

interface BalanceHudProps {
  balance: number;
  totalWin: number;
}

export function BalanceHud({ balance, totalWin }: BalanceHudProps) {
  const { game } = useGame();
  const { currency } = game.economy;

  return (
    <div className="flex w-full max-w-md items-stretch justify-between gap-2 rounded-lg border border-gray-800 bg-gray-900/60 p-2 text-center sm:p-3">
      <div className="flex-1">
        <p className="text-[10px] uppercase tracking-wider text-gray-400 sm:text-xs">
          Balance
        </p>
        <p className="text-base font-semibold text-white sm:text-lg">
          {balance.toLocaleString()} {currency}
        </p>
      </div>
      <div className="w-px bg-gray-800" aria-hidden="true" />
      <div className="flex-1">
        <p className="text-[10px] uppercase tracking-wider text-gray-400 sm:text-xs">
          Last Win
        </p>
        <p
          className={`text-base font-semibold sm:text-lg ${
            totalWin > 0 ? "text-yellow-400" : "text-gray-500"
          }`}
        >
          {totalWin.toLocaleString()} {currency}
        </p>
      </div>
    </div>
  );
}
