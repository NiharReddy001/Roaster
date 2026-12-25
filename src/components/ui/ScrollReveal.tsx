"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { SMOOTH_REVEAL_EASE, VIEWPORT_ONCE } from "@/lib/motion";

interface ScrollRevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  duration?: number;
  className?: string;
}

export function ScrollReveal({
  children,
  delay = 0,
  y = 18,
  duration = 0.35,
  className,
}: ScrollRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{
        duration,
        delay,
        ease: SMOOTH_REVEAL_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
