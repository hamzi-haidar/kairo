"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { useI18n } from "@/app/lib/i18n";
import { EASE, SPRING_BOUNCY } from "@/app/lib/motion";
import { Magnetic } from "../motion/Magnetic";
import { Constellation } from "./Constellation";
import { FOCUS_RING, INTENTION_IDS, THEMES, type Choices } from "./data";
import { ArrowIcon, PlayIcon } from "./icons";
import { useFocusOnMount, type StepProps } from "./shared";

export function StepDone({
  autoFocus,
  headingId,
  choices,
  onEdit,
}: StepProps & { choices: Choices; onEdit: () => void }) {
  const { t, num, locale } = useI18n();
  const copy = t.onboarding.done;
  const reduce = useReducedMotion();
  const headingRef = useFocusOnMount<HTMLHeadingElement>(autoFocus);
  const [started, setStarted] = useState(false);

  const name = choices.name.trim() || copy.friend;
  const time = t.onboarding.rhythm.times[choices.time];
  const themeLabel = t.onboarding.style.themes[choices.theme].label;
  const wants = t.onboarding.joinList(
    INTENTION_IDS.filter((id) => choices.intentions.includes(id)).map(
      (id) => t.onboarding.intentions.items[id].phrase,
    ),
  );
  const chips = [time.label, copy.minChip(num(choices.length)), copy.themeChip(themeLabel)];

  const rise = (delay: number, x = 0) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 30, x, scale: 0.9 },
    animate: { opacity: 1, y: 0, x: 0, scale: 1 },
    transition: reduce ? { duration: 0.3 } : { ...SPRING_BOUNCY, delay },
  });

  return (
    <div className="text-center">
      <div className="-mx-2 -mt-2 sm:-mx-6">
        <Constellation colors={THEMES[choices.theme].colors} />
      </div>

      <motion.p
        {...rise(0.35)}
        className="font-mono text-[11px] tracking-[0.25em] text-muted uppercase"
      >
        {copy.eyebrow}
      </motion.p>
      <motion.h3
        {...rise(0.45)}
        id={headingId}
        ref={headingRef}
        tabIndex={-1}
        className="mt-3 font-display text-[clamp(2.5rem,7vw,4.25rem)] leading-[1] tracking-[-0.02em] text-fg focus:outline-none"
      >
        {copy.welcome}
        <em className="pe-1 text-accent italic">{name}</em>
        {locale === "ar" ? "!" : "."}
      </motion.h3>
      <motion.p
        {...rise(0.6)}
        className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-muted sm:text-base"
      >
        <span className="text-fg">{time.plural}</span>
        {locale === "ar" ? "، " : ", "}
        <span className="text-fg">{copy.sessions(num(choices.length))}</span>
        {locale === "ar" ? "، " : ", "}
        {copy.moreTimeFor}
        {locale === "ar" ? "" : " "}
        <span className="text-fg">{wants || copy.whatMatters}</span>. {copy.noise}
      </motion.p>

      <ul className="mt-6 flex flex-wrap justify-center gap-2" aria-label={copy.setup}>
        {chips.map((chip, i) => (
          <motion.li
            key={chip}
            {...rise(0.72 + i * 0.1, i === 0 ? -60 : i === 2 ? 60 : 0)}
            className="rounded-full border border-fg/15 bg-canvas px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-muted uppercase"
          >
            {chip}
          </motion.li>
        ))}
      </ul>

      <motion.div
        {...rise(1)}
        className="mt-9 flex flex-col-reverse items-center justify-center gap-3 sm:flex-row"
      >
        <button
          type="button"
          onClick={onEdit}
          className={`group inline-flex h-12 items-center gap-2 rounded-full border border-fg/15 px-6 text-sm text-fg transition-colors duration-300 hover:border-fg/35 ${FOCUS_RING}`}
        >
          <ArrowIcon
            flip
            className="size-4 transition-transform duration-300 group-hover:-translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:translate-x-0.5"
          />
          {copy.edit}
        </button>

        <Magnetic strength={0.4}>
          <motion.button
            type="button"
            onClick={() => setStarted(true)}
            aria-disabled={started}
            whileHover={reduce || started ? undefined : { scale: 1.05 }}
            whileTap={reduce || started ? undefined : { scale: 0.92 }}
            className={`relative inline-flex h-12 min-w-[15.5rem] items-center justify-center overflow-visible rounded-full px-7 text-sm font-medium transition-[background-color,color,box-shadow] duration-500 ${FOCUS_RING} ${
              started
                ? "bg-accent text-on-accent shadow-[0_3px_0_0_var(--raised)]"
                : "bg-fg text-canvas shadow-[0_6px_0_0_var(--accent)]"
            }`}
          >
            {/* ripple rings on confirm */}
            <AnimatePresence>
              {started && !reduce
                ? [0, 0.15].map((d) => (
                    <motion.span
                      key={d}
                      aria-hidden
                      className="pointer-events-none absolute inset-0 rounded-full border-2 border-accent"
                      initial={{ opacity: 0.9, scale: 1 }}
                      animate={{ opacity: 0, scale: 1.6 }}
                      transition={{ duration: 0.9, ease: EASE, delay: d }}
                    />
                  ))
                : null}
            </AnimatePresence>
            <AnimatePresence mode="wait" initial={false}>
              {started ? (
                <motion.span
                  key="started"
                  className="inline-flex items-center gap-2"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.6 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={SPRING_BOUNCY}
                >
                  <svg
                    viewBox="0 0 16 16"
                    aria-hidden
                    className="size-4"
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
                      transition={{ duration: 0.4, ease: EASE, delay: 0.15 }}
                    />
                  </svg>
                  {copy.started}
                </motion.span>
              ) : (
                <motion.span
                  key="start"
                  className="inline-flex items-center gap-2"
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.6 }}
                  transition={{ duration: 0.2 }}
                >
                  <PlayIcon className="size-3.5 rtl:-scale-x-100" />
                  {copy.start}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </Magnetic>
      </motion.div>

      <p aria-live="polite" className="mt-5 min-h-5 text-[13px] text-muted">
        {started ? (
          <motion.span
            className="inline-block"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SPRING_BOUNCY, delay: 0.2 }}
          >
            {copy.startedNote(num(choices.length))}
          </motion.span>
        ) : null}
      </p>
    </div>
  );
}
