// Deterministic scene data for the hero. Everything here is generated at module
// load from fixed seeds, so the server and the client render identical markup.

import { mulberry32 } from "@/app/lib/motion";

const round = (n: number, d = 2) => {
  const p = 10 ** d;
  return Math.round(n * p) / p;
};

/* ------------------------------------------------------------------ */
/* Stars                                                               */
/* ------------------------------------------------------------------ */

export type Star = {
  id: number;
  x: number; // %
  y: number; // %
  size: number; // px
  opacity: number;
  twinkle: { duration: number; delay: number } | null;
  /** Only rendered from md up, so small screens are not overcrowded. */
  desktopOnly: boolean;
};

function makeStars(count: number, seed: number): Star[] {
  const r = mulberry32(seed);
  return Array.from({ length: count }, (_, i) => {
    const big = r() < 0.08;
    const twinkles = r() < 0.35;
    return {
      id: i,
      x: round(r() * 100),
      // Bias towards the top of the sky.
      y: round(Math.pow(r(), 1.35) * 66),
      size: round(big ? 1.8 + r() * 1.2 : 0.8 + r() * 0.9),
      opacity: round(big ? 0.8 + r() * 0.2 : 0.3 + r() * 0.5),
      twinkle: twinkles ? { duration: round(5 + r() * 7, 1), delay: round(-r() * 12, 1) } : null,
      desktopOnly: i % 3 === 0,
    };
  });
}

export const STARS = makeStars(170, 20260115);

/* ------------------------------------------------------------------ */
/* Ridges (with pine forests along their tops)                         */
/* ------------------------------------------------------------------ */

export const RIDGE_W = 1600;
export const RIDGE_H = 400;

type RidgeOptions = {
  seed: number;
  /** Baseline height of the ridge (viewBox units from the top). */
  base: number;
  /** Peak amplitude. */
  amp: number;
  peaks: number;
  /** Small-scale jaggedness. */
  rough: number;
  step: number;
  /** Pine trees standing on the ridge line. */
  trees?: { count: number; min: number; max: number };
};

/** Smooth ridge silhouette plus an optional forest, as one SVG path. */
function makeRidge({ seed, base, amp, peaks, rough, step, trees }: RidgeOptions): string {
  const r = mulberry32(seed);
  const p1 = r() * Math.PI * 2;
  const p2 = r() * Math.PI * 2;
  const p3 = r() * Math.PI * 2;
  const bumps = Array.from({ length: peaks }, () => ({
    c: r() * RIDGE_W,
    w: 90 + r() * 240,
    h: (0.45 + r() * 0.55) * amp,
  }));

  const heightAt = (x: number) => {
    let y = base;
    for (const b of bumps) y -= b.h * Math.exp(-(((x - b.c) / b.w) ** 2));
    y -= amp * 0.22 * (Math.sin(x * 0.0042 + p1) + 0.55 * Math.sin(x * 0.0113 + p2));
    y -= amp * 0.05 * Math.sin(x * 0.031 + p3);
    return Math.min(Math.max(y, 6), RIDGE_H - 40);
  };

  const pts: Array<[number, number]> = [];
  for (let x = -step; x <= RIDGE_W + step; x += step) {
    pts.push([x, heightAt(x) + (r() - 0.5) * rough]);
  }

  // Smooth the polyline with quadratic curves through the midpoints.
  let d = `M${round(pts[0][0], 1)},${round(pts[0][1], 1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    const [nx, ny] = pts[i + 1];
    d += ` Q${round(x, 1)},${round(y, 1)} ${round((x + nx) / 2, 1)},${round((y + ny) / 2, 1)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L${round(last[0], 1)},${round(last[1], 1)} L${RIDGE_W + step},${RIDGE_H} L${-step},${RIDGE_H} Z`;

  // Two-tier pines, clustered into small groves.
  if (trees) {
    const tr = mulberry32(seed * 7 + 1);
    for (let i = 0; i < trees.count; i++) {
      const x = tr() * RIDGE_W;
      const h = trees.min + tr() * (trees.max - trees.min);
      const w = h * (0.28 + tr() * 0.1);
      const y = heightAt(x) + 3;
      const mid = y - h * 0.55;
      d +=
        ` M${round(x - w, 1)},${round(y, 1)} L${round(x, 1)},${round(y - h, 1)} L${round(x + w, 1)},${round(y, 1)} Z` +
        ` M${round(x - w * 0.8, 1)},${round(mid + h * 0.12, 1)} L${round(x, 1)},${round(mid - h * 0.4, 1)} L${round(x + w * 0.8, 1)},${round(mid + h * 0.12, 1)} Z`;
    }
  }
  return d;
}

export type RidgeSpec = {
  key: string;
  path: string;
  /** Top edge position inside the stage (%). */
  top: number;
  /** How far the layer rises over the pinned scroll (% of stage height, negative = up). */
  rise: number;
  /** Mouse parallax depth in px. */
  depth: number;
  /** Flat fill, a theme CSS variable. */
  color: string;
};

export const RIDGES: RidgeSpec[] = [
  {
    key: "far",
    path: makeRidge({ seed: 23, base: 200, amp: 95, peaks: 5, rough: 7, step: 14 }),
    top: 47,
    rise: -12,
    depth: 6,
    color: "var(--ridge-far)",
  },
  {
    key: "mid",
    path: makeRidge({
      seed: 37,
      base: 230,
      amp: 115,
      peaks: 5,
      rough: 5,
      step: 18,
      trees: { count: 70, min: 10, max: 22 },
    }),
    top: 56,
    rise: -22,
    depth: 12,
    color: "var(--ridge-mid)",
  },
  {
    key: "near",
    path: makeRidge({
      seed: 83,
      base: 250,
      amp: 130,
      peaks: 4,
      rough: 3,
      step: 24,
      trees: { count: 55, min: 18, max: 40 },
    }),
    top: 65,
    rise: -34,
    depth: 18,
    color: "var(--ridge-near)",
  },
  {
    key: "front",
    path: makeRidge({
      seed: 151,
      base: 260,
      amp: 120,
      peaks: 3,
      rough: 2,
      step: 30,
      trees: { count: 34, min: 34, max: 70 },
    }),
    top: 77,
    rise: -56,
    depth: 26,
    color: "var(--ridge-front)",
  },
];

/* ------------------------------------------------------------------ */
/* Clouds and birds                                                    */
/* ------------------------------------------------------------------ */

/** A flat cloud: a row of overlapping circles on a flat base. */
export const CLOUDS = [
  { top: "14%", width: "clamp(140px,18vw,320px)", duration: "70s", delay: "-10s", scale: 1 },
  { top: "24%", width: "clamp(100px,12vw,220px)", duration: "95s", delay: "-48s", scale: 0.8 },
  { top: "8%", width: "clamp(90px,10vw,180px)", duration: "120s", delay: "-80s", scale: 0.7 },
  { top: "31%", width: "clamp(160px,20vw,360px)", duration: "85s", delay: "-30s", scale: 1.1 },
] as const;

export const BIRDS = [
  { x: 0, y: 0, size: 18, flap: "0.9s" },
  { x: -34, y: 14, size: 14, flap: "1.05s" },
  { x: -26, y: -16, size: 12, flap: "0.8s" },
  { x: -62, y: 6, size: 11, flap: "1.1s" },
  { x: -58, y: 30, size: 10, flap: "0.95s" },
] as const;
