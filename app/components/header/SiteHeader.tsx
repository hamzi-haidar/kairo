"use client";

import { useState, type MouseEvent } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useLenis } from "lenis/react";
import { useI18n } from "@/app/lib/i18n";
import { CursorRing } from "../motion/CursorRing";
import { Magnetic } from "../motion/Magnetic";
import { LanguageMenu } from "./LanguageMenu";
import { ThemeToggle } from "./ThemeToggle";
import { FOCUS_RING } from "@/app/lib/styles";

/** Smooth-scroll in-page links with Lenis when it is running; plain anchors otherwise. */
export function useAnchorScroll() {
  const lenis = useLenis();
  return (e: MouseEvent<HTMLAnchorElement>) => {
    const hash = e.currentTarget.getAttribute("href");
    if (!lenis || !hash?.startsWith("#")) return;
    const target = document.querySelector<HTMLElement>(hash);
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, {
      duration: 1.6,
      onComplete: () => {
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
        history.replaceState(null, "", hash);
      },
    });
  };
}

/** Fixed top bar: hides while scrolling down, slides back on scroll up. */
export function SiteHeader() {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const onAnchor = useAnchorScroll();
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
  const [hidden, setHidden] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    const next = y > prev && y > 160;
    setHidden((h) => (h === next ? h : next));
  });

  return (
    <>
      <CursorRing />
      <motion.header
        className="fixed inset-x-0 top-0 z-50"
        initial={reduce ? { opacity: 0 } : { y: -90, opacity: 0 }}
        animate={{ y: hidden && !reduce ? -90 : 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 26, delay: hidden ? 0 : 0.05 }}
      >
        <nav
          aria-label="Main"
          className="mx-auto flex max-w-[110rem] items-center justify-between gap-3 px-4 py-4 sm:px-8 sm:py-5 lg:px-12"
        >
          <Magnetic>
            <a
              href="#top"
              onClick={onAnchor}
              aria-label={t.header.home}
              className={`group inline-flex items-baseline gap-[3px] rounded-sm font-display text-[1.75rem] leading-none tracking-[-0.02em] text-fg ${FOCUS_RING}`}
            >
              kairo
              <span
                aria-hidden
                className="inline-block size-[6px] -translate-y-px rounded-full bg-accent transition-transform duration-300 group-hover:scale-150"
              />
            </a>
          </Magnetic>

          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href="#onboarding"
              onClick={onAnchor}
              className={`hidden rounded-full px-3 py-2 font-mono text-[11px] tracking-[0.25em] text-muted uppercase transition-colors hover:text-fg md:inline-block ${FOCUS_RING}`}
            >
              {t.header.skip}
            </a>
            <LanguageMenu />
            <ThemeToggle />
          </div>
        </nav>
        <motion.div
          aria-hidden
          className="h-[2px] origin-left bg-accent rtl:origin-right"
          style={{ scaleX: progress }}
        />
      </motion.header>
    </>
  );
}
