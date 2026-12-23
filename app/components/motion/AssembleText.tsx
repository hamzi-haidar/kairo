"use client";

import { Fragment, useMemo } from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { useI18n } from "@/app/lib/i18n";
import { mulberry32 } from "@/app/lib/motion";

type Offset = { x: number; y: number; r: number; s: number };

/** Whole numbers (and 2-decimal scale) so server and client write identical inline styles. */
const tidy = (o: Offset): Offset => ({
  x: Math.round(o.x),
  y: Math.round(o.y),
  r: Math.round(o.r),
  s: Math.round(o.s * 100) / 100,
});

type AssembleTextProps = {
  text: string;
  /** Index of a word to highlight, -1 for none. */
  accentWord?: number;
  accentClassName?: string;
  className?: string;
  delay?: number;
  stagger?: number;
  /** "mount" plays once on load; "view" plays when scrolled into view. */
  trigger?: "mount" | "view";
  seed?: number;
};

/**
 * Text whose pieces fly in from scattered positions and snap together with a
 * bounce. Latin text assembles letter by letter; Arabic assembles word by word,
 * because splitting Arabic letters would break how they join.
 */
export function AssembleText({
  text,
  accentWord = -1,
  accentClassName = "text-accent",
  className = "",
  delay = 0,
  stagger = 0.025,
  trigger = "view",
  seed = 7,
}: AssembleTextProps) {
  const { locale, dir } = useI18n();
  const reduce = useReducedMotion();
  const byLetter = locale !== "ar";
  const words = text.split(" ");

  // Seeded scatter, so server and client render the same starting positions.
  const offsets = useMemo(() => {
    const rand = mulberry32(seed + text.length * 31);
    const side = dir === "rtl" ? -1 : 1;
    return text.split(" ").map((word, wi) =>
      (byLetter ? Array.from(word) : [word]).map((): Offset => {
        if (!byLetter) {
          // Words arrive alternately from either side.
          const from = (wi % 2 === 0 ? -1 : 1) * side;
          return tidy({
            x: from * (180 + rand() * 220),
            y: (rand() - 0.5) * 160,
            r: from * (8 + rand() * 14),
            s: 0.6,
          });
        }
        const angle = rand() * Math.PI * 2;
        const dist = 90 + rand() * 260;
        return tidy({
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist * 0.7,
          r: (rand() - 0.5) * 120,
          s: 0.3 + rand() * 0.9,
        });
      }),
    );
  }, [text, byLetter, dir, seed]);

  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : stagger, delayChildren: delay } },
  };
  const piece: Variants = {
    hidden: (o: Offset) =>
      reduce
        ? { opacity: 0 }
        : { opacity: 0, x: o.x, y: o.y, rotate: o.r, scale: o.s, filter: "blur(10px)" },
    show: {
      opacity: 1,
      x: 0,
      y: 0,
      rotate: 0,
      scale: 1,
      filter: "blur(0px)",
      transition: reduce
        ? { duration: 0.5 }
        : {
            type: "spring",
            stiffness: 120,
            damping: 13,
            mass: 0.9,
            opacity: { duration: 0.35 },
            filter: { duration: 0.6 },
          },
    },
  };

  const play =
    trigger === "mount"
      ? { animate: "show" }
      : { whileInView: "show", viewport: { once: true, amount: 0.5 } };

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <motion.span aria-hidden key={locale} variants={container} initial="hidden" {...play}>
        {words.map((word, wi) => (
          <Fragment key={wi}>
            <span
              className={`inline-block whitespace-nowrap ${wi === accentWord ? accentClassName : ""}`}
            >
              {(byLetter ? Array.from(word) : [word]).map((ch, ci) => (
                <motion.span
                  key={ci}
                  className="inline-block"
                  custom={offsets[wi][ci]}
                  variants={piece}
                >
                  {ch}
                </motion.span>
              ))}
            </span>
            {wi < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </motion.span>
    </span>
  );
}
