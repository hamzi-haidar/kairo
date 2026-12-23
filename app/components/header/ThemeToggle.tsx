"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useI18n } from "@/app/lib/i18n";
import { readTheme, switchTheme, type Theme } from "@/app/lib/theme";
import { FOCUS_RING } from "@/app/lib/styles";

/** Day/night switch. The new theme spreads out in a circle from the button. */
export function ThemeToggle() {
  const { t } = useI18n();
  const reduce = useReducedMotion() ?? false;
  const [theme, setTheme] = useState<Theme>("night");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing with the theme set before hydration
    setTheme(readTheme());
  }, []);

  const toggle = (e: MouseEvent<HTMLButtonElement>) => {
    const next: Theme = theme === "night" ? "day" : "night";
    const r = e.currentTarget.getBoundingClientRect();
    switchTheme(next, { x: r.left + r.width / 2, y: r.top + r.height / 2 }, !reduce, () =>
      setTheme(next),
    );
  };

  const isNight = theme === "night";

  return (
    <motion.button
      type="button"
      onClick={toggle}
      aria-label={isNight ? t.header.toDay : t.header.toNight}
      whileTap={reduce ? undefined : { scale: 0.85, rotate: -20 }}
      whileHover={reduce ? undefined : { rotate: 15 }}
      className={`relative grid size-11 place-items-center overflow-hidden rounded-full border border-fg/15 bg-canvas/60 text-fg backdrop-blur-md transition-colors hover:border-fg/35 ${FOCUS_RING}`}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.svg
          key={theme}
          aria-hidden
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          initial={reduce ? { opacity: 0 } : { y: 24, rotate: -90, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={reduce ? { opacity: 0 } : { y: -24, rotate: 90, opacity: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 16 }}
        >
          {isNight ? (
            <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" />
          ) : (
            <>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" />
            </>
          )}
        </motion.svg>
      </AnimatePresence>
    </motion.button>
  );
}
