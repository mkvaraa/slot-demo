"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Position, SymbolId } from "@/engine/types";
import { createRng, pickWeighted } from "@/engine/rng";
import { useGame } from "@/context/GameContext";
import { Cell } from "./Cell";

const VISIBLE_ROWS_DEFAULT = 3;

type ReelPhase = "idle" | "waiting" | "landing";

interface ReelColumnProps {
  finalColumn: SymbolId[] | null;
  columnIndex: number;
  spinKey: number;
  shouldStop: boolean;
  winLine: Position[];
  onLanded: (columnIndex: number) => void;
}

function buildRandomStrip(
  length: number,
  symbolPool: readonly { id: SymbolId; weight?: number }[],
): SymbolId[] {
  const rng = createRng();
  return Array.from({ length }, () => pickWeighted(rng, symbolPool).id);
}

export function ReelColumn({
  finalColumn,
  columnIndex,
  spinKey,
  shouldStop,
  winLine,
  onLanded,
}: ReelColumnProps) {
  const { game } = useGame();
  const { animation, layout } = game;
  const visibleRows = layout.rows || VISIBLE_ROWS_DEFAULT;

  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const offsetRef = useRef(0);
  const landingStartedRef = useRef(false);

  const [cellSize, setCellSize] = useState(0);
  const [phase, setPhase] = useState<ReelPhase>(() =>
    spinKey === 0 ? "idle" : "waiting",
  );
  const [offset, setOffset] = useState(0);
  const [transition, setTransition] = useState("none");

  const waitStrip = useMemo(
    () =>
      spinKey > 0
        ? buildRandomStrip(animation.waitStripLength, game.symbols)
        : [],
    [spinKey, animation.waitStripLength, game.symbols],
  );

  const landStrip = useMemo(() => {
    if (!finalColumn) return [];
    const random = buildRandomStrip(animation.landStripLength, game.symbols);
    return [...random, ...finalColumn];
  }, [finalColumn, animation.landStripLength, game.symbols]);

  const activeStrip = phase === "landing" ? landStrip : waitStrip;
  const finalOffset =
    landStrip.length > 0 ? (landStrip.length - visibleRows) * cellSize : 0;
  const landingDuration =
    animation.baseLandingDurationMs + columnIndex * animation.perColumnStaggerMs;

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateSize = () => setCellSize(container.offsetWidth);
    updateSize();

    const observer = new ResizeObserver(updateSize);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (phase !== "waiting" || cellSize === 0 || waitStrip.length === 0) {
      return;
    }

    let lastTime = performance.now();
    const loopHeight = waitStrip.length * cellSize;

    const tick = (now: number) => {
      const delta = now - lastTime;
      lastTime = now;
      const nextOffset =
        (offsetRef.current + delta * animation.waitScrollSpeedPxPerMs) %
        loopHeight;
      offsetRef.current = nextOffset;
      setOffset(nextOffset);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [phase, cellSize, waitStrip, animation.waitScrollSpeedPxPerMs]);

  useEffect(() => {
    if (
      !shouldStop ||
      !finalColumn ||
      phase !== "waiting" ||
      cellSize === 0 ||
      landingStartedRef.current
    ) {
      return;
    }

    landingStartedRef.current = true;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }

    const startTimer = window.setTimeout(() => {
      setPhase("landing");
      offsetRef.current = 0;
      setOffset(0);
      setTransition("none");

      window.requestAnimationFrame(() => {
        setTransition(
          `transform ${landingDuration}ms cubic-bezier(0.08, 0.82, 0.22, 1)`,
        );
        offsetRef.current = finalOffset;
        setOffset(finalOffset);
      });
    }, 16);

    return () => window.clearTimeout(startTimer);
  }, [shouldStop, finalColumn, phase, cellSize, finalOffset, landingDuration]);

  const handleTransitionEnd = () => {
    if (phase !== "landing" || !finalColumn) return;
    setPhase("idle");
    offsetRef.current = 0;
    setOffset(0);
    setTransition("none");
    onLanded(columnIndex);
  };

  const isWinningRow = (rowIndex: number) =>
    winLine.some((p) => p.row === rowIndex && p.col === columnIndex);

  if (phase === "idle" && finalColumn) {
    return (
      <div
        ref={containerRef}
        className="relative aspect-[1/3] min-w-0 flex-1 overflow-hidden rounded-md border border-gray-700 bg-gray-900 shadow-inner"
      >
        <div className="absolute inset-0 flex flex-col">
          {finalColumn.map((symbolId, rowIndex) => (
            <Cell
              key={rowIndex}
              symbolId={symbolId}
              isWinning={isWinningRow(rowIndex)}
              fill
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative aspect-[1/3] min-w-0 flex-1 overflow-hidden rounded-md border border-gray-700 bg-gray-900 shadow-inner"
    >
      {phase === "waiting" && (
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-black/30 via-transparent to-black/30" />
      )}

      <div
        className={phase === "waiting" ? "will-change-transform" : ""}
        style={{
          transform: `translate3d(0, ${-offset}px, 0)`,
          transition,
        }}
        onTransitionEnd={handleTransitionEnd}
      >
        {activeStrip.map((symbolId, index) => (
          <Cell
            key={`${spinKey}-${index}`}
            symbolId={symbolId}
            isWinning={false}
            heightPx={cellSize || undefined}
          />
        ))}
      </div>
    </div>
  );
}
