"use client";

import {
  AnimatePresence,
  MotionConfig,
  motion,
  useAnimate,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
  type Variants,
} from "motion/react";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useI18n } from "@/app/lib/i18n";
import { AssembleText } from "../motion/AssembleText";
import { Reveal } from "../motion/Reveal";
import {
  DEFAULT_CHOICES,
  FOCUS_RING,
  isStepValid,
  LAST_STEP,
  STEP_IDS,
  type Choices,
  type IntentionId,
} from "./data";
import { ArrowIcon } from "./icons";
import { ProgressHeader } from "./ProgressHeader";
import { StepDone } from "./StepDone";
import { StepIntentions } from "./StepIntentions";
import { greetingForHour, StepName, type GreetingKey } from "./StepName";
import { StepRhythm } from "./StepRhythm";
import { StepStyle } from "./StepStyle";

/** Steps swing in from the side you are heading to; `custom` is ±1 (already mirrored for RTL). */
const slide: Variants = {
  enter: (dir: number) => ({ x: dir * 120, rotate: dir * 4, opacity: 0, scale: 0.96 }),
  center: {
    x: 0,
    rotate: 0,
    opacity: 1,
    scale: 1,
    transition: { type: "spring", stiffness: 260, damping: 22, opacity: { duration: 0.25 } },
  },
  exit: (dir: number) => ({
    x: dir * -120,
    rotate: dir * -4,
    opacity: 0,
    scale: 0.96,
    transition: { duration: 0.2, ease: [0.4, 0, 1, 1] },
  }),
};

const fade: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.25 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

/** Time-of-day greeting, computed on the client only (avoids hydration mismatch). */
function useGreeting(): GreetingKey | null {
  const [greeting, setGreeting] = useState<GreetingKey | null>(null);
  useEffect(() => {
    const update = () => setGreeting(greetingForHour(new Date().getHours()));
    const frame = requestAnimationFrame(update);
    const id = window.setInterval(update, 60_000);
    return () => {
      cancelAnimationFrame(frame);
      window.clearInterval(id);
    };
  }, []);
  return greeting;
}

/** Observed pixel height of an element, so the card can spring between step heights. */
function useMeasuredHeight<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [height, setHeight] = useState<number | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      setHeight(entry.borderBoxSize?.[0]?.blockSize ?? el.offsetHeight);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, height] as const;
}

