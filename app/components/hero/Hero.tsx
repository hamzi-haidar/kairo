"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useI18n } from "@/app/lib/i18n";
import { DUR, EASE, SPRING_BOUNCY, SPRING_SOFT } from "@/app/lib/motion";
import { FOCUS_RING } from "@/app/lib/styles";
import { useAnchorScroll } from "../header/SiteHeader";
import { AssembleText } from "../motion/AssembleText";
import { Magnetic } from "../motion/Magnetic";
import { Scene } from "./Scene";
import styles from "./hero.module.css";

/** When the headline has finished assembling, roughly. */
const AFTER_HEADLINE = 1.3;

export function Hero() {
  const { t, locale } = useI18n();
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const onAnchor = useAnchorScroll();

  /* ---------------- Scroll ---------------- */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  // Gate for every positional transform: 0 with reduced motion, so only fades remain.
  // A motion value (not a conditional style) keeps server and client markup identical.
  const motionGate = useMotionValue(1);
  useEffect(() => {
    motionGate.set(reduce ? 0 : 1);
  }, [reduce, motionGate]);
  const fx = useTransform(() => scrollYProgress.get() * motionGate.get());

  // The section is 200svh with a 100svh sticky stage, so the pinned phase is progress 0 → 0.5.
  const headScale = useTransform(fx, [0, 0.32], [1, 0.82]);
  const headY = useTransform(fx, [0, 0.32], ["0%", "-18%"]);
  const headBlur = useTransform(fx, [0.04, 0.3], [0, 12]);
  const headFilter = useMotionTemplate`blur(${headBlur}px)`;
  const headOpacity = useTransform(scrollYProgress, [0.02, 0.28], [1, 0]);
  const darkness = useTransform(scrollYProgress, [0.12, 0.5], [0, 1]);
  const cueOpacity = useTransform(scrollYProgress, [0, 0.03], [1, 0]);

  /* ---------------- Pointer parallax ---------------- */
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, SPRING_SOFT);
  const sy = useSpring(my, SPRING_SOFT);
  // The headline floats a little toward the pointer and tilts with it.
  const headX = useTransform(sx, (v) => v * 14);
  const headTiltY = useTransform(sx, (v) => v * 6);
  const headTiltX = useTransform(sy, (v) => v * -5);

  useEffect(() => {
    if (reduce) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx.set((e.clientX / innerWidth) * 2 - 1);
      my.set((e.clientY / innerHeight) * 2 - 1);
    };
    const onLeave = () => {
      mx.set(0);
      my.set(0);
    };
    addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      onLeave();
    };
  }, [reduce, mx, my]);

  /* ---------------- Intro choreography ---------------- */
  // Same `initial` for everyone (hydration-safe); reduced motion keeps only the fade.
  const enter = (delay: number) =>
    reduce
      ? { opacity: { duration: DUR.base, delay: delay * 0.5 }, default: { duration: 0 } }
      : { ...SPRING_BOUNCY, delay, opacity: { duration: 0.5, delay } };

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-labelledby="hero-title"
      className="relative h-[200svh] min-h-[100svh] bg-canvas"
    >
      <div className="sticky top-0 h-[100svh] min-h-[100svh] overflow-hidden">
        <Scene progress={fx} pointer={{ x: sx, y: sy }} />

        {/* Fades to the page colour as the hills rise, for a seamless hand-off. */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-canvas"
          style={{ opacity: darkness }}
        />

        {/* Headline block */}
        <div className="absolute inset-0 z-10 flex items-center justify-center px-5 pb-[16svh] sm:px-8 sm:pb-[14svh]">
          <motion.div
            className="flex max-w-[64rem] flex-col items-center text-center will-change-transform"
            style={{
              scale: headScale,
              y: headY,
              x: headX,
              rotateX: headTiltX,
              rotateY: headTiltY,
              transformPerspective: 1000,
              opacity: headOpacity,
              filter: headFilter,
            }}
          >
            <motion.p
              className="flex items-center gap-3 font-mono text-[11px] tracking-[0.25em] text-muted uppercase"
              initial={{ opacity: 0, y: -30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={enter(0.1)}
            >
              <motion.span
                aria-hidden
                className="inline-block h-px w-8 origin-right bg-accent"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.8, delay: 0.3, ease: EASE }}
              />
              {t.hero.eyebrow}
              <motion.span
                aria-hidden
                className="inline-block h-px w-8 origin-left bg-accent"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.8, delay: 0.3, ease: EASE }}
              />
            </motion.p>

            <h1
              id="hero-title"
              className="mt-5 font-display text-[clamp(3.5rem,11vw,10rem)] leading-[0.95] tracking-[-0.02em] text-fg sm:mt-6"
            >
              <AssembleText
                key={locale}
                text={t.hero.title}
                accentWord={t.hero.accentWord}
                accentClassName="italic text-accent"
                trigger="mount"
                delay={0.25}
                stagger={0.045}
                seed={11}
              />
            </h1>

            <motion.p
              className="mt-6 max-w-[34ch] text-[1.0625rem] leading-relaxed text-pretty text-fg/80 sm:mt-8 sm:text-lg"
              initial={{ opacity: 0, x: -60 }}
              animate={{ opacity: 1, x: 0 }}
              transition={enter(AFTER_HEADLINE - 0.2)}
            >
              {t.hero.lead}
            </motion.p>

            <motion.div
              className="mt-9 flex flex-col items-center gap-5 sm:mt-10 sm:flex-row sm:gap-7"
              initial={{ opacity: 0, y: 60, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={enter(AFTER_HEADLINE)}
            >
              <Magnetic strength={0.45}>
                <motion.a
                  href="#onboarding"
                  onClick={onAnchor}
                  whileHover={reduce ? undefined : { scale: 1.06 }}
                  whileTap={reduce ? undefined : { scale: 0.92 }}
                  className={`group inline-flex items-center gap-2.5 rounded-full bg-fg px-7 py-3.5 text-[0.9375rem] font-medium text-canvas shadow-[0_6px_0_0_var(--accent)] transition-shadow hover:shadow-[0_3px_0_0_var(--accent)] ${FOCUS_RING}`}
                >
                  {t.hero.begin}
                  <svg
                    aria-hidden
                    viewBox="0 0 16 16"
                    className="size-4 transition-transform duration-300 group-hover:translate-y-0.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" />
                  </svg>
                </motion.a>
              </Magnetic>
              <Magnetic>
                <a
                  href="#story"
                  onClick={onAnchor}
                  className={`rounded-full px-2 py-1 text-[0.9375rem] text-muted underline decoration-fg/25 underline-offset-[6px] transition-colors duration-300 hover:text-fg hover:decoration-accent ${FOCUS_RING}`}
                >
                  {t.hero.what}
                </a>
              </Magnetic>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll cue */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center sm:bottom-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: DUR.slow, delay: AFTER_HEADLINE + 0.6, ease: EASE }}
        >
          <motion.div className="flex flex-col items-center gap-3" style={{ opacity: cueOpacity }}>
            <span className="font-mono text-[10px] tracking-[0.3em] text-muted uppercase">
              {t.hero.scroll}
            </span>
            <span className="relative block h-11 w-px bg-fg/20">
              <span
                className={`absolute top-0 left-1/2 block size-[5px] -translate-x-1/2 rounded-full bg-accent ${styles.cueDot}`}
              />
            </span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
