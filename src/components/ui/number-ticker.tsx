"use client";

import {
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

export interface NumberTickerProps extends ComponentPropsWithoutRef<"span"> {
  value: number;
  startValue?: number;
  direction?: "up" | "down";
  delay?: number;
  decimalPlaces?: number;
  minIntegerDigits?: number;
}

function formatNumber(
  num: number,
  decimalPlaces: number,
  minIntegerDigits?: number
): string {
  return Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
    minimumIntegerDigits: minIntegerDigits,
    useGrouping: minIntegerDigits ? false : true,
  }).format(Number(num.toFixed(decimalPlaces)));
}

export function NumberTicker({
  value,
  startValue = 0,
  direction = "up",
  delay = 0,
  decimalPlaces = 0,
  minIntegerDigits,
  className,
  ...props
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const initialValue = direction === "down" ? value : startValue;
  const motionValue = useMotionValue(initialValue);
  const springValue = useSpring(motionValue, {
    damping: 60,
    stiffness: 100,
  });
  const isInView = useInView(ref, { once: true, margin: "0px" });

  useEffect(() => {
    if (prefersReducedMotion) {
      if (ref.current) {
        ref.current.textContent = formatNumber(
          value,
          decimalPlaces,
          minIntegerDigits
        );
      }
      return;
    }

    if (!isInView) {
      return;
    }

    const timer = setTimeout(() => {
      motionValue.set(direction === "down" ? startValue : value);
    }, delay * 1000);

    return () => clearTimeout(timer);
  }, [
    decimalPlaces,
    delay,
    direction,
    isInView,
    minIntegerDigits,
    motionValue,
    prefersReducedMotion,
    startValue,
    value,
  ]);

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    return springValue.on("change", (latest) => {
      if (ref.current) {
        ref.current.textContent = formatNumber(
          latest,
          decimalPlaces,
          minIntegerDigits
        );
      }
    });
  }, [decimalPlaces, minIntegerDigits, prefersReducedMotion, springValue]);

  return (
    <span
      ref={ref}
      className={cn("inline-block tabular-nums", className)}
      {...props}
    >
      {formatNumber(
        prefersReducedMotion ? value : initialValue,
        decimalPlaces,
        minIntegerDigits
      )}
    </span>
  );
}