export function Onboarding() {
  const { t, num, dir, locale } = useI18n();
  const copy = t.onboarding;
  const reduce = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [navigated, setNavigated] = useState(false);
  const [nudge, setNudge] = useState(0);
  const [choices, setChoices] = useState<Choices>(DEFAULT_CHOICES);
  const greeting = useGreeting();
  const [contentRef, contentHeight] = useMeasuredHeight<HTMLDivElement>();

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });

  const valid = isStepValid(step, choices);
  const hint = copy.hints[step];
  const headingId = `onboarding-step-${STEP_IDS[step]}`;
  const slideDir = direction * (dir === "rtl" ? -1 : 1);

  const update = <K extends keyof Choices>(key: K, value: Choices[K]) =>
    setChoices((c) => ({ ...c, [key]: value }));

  const toggleIntention = (id: IntentionId) =>
    setChoices((c) => ({
      ...c,
      intentions: c.intentions.includes(id)
        ? c.intentions.filter((x) => x !== id)
        : [...c.intentions, id],
    }));

  const goTo = (to: number) => {
    if (to === step || to < 0 || to > LAST_STEP) return;
    setDirection(to > step ? 1 : -1);
    setNavigated(true);
    setStep(to);
  };

  const next = () => {
    if (step >= LAST_STEP) return;
    if (!valid) {
      setNudge((n) => n + 1);
      return;
    }
    goTo(step + 1);
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    next();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
    if (e.key !== "Enter" || e.nativeEvent.isComposing || e.defaultPrevented) return;
    const target = e.target as HTMLElement;
    // Buttons and links keep their own Enter behaviour (toggle a card, go back...).
    if (target.closest("button, a, [role='button']")) return;
    e.preventDefault();
    next();
  };

  const stepProps = { autoFocus: navigated, headingId };
  const title = copy.title;

  return (
    <section
      ref={sectionRef}
      id="onboarding"
      aria-labelledby="onboarding-title"
      className="relative isolate overflow-hidden bg-canvas px-4 py-24 sm:px-8 sm:py-32 lg:py-40 2xl:py-48"
    >
      <FloatingShapes progress={scrollYProgress} />

      <MotionConfig reducedMotion="user">
        <div className="mx-auto w-full max-w-180">
          <header className="text-center">
            <Reveal from="above" distance={40}>
              <p className="font-mono text-[11px] tracking-[0.25em] text-muted uppercase">
                {copy.eyebrow}
              </p>
            </Reveal>
            <h2
              id="onboarding-title"
              className="mt-5 font-display text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.95] tracking-[-0.02em] text-fg"
            >
              <AssembleText
                key={locale}
                text={`${title.before}${title.em}${title.after}`}
                accentWord={title.before.trim().split(" ").length}
                accentClassName="italic text-accent"
                seed={17}
              />
            </h2>
            <Reveal from="below" delay={0.3}>
              <p className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-muted sm:text-base">
                {copy.lead}
              </p>
            </Reveal>
          </header>

          <Reveal from="below" distance={140} className="relative mt-12 sm:mt-16">
            <div className="relative overflow-hidden rounded-3xl border border-fg/10 bg-surface shadow-[0_12px_0_0_var(--raised)]">
              <form
                noValidate
                aria-label={copy.formLabel}
                onSubmit={onSubmit}
                onKeyDown={onKeyDown}
                className="p-5 sm:p-10"
              >
                <ProgressHeader step={step} />

                <p className="sr-only" aria-live="polite" aria-atomic="true">
                  {copy.stepStatus(num(step + 1), num(STEP_IDS.length), copy.steps[step])}
                </p>

                {/* height springs between steps; padding keeps focus rings un-clipped */}
                <motion.div
                  className="-mx-3 mt-6 overflow-hidden sm:-mx-4 sm:mt-8"
                  initial={false}
                  animate={{ height: contentHeight ?? "auto" }}
                  transition={
                    reduce
                      ? { duration: 0.2 }
                      : { type: "spring", stiffness: 210, damping: 24, mass: 0.9 }
                  }
                >
                  <div ref={contentRef} className="px-3 py-3 sm:px-4">
                    <AnimatePresence mode="wait" custom={slideDir} initial={false}>
                      <motion.div
                        key={step}
                        custom={slideDir}
                        variants={reduce ? fade : slide}
                        initial="enter"
                        animate="center"
                        exit="exit"
                      >
                        {step === 0 ? (
                          <StepName
                            {...stepProps}
                            name={choices.name}
                            onChange={(v) => update("name", v)}
                            greeting={greeting}
                          />
                        ) : step === 1 ? (
                          <StepIntentions
                            {...stepProps}
                            selected={choices.intentions}
                            onToggle={toggleIntention}
                          />
                        ) : step === 2 ? (
                          <StepRhythm
                            {...stepProps}
                            time={choices.time}
                            length={choices.length}
                            onTime={(v) => update("time", v)}
                            onLength={(n) => update("length", n)}
                          />
                        ) : step === 3 ? (
                          <StepStyle
                            {...stepProps}
                            choices={choices}
                            onTheme={(v) => update("theme", v)}
                          />
                        ) : (
                          <StepDone {...stepProps} choices={choices} onEdit={() => goTo(0)} />
                        )}
                      </motion.div>
                    </AnimatePresence>

                    {step < LAST_STEP ? (
                      <div className="mt-8 flex items-center gap-3 border-t border-fg/10 pt-6 sm:mt-10">
                        {step > 0 ? (
                          <motion.button
                            type="button"
                            onClick={() => goTo(step - 1)}
                            whileTap={reduce ? undefined : { scale: 0.92 }}
                            className={`group inline-flex h-12 items-center gap-2 rounded-full border border-fg/15 px-4 text-sm text-fg transition-colors duration-300 hover:border-fg/35 sm:px-5 ${FOCUS_RING}`}
                          >
                            <ArrowIcon
                              flip
                              className="size-4 transition-transform duration-300 group-hover:-translate-x-1 rtl:-scale-x-100 rtl:group-hover:translate-x-1"
                            />
                            <span>{copy.back}</span>
                          </motion.button>
                        ) : null}

                        <div className="ms-auto flex items-center gap-4">
                          <AnimatePresence mode="popLayout" initial={false}>
                            {!valid && hint ? (
                              <motion.p
                                key={`hint-${step}`}
                                id="onboarding-hint"
                                className="hidden font-mono text-[10px] tracking-[0.2em] text-muted uppercase sm:block"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.25 }}
                              >
                                <motion.span
                                  key={nudge}
                                  className="inline-block"
                                  animate={
                                    nudge > 0 && !reduce
                                      ? {
                                          x: [0, -8, 8, -5, 5, 0],
                                          color: ["var(--accent)", "var(--muted)"],
                                        }
                                      : { x: 0 }
                                  }
                                  transition={{ duration: 0.45 }}
                                >
                                  {hint}
                                </motion.span>
                              </motion.p>
                            ) : valid && step !== 1 ? (
                              <motion.p
                                key="enter-hint"
                                aria-hidden
                                className="hidden font-mono text-[10px] tracking-[0.2em] text-muted uppercase md:block"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.25 }}
                              >
                                {copy.press}{" "}
                                <kbd className="rounded border border-fg/15 px-1.5 py-0.5 font-mono text-fg">
                                  {copy.enterKey}
                                </kbd>
                              </motion.p>
                            ) : null}
                          </AnimatePresence>

                          <ContinueButton
                            valid={valid}
                            nudge={nudge}
                            label={step === LAST_STEP - 1 ? copy.finish : copy.next}
                            describedBy={!valid && hint ? "onboarding-hint" : undefined}
                          />
                        </div>
                      </div>
                    ) : null}
                  </div>
                </motion.div>
              </form>
            </div>
          </Reveal>
        </div>
      </MotionConfig>
    </section>
  );
}

