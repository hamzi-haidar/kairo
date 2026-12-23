"use client";

import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";

const wrap = (min: number, max: number, v: number) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

/**
 * An endless strip of words. It drifts on its own, speeds up and skews with
 * scroll speed, and reverses when you scroll back up.
 */
export function Marquee({ items, speed = 3 }: { items: string[]; speed?: number }) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(velocity, [0, 1000], [0, 5], { clamp: false });
  const skewX = useTransform(velocity, [-2500, 2500], [14, -14]);

  const x = useMotionValue(0);
  const direction = useRef(1);
  const xPercent = useTransform(x, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const b = boost.get();
    if (b < 0) direction.current = -1;
    else if (b > 0) direction.current = 1;
    const step = direction.current * speed * (delta / 1000);
    x.set(x.get() - (step + step * Math.abs(b)));
  });

  // Two copies of the row; wrapping at -50% makes the loop seamless.
  const row = [...items, ...items];

  return (
    <div aria-hidden className="relative overflow-hidden py-6 sm:py-8" dir="ltr">
      <motion.div
        className="flex w-max whitespace-nowrap"
        style={{ x: xPercent, skewX: reduce ? 0 : skewX }}
      >
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0">
            {row.map((word, i) => (
              <span
                key={`${copy}-${i}`}
                className="flex items-center gap-[0.5em] pe-[0.5em] font-display text-[clamp(3rem,9vw,8rem)] leading-none tracking-[-0.02em] text-fg"
              >
                <span
                  className={i % 2 ? "text-transparent [-webkit-text-stroke:1px_var(--fg)]" : ""}
                >
                  {word}
                </span>
                <span className="inline-block size-[0.18em] rounded-full bg-accent" />
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
