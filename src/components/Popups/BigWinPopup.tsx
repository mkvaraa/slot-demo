"use client";

import { useGame } from "@/context/GameContext";
import { PopupShell } from "./PopupShell";

interface BigWinPopupProps {
  amount: number;
  onClose: () => void;
}

export function BigWinPopup({ amount, onClose }: BigWinPopupProps) {
  const { game } = useGame();

  return (
    <PopupShell
      title="BIG WIN!"
      description={
        <span className="text-2xl font-bold text-yellow-300 sm:text-3xl">
          {amount.toLocaleString()} {game.economy.currency}
        </span>
      }
      actionLabel="COLLECT"
      onClose={onClose}
    />
  );
}