function ContinueButton({
  valid,
  nudge,
  label,
  describedBy,
}: {
  valid: boolean;
  nudge: number;
  label: string;
  describedBy?: string;
}) {
  const reduce = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLButtonElement>();

  // A "not yet" shake when someone tries to continue too early.
  useEffect(() => {
    if (nudge === 0 || reduce || !scope.current) return;
    animate(
      scope.current,
      { x: [0, -8, 8, -5, 5, 0], rotate: [0, -3, 3, -2, 2, 0] },
      { duration: 0.45 },
    );
  }, [nudge, reduce, animate, scope]);

  return (
    <motion.button
      ref={scope}
      type="submit"
      aria-disabled={!valid}
      aria-describedby={describedBy}
      whileHover={valid && !reduce ? { scale: 1.05 } : undefined}
      whileTap={valid && !reduce ? { scale: 0.92 } : undefined}
      className={`group relative inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-medium transition-[background-color,color,box-shadow] duration-300 sm:px-7 ${FOCUS_RING} ${
        valid
          ? "bg-fg text-canvas shadow-[0_5px_0_0_var(--accent)]"
          : "cursor-not-allowed bg-fg/8 text-muted ring-1 ring-fg/10 ring-inset"
      }`}
    >
      <span>{label}</span>
      <ArrowIcon
        className={`size-4 transition-transform duration-300 rtl:-scale-x-100 ${valid ? "group-hover:translate-x-1 rtl:group-hover:-translate-x-1" : "opacity-50"}`}
      />
    </motion.button>
  );
}

/** Flat shapes drifting at different speeds behind the wizard: cheap parallax depth. */
function FloatingShapes({ progress }: { progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const a = useTransform(progress, [0, 1], [180, -220]);
  const b = useTransform(progress, [0, 1], [-120, 260]);
  const c = useTransform(progress, [0, 1], [300, -340]);
  const spin = useTransform(progress, [0, 1], [0, 220]);
  if (reduce) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <motion.div
        className="absolute start-[6%] top-[14%] size-24 rounded-full border-[10px] border-accent/30"
        style={{ y: a }}
      />
      <motion.div
        className="absolute end-[8%] top-[30%] size-16 rounded-2xl bg-fg/8"
        style={{ y: b, rotate: spin }}
      />
      <motion.div
        className="absolute start-[12%] top-[62%] size-10 rounded-full bg-accent/40"
        style={{ y: c }}
      />
      <motion.div
        className="absolute end-[14%] top-[72%] h-24 w-12 rounded-t-full bg-fg/6"
        style={{ y: a, rotate: spin }}
      />
    </div>
  );
}
