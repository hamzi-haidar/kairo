"use client";

import { useEffect, useRef } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useI18n } from "@/app/lib/i18n";
import { Reveal, type RevealFrom } from "../motion/Reveal";
import { Tilt } from "../motion/Tilt";

const FROM: RevealFrom[] = ["start", "below", "end"];

/** Three stat cards that fly in from different sides and count up. */
export function Stats() {
  const { t } = useI18n();
  return (
    <ul className="grid gap-4 sm:grid-cols-3 md:gap-6">
      {t.story.stats.map((stat, i) => (
        <li key={stat.label}>
          <Reveal from={FROM[i % FROM.length]} delay={i * 0.12} tilt>
            <Tilt className="h-full">
              <div className="h-full rounded-3xl border border-fg/10 bg-surface p-6 shadow-[0_8px_0_0_var(--raised)] md:p-8 2xl:p-10">
                <p className="font-display text-[clamp(2.5rem,4.5vw,4rem)] leading-none tracking-[-0.02em] text-fg">
                  <CountUp to={stat.value} decimals={stat.decimals} format={stat.format} />
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted md:text-base">{stat.label}</p>
              </div>
            </Tilt>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}

function CountUp({
  to,
  decimals,
  format,
}: {
  to: number;
  decimals: number;
  format: (n: string) => string;
}) {
  const { num } = useI18n();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const value = useMotionValue(0);
  const text = useTransform(value, (v) => format(num(v, decimals)));

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      value.set(to);
      return;
    }
    const controls = animate(value, to, { duration: 1.8, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [inView, reduce, to, value]);

  return <motion.span ref={ref}>{text}</motion.span>;
}
