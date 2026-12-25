export const MECHANICAL_SPRING = {
  type: "spring" as const,
  stiffness: 450,
  damping: 32,
  mass: 0.7,
};

export const SMOOTH_REVEAL_EASE = [0.22, 1, 0.36, 1] as const;

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.2,
} as const;
