"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";

export type LatticeStatus = "working" | "done" | "error";
export type LatticePattern = "orbit" | "pulse" | "wave" | "rain";
export type LatticeShape = "round" | "square";

export interface LatticeLoaderProps {
  status?: LatticeStatus;
  label?: string;
  doneLabel?: string;
  errorLabel?: string;
  pattern?: LatticePattern;
  grid?: number;
  shape?: LatticeShape;
  color?: string;
  doneColor?: string;
  errorColor?: string;
  cellSize?: number;
  gap?: number;
  fontSize?: number;
  step?: number;
  idleOpacity?: number;
  glow?: boolean;
  glowColor?: string;
  showTimer?: boolean;
  className?: string;
}

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getOrbitPath(grid: number): number[] {
  if (grid <= 1) return [0];
  const path: number[] = [];
  for (let c = 0; c < grid; c++) path.push(c);
  for (let r = 1; r < grid; r++) path.push(r * grid + (grid - 1));
  for (let c = grid - 2; c >= 0; c--) path.push((grid - 1) * grid + c);
  for (let r = grid - 2; r >= 1; r--) path.push(r * grid);
  return path;
}

function getDoneCells(grid: number): Set<number> {
  if (grid === 3) {
    // Checkmark on 3x3 lattice
    return new Set([2, 3, 4, 5, 7]);
  }
  const all = new Set<number>();
  for (let i = 0; i < grid * grid; i++) all.add(i);
  return all;
}

function getErrorCells(grid: number): Set<number> {
  const cells = new Set<number>();
  for (let i = 0; i < grid; i++) {
    cells.add(i * grid + i);
    cells.add(i * grid + (grid - 1 - i));
  }
  return cells;
}

function getCellOpacity(
  index: number,
  grid: number,
  tick: number,
  status: LatticeStatus,
  pattern: LatticePattern,
  idleOpacity: number,
  orbitPath: number[],
  reducedMotion: boolean
): number {
  if (status === "done") {
    return getDoneCells(grid).has(index) ? 1 : idleOpacity;
  }
  if (status === "error") {
    return getErrorCells(grid).has(index) ? 1 : idleOpacity;
  }
  if (reducedMotion) {
    const center = Math.floor((grid * grid) / 2);
    return index === center || index === 0 || index === grid * grid - 1
      ? 0.9
      : idleOpacity;
  }

  const row = Math.floor(index / grid);
  const col = index % grid;

  if (pattern === "orbit") {
    const pos = orbitPath.indexOf(index);
    if (pos === -1) {
      return Math.min(1, idleOpacity * 1.4);
    }
    const head = tick % orbitPath.length;
    const dist = (head - pos + orbitPath.length) % orbitPath.length;
    if (dist === 0) return 1;
    if (dist === 1) return 0.6;
    if (dist === 2) return 0.32;
    return idleOpacity;
  }

  if (pattern === "pulse") {
    const center = (grid - 1) / 2;
    const dist = Math.abs(row - center) + Math.abs(col - center);
    const phase = tick % Math.max(3, grid + 1);
    return Math.round(dist) === phase ? 1 : idleOpacity;
  }

  if (pattern === "wave") {
    const phase = tick % (grid * 2);
    const sum = row + col;
    const diff = Math.abs(sum - (phase % (grid * 2 - 1)));
    if (diff === 0) return 1;
    if (diff === 1) return 0.48;
    return idleOpacity;
  }

  // rain
  const colTick = (tick + col * 2) % (grid + 1);
  return row === colTick ? 1 : row === colTick - 1 ? 0.45 : idleOpacity;
}

export function LatticeLoader({
  status = "working",
  label = "Analyzing",
  doneLabel = "Done in",
  errorLabel = "Failed after",
  pattern = "orbit",
  grid = 3,
  shape = "round",
  color = "#635BFF",
  doneColor = "#15B77E",
  errorColor = "#E5484D",
  cellSize = 6,
  gap = 2,
  fontSize = 14,
  step = 90,
  idleOpacity = 0.15,
  glow = false,
  glowColor = "",
  showTimer = false,
  className,
}: LatticeLoaderProps) {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  const [tick, setTick] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (status !== "working" || reducedMotion) {
      return;
    }
    const id = setInterval(() => {
      setTick((prev) => prev + 1);
    }, step);
    return () => clearInterval(id);
  }, [status, step, reducedMotion]);

  useEffect(() => {
    if (!showTimer || status !== "working") {
      return;
    }
    startTimeRef.current = performance.now();
    const id = setInterval(() => {
      if (startTimeRef.current !== null) {
        setElapsedMs(performance.now() - startTimeRef.current);
      }
    }, 100);
    return () => clearInterval(id);
  }, [showTimer, status]);

  const safeGrid = Math.max(1, Math.min(6, Math.round(grid)));
  const totalCells = safeGrid * safeGrid;
  const orbitPath = useMemo(() => getOrbitPath(safeGrid), [safeGrid]);

  const activeColor =
    status === "done" ? doneColor : status === "error" ? errorColor : color;

  const resolvedGlow = glow
    ? glowColor.trim().length > 0
      ? glowColor
      : activeColor
    : null;

  const displayLabel =
    status === "done" ? doneLabel : status === "error" ? errorLabel : label;

  const formattedTime = `${(elapsedMs / 1000).toFixed(1)}s`;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("inline-flex items-center gap-2.5", className)}
      style={{ fontSize: `${fontSize}px` }}
    >
      <span
        aria-hidden="true"
        className="grid shrink-0"
        style={{
          gridTemplateColumns: `repeat(${safeGrid}, ${cellSize}px)`,
          gap: `${gap}px`,
        }}
      >
        {Array.from({ length: totalCells }, (_, index) => {
          const opacity = getCellOpacity(
            index,
            safeGrid,
            tick,
            status,
            pattern,
            idleOpacity,
            orbitPath,
            reducedMotion
          );
          const isLit = opacity > idleOpacity + 0.05;

          return (
            <span
              key={index}
              className={cn(
                "block transition-[opacity,background-color] duration-150 ease-out motion-reduce:transition-none",
                shape === "round" ? "rounded-full" : "rounded-[1px]"
              )}
              style={{
                width: `${cellSize}px`,
                height: `${cellSize}px`,
                backgroundColor: activeColor,
                opacity,
                boxShadow:
                  resolvedGlow && isLit
                    ? `0 0 ${Math.max(4, cellSize)}px ${resolvedGlow}`
                    : undefined,
              }}
            />
          );
        })}
      </span>

      {displayLabel ? (
        <span className="inline-flex items-baseline gap-1.5 leading-none">
          <span
            className={cn(
              "font-medium",
              status === "error"
                ? "text-[#B42318]"
                : status === "done"
                  ? "text-[#0B6B46]"
                  : "text-[#0A2540]"
            )}
          >
            {displayLabel}
          </span>
          {showTimer ? (
            <span className="font-mono text-[0.85em] tabular-nums text-[#697386]">
              {status === "working" ? `(${formattedTime})` : formattedTime}
            </span>
          ) : null}
        </span>
      ) : null}
    </div>
  );
}

export default LatticeLoader;
