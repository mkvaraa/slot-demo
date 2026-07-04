"use client";

import { useMemo } from "react";
import { getGameById } from "@/registry/gameRegistry";
import { GameProvider } from "@/context/GameContext";
import { useAssetPreload } from "@/hooks/useAssetPreload";
import { useSlotGame } from "@/hooks/useSlotGame";
import { Board } from "@/components/Board/Board";
import { SpinButton } from "@/components/Controls/SpinButton";
import { DoubleButton } from "@/components/Controls/DoubleButton";
import { BetControl } from "@/components/Controls/BetControl";
import { BalanceHud } from "@/components/UI/BalanceHud";
import { Loader } from "@/components/UI/Loader";
import { ErrorMessage } from "@/components/UI/ErrorMessage";
import { PopupManager } from "@/components/Popups/PopupManager";
import { GamblePickerModal } from "@/components/Gamble/GamblePickerModal";

interface SlotGameProps {
  gameId: string;
}

export function SlotGame({ gameId }: SlotGameProps) {
  const game = useMemo(() => getGameById(gameId), [gameId]);

  return (
    <GameProvider game={game}>
      <SlotGameInner />
    </GameProvider>
  );
}

function SlotGameInner() {
  const {
    game,
    bet,
    balance,
    board,
    targetBoard,
    spinKey,
    isSpinning,
    isRequesting,
    error,
    winPositions,
    totalWin,
    activePopup,
    gambleView,
    canSpin,
    canOpenGamble,
    canGambleAgain,
    handleSpin,
    openGamble,
    pickGamble,
    collectGamble,
    restartGamble,
    handleAnimationComplete,
    setBet,
    dismissPopup,
    clearError,
  } = useSlotGame();

  const { isReady: assetsReady, error: assetError } = useAssetPreload(
    game.assets,
  );

  if (!assetsReady) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gray-950 px-4 text-white">
        {assetError ? (
          <ErrorMessage
            message={assetError}
            onRetry={() => window.location.reload()}
          />
        ) : (
          <Loader label="Loading game assets..." />
        )}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-950 px-4 py-6 text-white sm:gap-6 sm:px-6 md:py-10">
      <header className="text-center">
        <h1 className="text-2xl font-bold sm:text-3xl md:text-4xl">
          {game.name}
        </h1>
        <p className="mt-1 text-sm text-gray-400 sm:text-base">
          {game.layout.rows}×{game.layout.cols} slot • {game.paylines.length} paylines
        </p>
      </header>

      <main className="flex w-full max-w-lg flex-col items-center gap-4 sm:gap-6">
        <BalanceHud balance={balance} totalWin={totalWin} />

        <Board
          board={board}
          targetBoard={targetBoard}
          spinKey={spinKey}
          isSpinning={isSpinning}
          winPositions={winPositions}
          onAnimationComplete={handleAnimationComplete}
        />

        {error && (
          <ErrorMessage
            message={error}
            onRetry={() => {
              clearError();
              void handleSpin();
            }}
          />
        )}

        <div className="flex w-full flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <BetControl
            bet={bet}
            onChange={setBet}
            disabled={isSpinning || isRequesting}
          />
          <div className="flex w-full max-w-xs flex-col items-stretch gap-3 sm:w-auto sm:flex-row">
            <SpinButton
              onClick={handleSpin}
              disabled={!canSpin}
              loading={isRequesting && gambleView === null}
            />
            {canOpenGamble && (
              <DoubleButton
                onClick={openGamble}
                disabled={!canOpenGamble}
                loading={false}
              />
            )}
          </div>
        </div>
      </main>

      <PopupManager popup={activePopup} onDismiss={dismissPopup} />

      <GamblePickerModal
        view={gambleView}
        currentWin={totalWin}
        onPick={pickGamble}
        onCollect={collectGamble}
        onGambleAgain={restartGamble}
        canGambleAgain={canGambleAgain}
      />
    </div>
  );
}
