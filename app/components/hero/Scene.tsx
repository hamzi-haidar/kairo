"use client";

import type { CSSProperties, ReactNode } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { BIRDS, CLOUDS, RIDGES, RIDGE_H, RIDGE_W, STARS, type RidgeSpec } from "./scene-data";
import styles from "./hero.module.css";

type Pointer = { x: MotionValue<number>; y: MotionValue<number> };

type SceneProps = {
  /** Scroll progress, already gated to 0 when reduced motion is on. */
  progress: MotionValue<number>;
  pointer: Pointer;
};

/**
 * One parallax plane. The outer element moves with scroll (`rise` is a % of
 * the stage height reached at the end of the pinned phase); the inner element
 * drifts opposite to the pointer by up to `depth` px.
 */
function Layer({
  progress,
  pointer,
  rise,
  depth,
  className = "",
  children,
}: SceneProps & { rise: number; depth: number; className?: string; children: ReactNode }) {
  const y = useTransform(progress, [0, 0.5], ["0%", `${rise}%`]);
  const px = useTransform(pointer.x, (v) => v * -depth);
  const py = useTransform(pointer.y, (v) => v * -depth * 0.5);
  return (
    <motion.div
      className="pointer-events-none absolute inset-0 will-change-transform"
      style={{ y }}
    >
      <motion.div className={`absolute inset-0 ${className}`} style={{ x: px, y: py }}>
        {children}
      </motion.div>
    </motion.div>
  );
}

/** Stars fade out by day through the --stars variable. */
function Stars() {
  return (
    <div className="absolute -inset-4 opacity-(--stars) transition-opacity duration-700">
      {STARS.map((s) => {
        const style = {
          left: `${s.x}%`,
          top: `${s.y}%`,
          width: s.size,
          height: s.size,
          opacity: s.opacity,
          "--tw-o": s.opacity,
          "--tw-d": s.twinkle ? `${s.twinkle.duration}s` : undefined,
          "--tw-delay": s.twinkle ? `${s.twinkle.delay}s` : undefined,
        } as CSSProperties;
        const cls = [
          "absolute rounded-full bg-fg",
          s.twinkle ? styles.twinkle : "",
          s.desktopOnly ? "hidden md:block" : "",
        ].join(" ");
        return <span key={s.id} className={cls} style={style} />;
      })}

      {/* A rare shooting star. */}
      <span
        className={`absolute end-[12%] top-[9%] block h-px w-[clamp(60px,9vw,160px)] origin-left bg-fg ${styles.shooting}`}
      />
    </div>
  );
}

/** Moon by night, sun by day: one flat disc whose colour comes from --orb. */
function Orb() {
  return (
    <div className="absolute end-[12%] top-[13%] size-[clamp(52px,6.5vw,120px)] sm:end-[16%] sm:top-[15%]">
      <div className={`absolute inset-0 rounded-full bg-(--orb) ${styles.orbPulse}`} />
      {/* Craters only show at night. */}
      <div className="absolute inset-0 transition-opacity duration-700 day:opacity-0">
        <span className="absolute start-[22%] top-[52%] size-[18%] rounded-full bg-canvas/15" />
        <span className="absolute start-[56%] top-[28%] size-[12%] rounded-full bg-canvas/15" />
        <span className="absolute start-[48%] top-[64%] size-[9%] rounded-full bg-canvas/12" />
      </div>
      {/* Rays only show by day, turning slowly. */}
      <svg
        viewBox="0 0 100 100"
        className={`absolute -inset-[45%] size-[190%] text-(--orb) opacity-0 transition-opacity duration-700 day:opacity-60 ${styles.spin}`}
      >
        {Array.from({ length: 12 }, (_, i) => (
          <rect
            key={i}
            x="49"
            y="2"
            width="2"
            height="12"
            rx="1"
            fill="currentColor"
            transform={`rotate(${i * 30} 50 50)`}
          />
        ))}
      </svg>
    </div>
  );
}

