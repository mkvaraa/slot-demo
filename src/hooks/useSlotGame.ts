"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import type { Board, Position, SlotGameDefinition } from "@/engine/types";
import { createBackend } from "@/api/backend";
import type {
  DoubleResponse,
  GambleSide,
  SpinResponse,
  WinLinePayload,
} from "@/api/types";
import { BackendError } from "@/api/types";
import { useGame } from "@/context/GameContext";
import type { Popup } from "@/types/popup";

interface RoundDisplay {
  roundId: string;
  board: Board;
  winLines: WinLinePayload[];
  totalWin: number;
  gambleAvailable: boolean;
  freeSpinsAwarded: number;
}

export type GambleView =
  | { phase: "picking" }
  | { phase: "submitting"; pick: GambleSide }
  | {
      phase: "revealed";
      pick: GambleSide;
      winningSide: GambleSide;
      won: boolean;
      totalWin: number;
    };

interface GameState {
  bet: number;
  balance: number;
  displayed: RoundDisplay | null;
  pending: RoundDisplay | null;
  spinKey: number;
  requestStatus: "idle" | "spinning" | "doubling";
  error: string | null;
  popups: Popup[];
  gambleView: GambleView | null;
}

type Action =
  | { type: "SET_BET"; bet: number }
  | { type: "SPIN_REQUESTED" }
  | { type: "SPIN_RESULT"; result: SpinResponse }
  | { type: "ANIMATION_COMPLETED" }
  | { type: "GAMBLE_OPENED" }
  | { type: "GAMBLE_PICKED"; pick: GambleSide }
  | { type: "GAMBLE_RESOLVED"; result: DoubleResponse }
  | { type: "GAMBLE_RESET" }
  | { type: "GAMBLE_CLOSED" }
  | { type: "REQUEST_FAILED"; message: string }
  | { type: "CLEAR_ERROR" }
  | { type: "POPUP_DISMISSED" };

function createPlaceholderBoard(game: SlotGameDefinition): Board {
  const payingSymbols = game.symbols.filter((s) => !s.isScatter && !s.isWild);
  const pool = payingSymbols.length > 0 ? payingSymbols : game.symbols;

  return Array.from({ length: game.layout.rows }, (_, row) =>
    Array.from({ length: game.layout.cols }, (_, col) => {
      const index = (row * game.layout.cols + col) % pool.length;
      return pool[index].id;
    }),
  );
}

function toRoundDisplay(response: SpinResponse): RoundDisplay {
  return {
    roundId: response.roundId,
    board: response.board,
    winLines: response.winLines,
    totalWin: response.totalWin,
    gambleAvailable: response.gambleAvailable,
    freeSpinsAwarded: response.freeSpinsAwarded,
  };
}

function createInitialState(game: SlotGameDefinition): GameState {
  return {
    bet: game.economy.defaultBet,
    balance: game.economy.startingBalance,
    displayed: null,
    pending: null,
    spinKey: 0,
    requestStatus: "idle",
    error: null,
    popups: [],
    gambleView: null,
  };
}

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case "SET_BET":
      return { ...state, bet: action.bet };

    case "SPIN_REQUESTED":
      return {
        ...state,
        requestStatus: "spinning",
        error: null,
        displayed: null,
        pending: null,
        gambleView: null,
        spinKey: state.spinKey + 1,
      };

    case "SPIN_RESULT":
      return {
        ...state,
        requestStatus: "idle",
        balance: action.result.balanceAfter,
        pending: toRoundDisplay(action.result),
      };

    case "ANIMATION_COMPLETED": {
      if (!state.pending) return state;
      const popups: Popup[] = [];
      const { totalWin, freeSpinsAwarded } = state.pending;
      if (freeSpinsAwarded > 0) {
        popups.push({ type: "free-spins", awarded: freeSpinsAwarded });
      }
      if (totalWin > 0 && totalWin >= state.bet * 20) {
        popups.push({ type: "big-win", amount: totalWin });
      }
      return {
        ...state,
        displayed: state.pending,
        pending: null,
        popups: [...state.popups, ...popups],
      };
    }

    case "GAMBLE_OPENED":
      if (!state.displayed?.gambleAvailable) return state;
      return {
        ...state,
        error: null,
        gambleView: { phase: "picking" },
      };

    case "GAMBLE_PICKED":
      if (state.gambleView?.phase !== "picking") return state;
      return {
        ...state,
        requestStatus: "doubling",
        gambleView: { phase: "submitting", pick: action.pick },
      };

    case "GAMBLE_RESOLVED": {
      if (state.gambleView?.phase !== "submitting" || !state.displayed) {
        return state;
      }
      const { pick } = state.gambleView;
      const { result } = action;
      return {
        ...state,
        requestStatus: "idle",
        balance: result.balanceAfter,
        displayed: {
          ...state.displayed,
          totalWin: result.totalWin,
          winLines: result.won ? state.displayed.winLines : [],
          gambleAvailable: result.gambleAvailable,
        },
        gambleView: {
          phase: "revealed",
          pick,
          winningSide: result.winningSide,
          won: result.won,
          totalWin: result.totalWin,
        },
      };
    }

    case "GAMBLE_RESET":
      if (
        state.gambleView?.phase !== "revealed" ||
        !state.gambleView.won ||
        !state.displayed?.gambleAvailable
      ) {
        return state;
      }
      return { ...state, gambleView: { phase: "picking" } };

    case "GAMBLE_CLOSED":
      return { ...state, gambleView: null };

    case "REQUEST_FAILED":
      return {
        ...state,
        requestStatus: "idle",
        pending: null,
        gambleView: null,
        error: action.message,
      };

    case "CLEAR_ERROR":
      return { ...state, error: null };

    case "POPUP_DISMISSED":
      return { ...state, popups: state.popups.slice(1) };

    default:
      return state;
  }
}

function extractErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof BackendError) return error.message;
  if (error instanceof Error) return error.message;
  return fallback;
}

function createSessionId(): string {
  return `sess_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function useSlotGame() {
  const { game } = useGame();
  const backend = useMemo(() => createBackend(game), [game]);
  const [sessionId] = useState(createSessionId);
  const [state, dispatch] = useReducer(reducer, game, createInitialState);
  const [placeholderBoard] = useState(() => createPlaceholderBoard(game));

  const spinAbortRef = useRef<AbortController | null>(null);
  const doubleAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      spinAbortRef.current?.abort();
      doubleAbortRef.current?.abort();
    };
  }, []);

  const isBusy =
    state.requestStatus !== "idle" ||
    state.pending !== null ||
    state.gambleView !== null;
  const canSpin = !isBusy && state.balance >= state.bet;
  const canOpenGamble =
    !isBusy &&
    state.displayed?.gambleAvailable === true &&
    state.displayed.totalWin > 0;
  const canGambleAgain = state.displayed?.gambleAvailable === true;

  const activeBoard: Board = state.displayed?.board ?? placeholderBoard;
  const winPositions: Position[] = state.pending
    ? []
    : (state.displayed?.winLines.flatMap((line) => line.positions) ?? []);

  const handleSpin = useCallback(async () => {
    if (!canSpin) return;

    spinAbortRef.current?.abort();
    const controller = new AbortController();
    spinAbortRef.current = controller;

    dispatch({ type: "SPIN_REQUESTED" });

    try {
      const result = await backend.spin(
        { gameId: game.id, sessionId, bet: state.bet },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      dispatch({ type: "SPIN_RESULT", result });
    } catch (error) {
      if (controller.signal.aborted) return;
      dispatch({
        type: "REQUEST_FAILED",
        message: extractErrorMessage(
          error,
          "Failed to spin. Please try again.",
        ),
      });
    }
  }, [backend, canSpin, game.id, sessionId, state.bet]);

  const openGamble = useCallback(() => {
    if (!canOpenGamble) return;
    dispatch({ type: "GAMBLE_OPENED" });
  }, [canOpenGamble]);

  const pickGamble = useCallback(
    async (pick: GambleSide) => {
      if (state.gambleView?.phase !== "picking" || !state.displayed) return;

      doubleAbortRef.current?.abort();
      const controller = new AbortController();
      doubleAbortRef.current = controller;

      dispatch({ type: "GAMBLE_PICKED", pick });

      try {
        const result = await backend.double(
          {
            gameId: game.id,
            sessionId,
            roundId: state.displayed.roundId,
            pick,
          },
          controller.signal,
        );
        if (controller.signal.aborted) return;
        dispatch({ type: "GAMBLE_RESOLVED", result });
      } catch (error) {
        if (controller.signal.aborted) return;
        dispatch({
          type: "REQUEST_FAILED",
          message: extractErrorMessage(
            error,
            "Failed to double. Please try again.",
          ),
        });
      }
    },
    [backend, game.id, sessionId, state.displayed, state.gambleView],
  );

  const collectGamble = useCallback(() => {
    dispatch({ type: "GAMBLE_CLOSED" });
  }, []);

  const restartGamble = useCallback(() => {
    dispatch({ type: "GAMBLE_RESET" });
  }, []);

  const handleAnimationComplete = useCallback(() => {
    dispatch({ type: "ANIMATION_COMPLETED" });
  }, []);

  const setBet = useCallback((bet: number) => {
    dispatch({ type: "SET_BET", bet });
  }, []);

  const dismissPopup = useCallback(() => {
    dispatch({ type: "POPUP_DISMISSED" });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: "CLEAR_ERROR" });
  }, []);

  return {
    game,
    bet: state.bet,
    balance: state.balance,
    board: activeBoard,
    targetBoard: state.pending?.board ?? null,
    spinKey: state.spinKey,
    isSpinning: state.pending !== null,
    isRequesting: state.requestStatus !== "idle",
    error: state.error,
    winPositions,
    totalWin: state.displayed?.totalWin ?? 0,
    activePopup: state.popups[0] ?? null,
    gambleView: state.gambleView,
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
  };
}
