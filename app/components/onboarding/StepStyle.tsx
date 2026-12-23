"use client";

import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { useI18n } from "@/app/lib/i18n";
import { EASE } from "@/app/lib/motion";
import { Tilt } from "../motion/Tilt";
import { THEME_IDS, THEMES, type Choices, type ThemeId } from "./data";
import { PlayIcon } from "./icons";
import { StepHeading, useFocusOnMount, type StepProps } from "./shared";

export function StepStyle({
  autoFocus,
  headingId,
  choices,
  onTheme,
}: StepProps & { choices: Choices; onTheme: (t: ThemeId) => void }) {
  const { t } = useI18n();
  const copy = t.onboarding.style;
  const reduce = useReducedMotion();
  const headingRef = useFocusOnMount<HTMLHeadingElement>(autoFocus);

  return (
    <div>
      <StepHeading id={headingId} focusRef={headingRef} title={copy.title} sub={copy.sub} />

      <div className="mt-8 grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] sm:items-stretch">
        <fieldset>
          <legend className="sr-only">{copy.legend}</legend>
          <LayoutGroup id="kairo-theme">
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-1">
              {THEME_IDS.map((id, i) => {
                const theme = THEMES[id];
                const active = id === choices.theme;
                return (
                  <motion.label
                    key={id}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 16, delay: i * 0.08 }}
                    className={`relative isolate flex cursor-pointer flex-col items-center gap-2 rounded-2xl border px-2 py-3 text-center transition-colors duration-300 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-accent sm:flex-row sm:gap-4 sm:px-4 sm:text-start ${
                      active ? "border-transparent" : "border-fg/10 hover:border-fg/25"
                    }`}
                  >
                    <input
                      type="radio"
                      name="kairo-theme"
                      value={id}
                      checked={active}
                      onChange={() => onTheme(id)}
                      className="sr-only"
                    />
                    {active ? (
                      <motion.span
                        layoutId="theme-indicator"
                        aria-hidden
                        className="absolute -inset-px -z-10 rounded-2xl border-2 bg-fg/5"
                        style={{ borderColor: theme.colors[0] }}
                        transition={
                          reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 22 }
                        }
                      />
                    ) : null}
                    {/* Swatch: three flat slices of the theme. */}
                    <motion.span
                      aria-hidden
                      className="relative size-9 shrink-0 overflow-hidden rounded-full"
                      style={{ backgroundColor: theme.colors[1] }}
                      initial={false}
                      animate={
                        reduce ? undefined : { scale: active ? 1.15 : 1, rotate: active ? 180 : 0 }
                      }
                      transition={{ type: "spring", stiffness: 260, damping: 12 }}
                    >
                      <span
                        className="absolute inset-y-0 start-0 w-1/2"
                        style={{ backgroundColor: theme.colors[0] }}
                      />
                      <span
                        className="absolute inset-x-0 bottom-0 h-1/2"
                        style={{ backgroundColor: theme.colors[2] }}
                      />
                      <span
                        className="absolute inset-[30%] rounded-full"
                        style={{ backgroundColor: theme.surface }}
                      />
                    </motion.span>
                    <span className="flex flex-col">
                      <span className={`text-sm font-medium ${active ? "text-fg" : "text-muted"}`}>
                        {copy.themes[id].label}
                      </span>
                      <span className="hidden text-[13px] text-muted sm:block">
                        {copy.themes[id].blurb}
                      </span>
                    </span>
                  </motion.label>
                );
              })}
            </div>
          </LayoutGroup>
        </fieldset>

        <ThemePreview choices={choices} />
      </div>
    </div>
  );
}

/** A mock of the in-session screen, recoloured live with the chosen theme. */
function ThemePreview({ choices }: { choices: Choices }) {
  const { t, num } = useI18n();
  const copy = t.onboarding.style;
  const reduce = useReducedMotion();
  const theme = THEMES[choices.theme];
  const [a, , c] = theme.colors;
  const tr = { duration: reduce ? 0.2 : 0.6, ease: EASE };
  const firstIntention = choices.intentions[0];
  const intention = firstIntention
    ? t.onboarding.intentions.items[firstIntention].label
    : t.onboarding.intentions.items["deep-work"].label;
  const name = choices.name.trim() || copy.you;
  const R = 42;
  const C = 2 * Math.PI * R;

  return (
    <Tilt>
      <motion.div
        aria-label={copy.preview(copy.themes[choices.theme].label)}
        role="img"
        className="relative overflow-hidden rounded-2xl p-5 shadow-[0_8px_0_0_var(--raised)]"
        initial={false}
        animate={{ backgroundColor: theme.surface }}
        transition={tr}
      >
        <div aria-hidden className="relative flex items-center justify-between">
          <span className="font-mono text-[10px] tracking-[0.25em] text-[#9aa6b8] uppercase">
            {copy.nowFocusing}
          </span>
          <motion.span
            className="size-2 animate-pulse rounded-full"
            initial={false}
            animate={{ backgroundColor: a }}
            transition={tr}
          />
        </div>

        <div aria-hidden className="relative mt-4 flex items-center gap-5">
          <svg viewBox="0 0 100 100" className="size-24 shrink-0 -rotate-90">
            <circle
              cx="50"
              cy="50"
              r={R}
              fill="none"
              stroke="rgb(255 255 255 / 0.1)"
              strokeWidth="7"
            />
            <motion.circle
              key={choices.theme}
              cx="50"
              cy="50"
              r={R}
              fill="none"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={C}
              initial={{ strokeDashoffset: reduce ? C * 0.38 : C, stroke: a }}
              animate={{ strokeDashoffset: C * 0.38, stroke: a }}
              transition={{ duration: reduce ? 0 : 1.2, ease: EASE }}
            />
          </svg>
          <div className="min-w-0">
            <p className="font-display text-4xl leading-none text-[#e9e4d4] tabular-nums">
              {num(choices.length)}:{num(0)}
              {num(0)}
            </p>
            <p className="mt-2 truncate text-[13px] text-[#9aa6b8]">
              {intention} · {name}
            </p>
          </div>
        </div>

        <div aria-hidden className="relative mt-5 flex items-center gap-3">
          <motion.span
            className="grid size-9 place-items-center rounded-full text-[#0b1524]"
            initial={false}
            animate={{ backgroundColor: a, scale: [1, 1.12, 1] }}
            transition={{ backgroundColor: tr, scale: { duration: 1.6, repeat: Infinity } }}
          >
            <PlayIcon className="size-3.5 translate-x-px" />
          </motion.span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full w-full origin-left rounded-full rtl:origin-right"
              initial={false}
              animate={{ backgroundColor: c, scaleX: 0.62 }}
              transition={tr}
            />
          </div>
        </div>
      </motion.div>
    </Tilt>
  );
}
