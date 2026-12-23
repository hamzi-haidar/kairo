"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useI18n } from "@/app/lib/i18n";
import { EASE } from "@/app/lib/motion";
import { LAST_STEP, STEP_IDS } from "./data";

export function ProgressHeader({ step }: { step: number }) {
  const { t, num } = useI18n();
  const reduce = useReducedMotion();
  const total = STEP_IDS.length;
  const label = t.onboarding.steps[step];
  const finished = step === LAST_STEP;

  return (
    <div>
      <div className="flex items-center justify-between gap-4 font-mono text-[11px] tracking-[0.25em] text-muted uppercase">
        <p>
          {t.onboarding.step}{" "}
          <span className="relative inline-block min-w-[1ch] text-fg tabular-nums">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={step}
                className="inline-block"
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14, rotate: 30 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -14, rotate: -30 }}
                transition={{ type: "spring", stiffness: 420, damping: 18 }}
              >
                {num(step + 1)}
              </motion.span>
            </AnimatePresence>
          </span>{" "}
          {t.onboarding.of} {num(total)}
        </p>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p
            key={label}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3, ease: EASE }}
            aria-hidden
          >
            {label}
          </motion.p>
        </AnimatePresence>
      </div>

      <div
        role="progressbar"
        aria-label={t.onboarding.progressLabel}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={step + 1}
        aria-valuetext={t.onboarding.stepStatus(num(step + 1), num(total), label)}
        className="mt-4 grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
      >
        {STEP_IDS.map((id, i) => {
          const complete = i < step || finished;
          const current = i === step && !finished;
          return (
            <div key={id} className="relative h-1.5 overflow-hidden rounded-full bg-fg/10">
              <motion.div
                className="absolute inset-0 origin-left rounded-full bg-accent rtl:origin-right"
                initial={false}
                animate={{ scaleX: complete ? 1 : current ? 0.4 : 0, opacity: complete ? 1 : 0.6 }}
                transition={
                  reduce
                    ? { duration: 0.2 }
                    : { type: "spring", stiffness: 160, damping: 12, mass: 0.8 }
                }
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
