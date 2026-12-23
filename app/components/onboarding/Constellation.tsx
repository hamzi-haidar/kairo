"use client";

import { motion, useReducedMotion } from "motion/react";
import { EASE } from "@/app/lib/motion";
import { mulberry32 } from "./data";

const W = 400;
const H = 180;
const CX = W / 2;
const CY = H / 2;

interface Star {
  x: number;
  y: number;
  r: number;
  color: 0 | 1 | 2;
  delay: number;
}

const round = (n: number) => Math.round(n * 100) / 100;

// Built once at module load from a fixed seed: identical on server and client.
const STARS: Star[] = (() => {
  const rand = mulberry32(20260915);
  return Array.from({ length: 34 }, (_, i) => {
    const angle = rand() * Math.PI * 2;
    const dist = 48 + Math.pow(rand(), 0.8) * 150;
    return {
      x: round(CX + Math.cos(angle) * dist),
      y: round(CY + Math.sin(angle) * dist * 0.48),
      r: round(1.2 + rand() * 2.2),
      color: (i % 3) as 0 | 1 | 2,
      delay: round(rand() * 0.25),
    };
  });
})();

// Each star links to its nearest neighbour (deduped, short links only).
const LINKS: [number, number][] = (() => {
  const seen = new Set<string>();
  const out: [number, number][] = [];
  STARS.forEach((s, i) => {
    let best = -1;
    let bestD = Infinity;
    STARS.forEach((t, j) => {
      if (i === j) return;
      const d = Math.hypot(s.x - t.x, s.y - t.y);
      if (d < bestD) {
        bestD = d;
        best = j;
      }
    });
    const key = i < best ? `${i}-${best}` : `${best}-${i}`;
    if (best >= 0 && bestD < 72 && !seen.has(key)) {
      seen.add(key);
      out.push([i, best]);
    }
  });
  return out;
})();

/** Celebration: shockwave rings, stars bursting out and bouncing into a constellation. */
export function Constellation({ colors }: { colors: [string, string, string] }) {
  const reduce = useReducedMotion();
  const origin = { transformOrigin: `${CX}px ${CY}px`, transformBox: "view-box" as const };

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid meet"
      className="pointer-events-none h-36 w-full overflow-visible sm:h-44"
    >
      {/* shockwave rings */}
      {!reduce
        ? [0, 0.18, 0.36].map((d, i) => (
            <motion.circle
              key={i}
              cx={CX}
              cy={CY}
              r={60}
              fill="none"
              stroke={colors[i]}
              strokeWidth={3 - i * 0.7}
              style={origin}
              initial={{ scale: 0.1, opacity: 1 }}
              animate={{ scale: 3, opacity: 0 }}
              transition={{ duration: 1.3, ease: EASE, delay: d }}
            />
          ))
        : null}

      {/* links draw in once the stars have settled */}
      {LINKS.map(([a, b], i) => (
        <motion.line
          key={`${a}-${b}`}
          x1={STARS[a].x}
          y1={STARS[a].y}
          x2={STARS[b].x}
          y2={STARS[b].y}
          stroke={colors[i % 3]}
          strokeOpacity={0.5}
          strokeWidth={0.9}
          initial={reduce ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.7, ease: EASE, delay: 1 + i * 0.03 }}
        />
      ))}

      {/* stars burst out from the centre and bounce into place */}
      {STARS.map((s, i) => (
        <motion.circle
          key={i}
          r={s.r}
          fill={colors[s.color]}
          initial={reduce ? false : { cx: CX, cy: CY, opacity: 0 }}
          animate={{ cx: s.x, cy: s.y, opacity: 1 }}
          transition={{
            cx: { type: "spring", stiffness: 90, damping: 9, delay: s.delay },
            cy: { type: "spring", stiffness: 90, damping: 9, delay: s.delay },
            opacity: { duration: 0.3, delay: s.delay },
          }}
        />
      ))}

      {/* central spark */}
      <motion.path
        d={`M${CX} ${CY - 13} Q${CX + 2} ${CY - 2} ${CX + 13} ${CY} Q${CX + 2} ${CY + 2} ${CX} ${CY + 13} Q${CX - 2} ${CY + 2} ${CX - 13} ${CY} Q${CX - 2} ${CY - 2} ${CX} ${CY - 13}Z`}
        fill={colors[0]}
        style={origin}
        initial={reduce ? false : { scale: 0, rotate: -180, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={
          reduce ? { duration: 0 } : { type: "spring", stiffness: 180, damping: 8, delay: 0.15 }
        }
      />
    </svg>
  );
}