function Cloud({ cloud }: { cloud: (typeof CLOUDS)[number] }) {
  return (
    <div
      className={`absolute start-0 ${styles.cloud}`}
      style={
        {
          top: cloud.top,
          width: cloud.width,
          "--d": cloud.duration,
          "--delay": cloud.delay,
        } as CSSProperties
      }
    >
      <svg viewBox="0 0 200 70" className="w-full" style={{ scale: cloud.scale }}>
        <g fill="var(--cloud)">
          <rect x="10" y="40" width="180" height="26" rx="13" />
          <circle cx="62" cy="40" r="26" />
          <circle cx="104" cy="30" r="32" />
          <circle cx="146" cy="44" r="20" />
        </g>
      </svg>
    </div>
  );
}

function Birds() {
  return (
    <div className={`absolute start-0 top-[22%] ${styles.flock}`}>
      {BIRDS.map((b, i) => (
        <svg
          key={i}
          viewBox="0 0 24 10"
          className="absolute text-fg/70"
          style={{ left: b.x, top: b.y, width: b.size }}
        >
          <path
            d="M1 8 Q6 1 12 7 Q18 1 23 8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            className={styles.flap}
            style={{ "--flap": b.flap } as CSSProperties}
          />
        </svg>
      ))}
    </div>
  );
}

function Ridge({ spec }: { spec: RidgeSpec }) {
  return (
    <div
      className="absolute left-1/2 w-[max(calc(100%+4rem),980px)] -translate-x-1/2"
      style={{ top: `${spec.top}%` }}
    >
      <svg
        viewBox={`0 0 ${RIDGE_W} ${RIDGE_H}`}
        preserveAspectRatio="xMidYMin meet"
        className="block h-auto w-full"
      >
        <path d={spec.path} fill={spec.color} />
      </svg>
      {/* Solid body below the silhouette so the ridge can rise without showing an edge. */}
      <div className="-mt-px h-[130svh]" style={{ background: spec.color }} />
    </div>
  );
}

function FogBank({ top, duration, delay }: { top: string; duration: string; delay: string }) {
  return (
    <div
      className={`absolute inset-x-[-10%] h-[14%] ${styles.fog}`}
      style={{ top, "--d": duration, "--delay": delay } as CSSProperties}
    >
      <div className="absolute start-[4%] top-0 h-full w-[48%] rounded-full bg-(--fog) blur-2xl" />
      <div className="absolute start-[46%] top-[20%] h-[80%] w-[44%] rounded-full bg-(--fog) blur-2xl" />
    </div>
  );
}

/** The full layered landscape, back to front. Purely decorative. */
export function Scene({ progress, pointer }: SceneProps) {
  const [far, mid, near, front] = RIDGES;
  const p = { progress, pointer };
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden bg-(--sky) transition-colors duration-700"
    >
      <Layer {...p} rise={-3} depth={2}>
        <Stars />
      </Layer>
      {/* The orb sinks behind the hills as you scroll. */}
      <Layer {...p} rise={38} depth={4}>
        <Orb />
      </Layer>
      <Layer {...p} rise={-8} depth={7}>
        {CLOUDS.map((c, i) => (
          <Cloud key={i} cloud={c} />
        ))}
      </Layer>
      <Layer {...p} rise={-10} depth={9}>
        <Birds />
      </Layer>

      <Layer {...p} rise={far.rise} depth={far.depth}>
        <Ridge spec={far} />
      </Layer>
      <Layer {...p} rise={-16} depth={10}>
        <FogBank top="56%" duration="38s" delay="-10s" />
      </Layer>
      <Layer {...p} rise={mid.rise} depth={mid.depth}>
        <Ridge spec={mid} />
      </Layer>
      <Layer {...p} rise={-28} depth={15}>
        <FogBank top="66%" duration="30s" delay="-22s" />
      </Layer>
      <Layer {...p} rise={near.rise} depth={near.depth}>
        <Ridge spec={near} />
      </Layer>
      <Layer {...p} rise={front.rise} depth={front.depth}>
        <Ridge spec={front} />
      </Layer>
    </div>
  );
}
