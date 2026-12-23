"use client";

import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect } from "react";
import { useI18n } from "@/app/lib/i18n";
import { EASE } from "@/app/lib/motion";
import { LENGTH_MAX, LENGTH_MIN, LENGTH_STEP, lengthMood, TIME_IDS, type TimeId } from "./data";
import { TimeIcon } from "./icons";
import { StepHeading, useFocusOnMount, type StepProps } from "./shared";
import { Sky } from "./Sky";

export function StepRhythm({
  autoFocus,
  headingId,
  time,
  length,
  onTime,
  onLength,
}: StepProps & {
  time: TimeId;
  length: number;
  onTime: (t: TimeId) => void;
  onLength: (n: number) => void;
}) {
  const { t } = useI18n();
  const copy = t.onboarding.rhythm;
  const reduce = useReducedMotion();
  const headingRef = useFocusOnMount<HTMLHeadingElement>(autoFocus);

  return (
    <div>
      <StepHeading id={headingId} focusRef={headingRef} title={copy.title} sub={copy.sub} />

      <div className="mt-8">
        <Sky time={time} />
      </div>

      <fieldset className="mt-3">
        <legend className="sr-only">{copy.legend}</legend>
        <LayoutGroup id="kairo-time">
          <div className="grid grid-cols-3 gap-2">
            {TIME_IDS.map((id) => {
              const active = id === time;
              return (
                <label
                  key={id}
                  className={`relative isolate flex cursor-pointer flex-col items-center gap-1 rounded-2xl border px-2 py-3 text-center transition-colors duration-300 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-accent sm:flex-row sm:gap-3 sm:px-4 sm:text-start ${
                    active
                      ? "border-transparent text-fg"
                      : "border-fg/10 text-muted hover:border-fg/25 hover:text-fg"
                  }`}
                >
                  <input
                    type="radio"
                    name="kairo-time"
                    value={id}
                    checked={active}
                    onChange={() => onTime(id)}
                    className="sr-only"
                  />
                  {active ? (
                    <motion.span
                      layoutId="time-pill"
                      aria-hidden
                      className="absolute inset-0 -z-10 rounded-2xl bg-accent/14 ring-2 ring-accent"
                      transition={
                        reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 22 }
                      }
                    />
                  ) : null}
                  <motion.span
                    initial={false}
                    animate={
                      reduce ? undefined : { rotate: active ? 360 : 0, scale: active ? 1.2 : 1 }
                    }
                    transition={{ type: "spring", stiffness: 200, damping: 14 }}
                  >
                    <TimeIcon
                      id={id}
                      className={`size-5 shrink-0 ${active ? "text-accent" : ""}`}
                    />
                  </motion.span>
                  <span className="flex flex-col">
                    <span className="text-sm font-medium">{copy.times[id].label}</span>
                    <span className="hidden font-mono text-[10px] tracking-[0.15em] text-muted uppercase sm:block">
                      {copy.times[id].window}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </LayoutGroup>
      </fieldset>

      <LengthSlider value={length} onChange={onLength} />
    </div>
  );
}

function LengthSlider({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const { t, num } = useI18n();
  const copy = t.onboarding.rhythm;
  const reduce = useReducedMotion();
  const pct = ((value - LENGTH_MIN) / (LENGTH_MAX - LENGTH_MIN)) * 100;
  const mood = copy.moods[lengthMood(value)];
  const spring = reduce
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 400, damping: 22 };

  return (
    <div className="mt-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <label htmlFor="kairo-length" className="text-[15px] font-medium text-fg">
            {copy.length}
          </label>
          <div className="relative mt-1 h-5 overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.p
                key={mood}
                className="text-[13px] text-muted"
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -14 }}
                transition={{ duration: 0.35, ease: EASE }}
              >
                {mood}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
        <p aria-hidden className="flex items-baseline gap-1.5 font-display leading-none text-fg">
          <AnimatedNumber value={value} className="text-[clamp(2.75rem,7vw,3.5rem)] tabular-nums" />
          <span className="font-sans text-sm text-muted">{copy.min}</span>
        </p>
      </div>

      <div className="group relative mt-5 h-8">
        {/* Visual track, inset by half the thumb so it lines up with the native input.
            Mirrored in Arabic, where the native range input runs right to left. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-[14px] top-1/2 h-2 -translate-y-1/2 rtl:-scale-x-100"
        >
          <div className="absolute inset-0 rounded-full bg-fg/10" />
          <motion.div
            className="absolute inset-0 origin-left rounded-full bg-accent"
            initial={false}
            animate={{ scaleX: pct / 100 }}
            transition={spring}
          />
          {[40, 55, 70, 85].map((m) => (
            <span
              key={m}
              className={`absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-300 ${m <= value ? "bg-on-accent/60" : "bg-fg/30"}`}
              style={{ left: `${((m - LENGTH_MIN) / (LENGTH_MAX - LENGTH_MIN)) * 100}%` }}
            />
          ))}
          <motion.div
            className="absolute inset-0"
            initial={false}
            animate={{ x: `${pct}%` }}
            transition={spring}
          >
            <span className="absolute top-1/2 left-0 block size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-accent bg-canvas shadow-[0_3px_0_0_var(--raised)] transition-[scale] duration-200 group-hover:scale-110 group-active:scale-125 group-has-[:focus-visible]:outline-2 group-has-[:focus-visible]:outline-offset-4 group-has-[:focus-visible]:outline-accent" />
          </motion.div>
        </div>

        <input
          id="kairo-length"
          type="range"
          min={LENGTH_MIN}
          max={LENGTH_MAX}
          step={LENGTH_STEP}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-valuetext={copy.minutes(num(value))}
          className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent opacity-0 [&::-moz-range-thumb]:size-7 [&::-moz-range-thumb]:border-0 [&::-webkit-slider-thumb]:size-7 [&::-webkit-slider-thumb]:appearance-none"
        />
      </div>

      <div
        aria-hidden
        className="mt-1 flex justify-between px-[2px] font-mono text-[10px] tracking-[0.2em] text-muted uppercase"
      >
        <span>
          {num(LENGTH_MIN)} {copy.min}
        </span>
        <span>
          {num(LENGTH_MAX)} {copy.min}
        </span>
      </div>
    </div>
  );
}

function AnimatedNumber({ value, className }: { value: number; className?: string }) {
  const { num } = useI18n();
  const reduce = useReducedMotion();
  const mv = useSpring(value, { stiffness: 220, damping: 20, mass: 0.6 });
  const shown = useTransform(mv, (v) => num(Math.round(v)));

  useEffect(() => {
    if (reduce) mv.jump(value);
    else mv.set(value);
  }, [mv, value, reduce]);

  return <motion.span className={className}>{shown}</motion.span>;
}
