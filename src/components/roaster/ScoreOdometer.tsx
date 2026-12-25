"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

interface ScoreOdometerProps {
  value: number;
  durationMs?: number;
  startOnView?: boolean;
  className?: string;
}

export function ScoreOdometer({
  value,
  durationMs = 600,
  startOnView = false,
  className,
}: ScoreOdometerProps) {
  const target = Math.max(0, Math.min(100, Math.round(value)));
  const [display, setDisplay] = useState(target);
  const nodeRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || target === 0) {
      const id = requestAnimationFrame(() => setDisplay(target));
      return () => cancelAnimationFrame(id);
    }

    let rafId = 0;
    let started = false;
    let observer: IntersectionObserver | null = null;

    function startAnimation() {
      if (started) return;
      started = true;
      const startTime = performance.now();

      function tick(now: number) {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.round(eased * target));

        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
        }
      }

      rafId = requestAnimationFrame(() => {
        setDisplay(0);
        rafId = requestAnimationFrame(tick);
      });
    }

    if (startOnView && typeof IntersectionObserver !== "undefined") {
      const node = nodeRef.current;
      if (node) {
        observer = new IntersectionObserver(
          (entries) => {
            if (entries[0]?.isIntersecting) {
              startAnimation();
              observer?.disconnect();
            }
          },
          { threshold: 0.2 }
        );
        observer.observe(node);
      } else {
        startAnimation();
      }
    } else {
      startAnimation();
    }

    return () => {
      observer?.disconnect();
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [target, durationMs, startOnView]);

  return (
    <span
      ref={nodeRef}
      data-anim="score-number"
      className={cn("tabular-nums", className)}
    >
      {display}
    </span>
  );
}
