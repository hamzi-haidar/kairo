"use client";

import { motion, useReducedMotion } from "motion/react";
import { EASE, EASE_IN_OUT } from "@/app/lib/motion";
import { mulberry32, type TimeId } from "./data";

/** Flat sky colours per time of day; hills are two flat layers in front. */
const SKY: Record<TimeId, string> = {
  morning: "#f3d3a8",
  afternoon: "#a9c7dd",
  night: "#14233a",
};

const HILLS: Record<TimeId, [string, string]> = {
  morning: ["#d9a06b", "#a86f45"],
  afternoon: ["#6f93b1", "#476b8a"],
  night: ["#1f3350", "#0f1b2e"],
};

const ORB: Record<TimeId, { x: string; y: string; color: string; size: number }> = {
  morning: { x: "20%", y: "62%", color: "#f7b64a", size: 1.2 },
  afternoon: { x: "52%", y: "22%", color: "#fff4d6", size: 1 },
  night: { x: "76%", y: "26%", color: "#e9e4d4", size: 0.85 },
};

const STARS = (() => {
  const rand = mulberry32(42);
  return Array.from({ length: 26 }, () => ({
    x: Math.round(rand() * 10000) / 100,
    y: Math.round(rand() * 5500) / 100,
    s: Math.round((1 + rand() * 1.6) * 100) / 100,
    o: Math.round((0.45 + rand() * 0.55) * 100) / 100,
  }));
})();

/** Small landscape that animates between morning, afternoon and night. */
export function Sky({ time }: { time: TimeId }) {
  const reduce = useReducedMotion();
  const orb = ORB[time];
  const fade = { duration: reduce ? 0.3 : 0.9, ease: EASE_IN_OUT };

  return (
    <motion.div
      aria-hidden
      className="relative h-36 overflow-hidden rounded-2xl border border-fg/10 sm:h-44"
      initial={false}
      animate={{ backgroundColor: SKY[time] }}
      transition={fade}
    >
      {/* stars */}
      <div className="absolute inset-0">
        {STARS.map((star, i) => (
          <motion.span
            key={i}
            className="absolute rounded-full bg-[#e9e4d4]"
            style={{ left: `${star.x}%`, top: `${star.y}%`, width: star.s, height: star.s }}
            initial={false}
            animate={{ opacity: time === "night" ? star.o : 0, scale: time === "night" ? 1 : 0 }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 12,
              delay: reduce ? 0 : (i % 7) * 0.05,
            }}
          />
        ))}
      </div>

      {/* sun / moon travelling across the sky, landing with a bounce */}
      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={{ x: orb.x, y: orb.y }}
        transition={
          reduce
            ? { duration: 0 }
            : {
                x: { duration: 1.1, ease: EASE_IN_OUT },
                y: { type: "spring", stiffness: 70, damping: 9, mass: 1 },
              }
        }
      >
        <motion.div
          className="absolute top-0 left-0 size-10 -translate-x-1/2 -translate-y-1/2 rounded-full sm:size-12"
          initial={false}
          animate={{ backgroundColor: orb.color, scale: orb.size }}
          transition={{ duration: reduce ? 0.3 : 0.9, ease: EASE }}
        />
      </motion.div>

      {/* hills */}
      <svg
        className="absolute inset-x-0 bottom-0 h-[42%] w-full"
        viewBox="0 0 400 80"
        preserveAspectRatio="none"
      >
        <motion.path
          d="M0 44 C 60 20, 120 22, 180 40 S 300 18, 400 34 L 400 80 L 0 80 Z"
          initial={false}
          animate={{ fill: HILLS[time][0] }}
          transition={fade}
        />
        <motion.path
          d="M0 62 C 80 44, 150 50, 220 60 S 340 46, 400 56 L 400 80 L 0 80 Z"
          initial={false}
          animate={{ fill: HILLS[time][1] }}
          transition={fade}
        />
      </svg>

      {/* a window light at night: someone else focusing too */}
      <motion.span
        className="absolute bottom-[14%] left-[63%] size-1.5 rounded-[1px] bg-[#e8b04b]"
        initial={false}
        animate={{ opacity: time === "night" ? 1 : 0, scale: time === "night" ? 1 : 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 10 }}
      />
    </motion.div>
  );
}
