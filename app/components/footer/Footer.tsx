"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useI18n } from "@/app/lib/i18n";
import { FOCUS_RING } from "@/app/lib/styles";
import { AssembleText } from "../motion/AssembleText";
import { Reveal } from "../motion/Reveal";

/** Footer: a pine ridge rises behind a giant wordmark that assembles as it scrolls in. */
export function Footer() {
  const { t, locale } = useI18n();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const ridgeFar = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 120, 0]);
  const ridgeNear = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 220, 0]);

  return (
    <footer ref={ref} className="relative overflow-hidden bg-canvas px-6 pt-40 pb-10">
      {/* Two flat ridges rising at different speeds */}
      <motion.svg
        aria-hidden
        viewBox="0 0 1600 200"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-56 w-full"
        style={{ y: ridgeFar }}
      >
        <path
          d="M0 120 C200 60 380 110 560 70 S920 20 1120 80 S1450 60 1600 90 L1600 200 L0 200 Z"
          fill="var(--ridge-far)"
        />
      </motion.svg>
      <motion.svg
        aria-hidden
        viewBox="0 0 1600 200"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-40 w-full"
        style={{ y: ridgeNear }}
      >
        <path
          d="M0 140 C260 90 420 150 700 110 S1100 70 1300 120 S1520 100 1600 115 L1600 200 L0 200 Z"
          fill="var(--ridge-near)"
        />
      </motion.svg>

      <div className="relative mx-auto max-w-6xl">
        <p
          className="font-display text-[clamp(4rem,16vw,15rem)] leading-[0.85] tracking-[-0.03em] text-fg select-none"
          dir="ltr"
        >
          <AssembleText key={locale} text="kairo." accentWord={-1} seed={5} stagger={0.06} />
        </p>

        <Reveal from="below" distance={40}>
          <div className="mt-12 flex flex-col gap-6 border-t border-fg/15 pt-8 font-mono text-[11px] tracking-[0.25em] text-fg/80 uppercase sm:flex-row sm:items-center sm:justify-between">
            <p>
              {t.footer.tagline} {t.footer.legal}
            </p>
            <nav aria-label={t.footer.nav}>
              <ul className="flex gap-6">
                {t.footer.links.map((label) => (
                  <li key={label}>
                    <a
                      href="#top"
                      className={`inline-block transition-[color,translate] hover:-translate-y-0.5 hover:text-accent ${FOCUS_RING}`}
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </Reveal>
      </div>
    </footer>
  );
}
