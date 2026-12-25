"use client";

import { motion, type HTMLMotionProps } from "motion/react";
import type { ReactNode } from "react";
import { SMOOTH_REVEAL_EASE, VIEWPORT_ONCE } from "@/lib/motion";

interface StaggerGridProps extends Omit<HTMLMotionProps<"div">, "children"> {
  children: ReactNode;
  stagger?: number;
  className?: string;
}

export function StaggerGroup({
  children,
  stagger = 0.06,
  className,
  ...props
}: StaggerGridProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface StaggerListProps extends Omit<HTMLMotionProps<"ol">, "children"> {
  children: ReactNode;
  stagger?: number;
  className?: string;
}

export function StaggerList({
  children,
  stagger = 0.06,
  className,
  ...props
}: StaggerListProps) {
  return (
    <motion.ol
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.ol>
  );
}

interface StaggerItemProps extends Omit<HTMLMotionProps<"div">, "children"> {
  children: ReactNode;
  className?: string;
}

export function StaggerItem({
  children,
  className,
  ...props
}: StaggerItemProps) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 18 },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: 0.35,
            ease: SMOOTH_REVEAL_EASE,
          },
        },
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface StaggerListItemProps extends Omit<HTMLMotionProps<"li">, "children"> {
  children: ReactNode;
  className?: string;
}

export function StaggerListItem({
  children,
  className,
  ...props
}: StaggerListItemProps) {
  return (
    <motion.li
      variants={{
        hidden: { opacity: 0, y: 18 },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: 0.35,
            ease: SMOOTH_REVEAL_EASE,
          },
        },
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.li>
  );
}

interface RevealScaleProps extends Omit<HTMLMotionProps<"div">, "children"> {
  children: ReactNode;
  className?: string;
}

export function RevealScale({
  children,
  className,
  ...props
}: RevealScaleProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.985 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={VIEWPORT_ONCE}
      transition={{
        duration: 0.38,
        ease: SMOOTH_REVEAL_EASE,
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface MountRevealProps extends Omit<HTMLMotionProps<"div">, "children"> {
  children: ReactNode;
  delay?: number;
  y?: number;
  duration?: number;
  className?: string;
}

export function MountReveal({
  children,
  delay = 0,
  y = 12,
  duration = 0.32,
  className,
  ...props
}: MountRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration,
        delay,
        ease: SMOOTH_REVEAL_EASE,
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}
