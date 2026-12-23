"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useI18n, type Dictionary } from "@/app/lib/i18n";
import { EASE } from "@/app/lib/motion";
import { StepHeading, useFocusOnMount, type StepProps } from "./shared";

export type GreetingKey = "morning" | "afternoon" | "evening" | "late";

export function greetingForHour(hour: number): GreetingKey {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 22) return "evening";
  return "late";
}

function greetingText(copy: Dictionary["onboarding"]["name"], key: GreetingKey | null) {
  if (!key) return { prefix: copy.hello, end: copy.end };
  return { prefix: copy[key], end: key === "late" ? copy.lateEnd : copy.end };
}

export function StepName({
  autoFocus,
  headingId,
  name,
  onChange,
  greeting,
}: StepProps & {
  name: string;
  onChange: (name: string) => void;
  greeting: GreetingKey | null;
}) {
  const { t, locale } = useI18n();
  const copy = t.onboarding.name;
  const reduce = useReducedMotion();
  const inputRef = useFocusOnMount<HTMLInputElement>(autoFocus);
  const trimmed = name.trim();
  const g = greetingText(copy, greeting);
  // Arabic letters must stay joined, so they pop in as one word instead of one by one.
  const pieces = locale === "ar" ? [trimmed] : Array.from(trimmed);

  return (
    <div>
      <StepHeading id={headingId} title={copy.title} sub={copy.sub} />

      <div className="relative mt-8">
        <input
          ref={inputRef}
          id="kairo-name"
          name="given-name"
          type="text"
          value={name}
          onChange={(e) => onChange(e.target.value)}
          autoComplete="given-name"
          autoCapitalize="words"
          spellCheck={false}
          enterKeyHint="next"
          maxLength={32}
          placeholder=" "
          className="peer block h-[68px] w-full rounded-2xl border border-fg/15 bg-canvas px-5 pt-6 text-lg text-fg transition-[border-color,box-shadow] duration-300 outline-none placeholder:text-transparent hover:border-fg/30 focus:border-accent focus:shadow-[0_4px_0_0_var(--accent)]"
        />
        <label
          htmlFor="kairo-name"
          className="pointer-events-none absolute start-5 top-0 origin-top-left translate-y-[22px] text-base text-muted transition-[translate,scale,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] peer-focus:translate-y-[11px] peer-focus:scale-75 peer-focus:text-accent peer-[:not(:placeholder-shown)]:translate-y-[11px] peer-[:not(:placeholder-shown)]:scale-75 rtl:origin-top-right"
        >
          {copy.label}
        </label>

        {/* little confirmation tick once there is a name */}
        <AnimatePresence>
          {trimmed ? (
            <motion.span
              aria-hidden
              className="absolute end-4 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-accent text-on-accent"
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0, rotate: -180 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0, rotate: 180 }}
              transition={
                reduce ? { duration: 0.2 } : { type: "spring", stiffness: 500, damping: 14 }
              }
            >
              <svg
                viewBox="0 0 16 16"
                className="size-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <motion.path
                  d="M3.5 8.5l3 3 6-7"
                  initial={{ pathLength: reduce ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.35, ease: EASE, delay: 0.1 }}
                />
              </svg>
            </motion.span>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Live greeting: each typed letter bounces in */}
      <div aria-hidden className="mt-6 min-h-[3.25rem] sm:min-h-[3.75rem]">
        <AnimatePresence initial={false}>
          {trimmed ? (
            <motion.p
              key="greeting"
              className="font-display text-[clamp(1.75rem,4.5vw,2.5rem)] leading-[1.1] tracking-[-0.01em] text-muted"
              initial={reduce ? { opacity: 0 } : { opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, x: 40 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
            >
              {g.prefix}
              {locale === "ar" ? "،" : ","}{" "}
              <span className="relative inline-block text-fg italic">
                {pieces.map((ch, i) => (
                  <motion.span
                    key={`${i}-${ch}`}
                    className="inline-block whitespace-pre"
                    initial={reduce ? false : { opacity: 0, y: -40, scale: 0.4, rotate: -25 }}
                    animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 520, damping: 12, mass: 0.6 }}
                  >
                    {ch}
                  </motion.span>
                ))}
                <motion.span
                  className="absolute start-0 -bottom-1 h-[3px] w-full origin-left rounded-full bg-accent rtl:origin-right"
                  initial={{ scaleX: reduce ? 1 : 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.8, ease: EASE, delay: 0.15 }}
                />
              </span>
              {g.end}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
