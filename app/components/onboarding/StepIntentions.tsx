"use client";

import { motion, useReducedMotion } from "motion/react";
import { useI18n } from "@/app/lib/i18n";
import { EASE } from "@/app/lib/motion";
import { FOCUS_RING, INTENTION_IDS, type IntentionId } from "./data";
import { IntentionIcon } from "./icons";
import { StepHeading, useFocusOnMount, type StepProps } from "./shared";

export function StepIntentions({
  autoFocus,
  headingId,
  selected,
  onToggle,
}: StepProps & {
  selected: IntentionId[];
  onToggle: (id: IntentionId) => void;
}) {
  const { t, num } = useI18n();
  const copy = t.onboarding.intentions;
  const headingRef = useFocusOnMount<HTMLHeadingElement>(autoFocus);
  const count = selected.length;

  return (
    <div>
      <StepHeading id={headingId} focusRef={headingRef} title={copy.title} sub={copy.sub} />

      <div
        role="group"
        aria-labelledby={headingId}
        className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3"
      >
        {INTENTION_IDS.map((id, i) => (
          <IntentionCard
            key={id}
            index={i}
            id={id}
            label={copy.items[id].label}
            blurb={copy.items[id].blurb}
            selected={selected.includes(id)}
            onToggle={onToggle}
          />
        ))}
      </div>

      <motion.p
        key={count}
        aria-live="polite"
        className="mt-4 font-mono text-[11px] tracking-[0.25em] text-muted uppercase"
        initial={{ scale: 1.15, opacity: 0.4 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 15 }}
      >
        {count === 0 ? copy.none : copy.picked(num(count), count)}
      </motion.p>
    </div>
  );
}

function IntentionCard({
  id,
  index,
  label,
  blurb,
  selected,
  onToggle,
}: {
  id: IntentionId;
  index: number;
  label: string;
  blurb: string;
  selected: boolean;
  onToggle: (id: IntentionId) => void;
}) {
  const reduce = useReducedMotion();
  // Cards drop in from alternating sides, then hop up and tilt when picked.
  const fromSide = index % 2 === 0 ? -60 : 60;

  return (
    <motion.button
      type="button"
      aria-pressed={selected}
      onClick={() => onToggle(id)}
      initial={reduce ? { opacity: 0 } : { opacity: 0, x: fromSide, y: -30, rotate: fromSide / 6 }}
      animate={{
        opacity: 1,
        x: 0,
        y: selected && !reduce ? -6 : 0,
        rotate: selected && !reduce ? (index % 2 === 0 ? -2 : 2) : 0,
      }}
      whileHover={reduce ? undefined : { y: selected ? -8 : -4, scale: 1.03 }}
      whileTap={reduce ? undefined : { scale: 0.92 }}
      transition={
        reduce
          ? { duration: 0.2 }
          : {
              type: "spring",
              stiffness: 380,
              damping: 14,
              mass: 0.7,
              delay: 0,
              opacity: { duration: 0.3, delay: 0.05 + index * 0.06 },
              x: { type: "spring", stiffness: 220, damping: 16, delay: 0.05 + index * 0.06 },
            }
      }
      className={`group relative flex min-h-[8.5rem] cursor-pointer flex-col rounded-2xl border p-4 text-start transition-[background-color,border-color,box-shadow] duration-300 sm:min-h-[9.5rem] sm:p-5 ${FOCUS_RING} ${
        selected
          ? "border-accent bg-accent/12 shadow-[0_6px_0_0_var(--accent)]"
          : "border-fg/10 bg-canvas shadow-[0_4px_0_0_var(--raised)] hover:border-fg/25"
      }`}
    >
      <motion.span
        aria-hidden
        className={`grid size-10 place-items-center rounded-xl transition-colors duration-300 ${
          selected ? "bg-accent text-on-accent" : "bg-fg/6 text-muted group-hover:text-fg"
        }`}
        initial={false}
        animate={
          reduce
            ? undefined
            : { rotate: selected ? [0, -18, 12, -6, 0] : 0, scale: selected ? 1.12 : 1 }
        }
        transition={{ type: "spring", stiffness: 500, damping: 12 }}
      >
        <IntentionIcon id={id} className="size-5" />
      </motion.span>

      <span className="mt-auto pt-4 text-[15px] font-medium text-fg">{label}</span>
      <span className="mt-1 text-[13px] leading-snug text-muted">{blurb}</span>

      {/* checkmark */}
      <span
        aria-hidden
        className={`absolute end-3 top-3 grid size-6 place-items-center rounded-full border transition-[background-color,border-color] duration-300 ${
          selected ? "border-transparent bg-accent text-on-accent" : "border-fg/15 text-transparent"
        }`}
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
            initial={false}
            animate={{ pathLength: selected ? 1 : 0, opacity: selected ? 1 : 0 }}
            transition={{
              duration: reduce ? 0 : 0.35,
              ease: EASE,
              delay: selected && !reduce ? 0.08 : 0,
            }}
          />
        </svg>
      </span>
    </motion.button>
  );
}
