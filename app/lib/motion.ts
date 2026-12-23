// Shared motion values so every section moves the same way.
export const EASE = [0.22, 1, 0.36, 1] as const; // expo-out
export const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;

export const DUR = {
  fast: 0.35,
  base: 0.7,
  slow: 1.2,
} as const;

export const SPRING = { type: "spring", stiffness: 120, damping: 20, mass: 0.6 } as const;
export const SPRING_SOFT = { stiffness: 60, damping: 18, mass: 0.8 } as const;
/** Lively spring with a visible overshoot, for things that should land with a bounce. */
export const SPRING_BOUNCY = { type: "spring", stiffness: 260, damping: 14, mass: 0.8 } as const;

/** mulberry32: tiny seeded PRNG, so "random" layouts match on server and client. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
