"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useI18n } from "@/app/lib/i18n";

/**
 * Large display statement that "reads along" with the scroll: each word lifts,
 * straightens and brightens as the paragraph moves up the viewport. The last
 * word lands in the accent colour.
 */
export function Statement({ id, reduce }: { id: string; reduce: boolean }) {
  const { t } = useI18n();
  const ref = useRef<HTMLHeadingElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = t.story.statement.split(" ");
  const total = words.length;

  return (
    <h2
      ref={ref}
      id={id}
      className="mx-auto max-w-[18ch] text-center font-display text-[clamp(2.5rem,6vw,5.5rem)] leading-[1.02] tracking-[-0.02em] text-fg 2xl:max-w-[20ch]"
    >
      {words.map((word, i) => (
        <span key={i}>
          <Word
            text={word}
            accent={i === total - 1}
            progress={scrollYProgress}
            start={i / total}
            end={(i + 1) / total}
            reduce={reduce}
          />
          {i < total - 1 ? " " : null}
        </span>
      ))}
    </h2>
  );
}

function Word({
  text,
  accent,
  progress,
  start,
  end,
  reduce,
}: {
  text: string;
  accent: boolean;
  progress: MotionValue<number>;
  start: number;
  end: number;
  reduce: boolean;
}) {
  // Overlap neighbouring words slightly so the reveal feels like a soft wave.
  const from = Math.max(0, start - 0.05);
  const opacity = useTransform(progress, [from, end], [0.15, 1]);
  const y = useTransform(progress, [from, end], [reduce ? 0 : 28, 0]);
  const rotate = useTransform(progress, [from, end], [reduce ? 0 : 8, 0]);

  return (
    <motion.span
      className={`inline-block ${accent ? "italic text-accent" : ""}`}
      style={reduce ? { opacity } : { opacity, y, rotate }}
    >
      {text}
    </motion.span>
  );
}
