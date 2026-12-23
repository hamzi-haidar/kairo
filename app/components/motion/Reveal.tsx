"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useI18n } from "@/app/lib/i18n";
import { DUR, EASE, SPRING_BOUNCY } from "@/app/lib/motion";

/** start/end follow reading direction, so they mirror in Arabic. */
export type RevealFrom = "start" | "end" | "below" | "above" | "zoom";

type RevealProps = {
  from?: RevealFrom;
  distance?: number;
  delay?: number;
  /** Land with a spring overshoot instead of a smooth ease. */
  bounce?: boolean;
  /** Tilt slightly on the way in. */
  tilt?: boolean;
  amount?: number;
  className?: string;
  children: ReactNode;
};

/** Slides its children in from a side when they scroll into view. */
export function Reveal({
  from = "below",
  distance = 90,
  delay = 0,
  bounce = true,
  tilt = false,
  amount = 0.3,
  className,
  children,
}: RevealProps) {
  const reduce = useReducedMotion();
  const { dir } = useI18n();
  const flip = dir === "rtl" ? -1 : 1;
  const side = from === "start" ? -flip : from === "end" ? flip : 0;

  const hidden = reduce
    ? { opacity: 0 }
    : {
        opacity: 0,
        x: side * distance,
        y: from === "below" ? distance : from === "above" ? -distance : 0,
        scale: from === "zoom" ? 0.6 : 1,
        rotate: tilt ? (side || 1) * 6 : 0,
        filter: "blur(6px)",
      };

  return (
    <motion.div
      className={className}
      initial={hidden}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount }}
      transition={
        reduce
          ? { duration: DUR.base }
          : bounce
            ? {
                ...SPRING_BOUNCY,
                delay,
                opacity: { duration: 0.4, delay },
                filter: { duration: 0.5, delay },
              }
            : { duration: DUR.slow, ease: EASE, delay }
      }
    >
      {children}
    </motion.div>
  );
}
