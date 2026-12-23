"use client";

import { useReducedMotion } from "motion/react";
import { useI18n } from "@/app/lib/i18n";
import { FOCUS_RING } from "@/app/lib/styles";
import { AssembleText } from "../motion/AssembleText";
import { Magnetic } from "../motion/Magnetic";
import { Marquee } from "../motion/Marquee";
import { Reveal } from "../motion/Reveal";
import { useAnchorScroll } from "../header/SiteHeader";
import { PinnedChapters, StackedChapters } from "./Chapters";
import { Statement } from "./Statement";
import { Stats } from "./Stats";

const TITLE_ID = "story-title";

/**
 * #story: what Kairo does, felt in a few scrolls.
 * 1. A display statement that reads along with the scroll.
 * 2. A pinned three-chapter sequence (Plan, Focus, Reflect) with building visuals.
 * 3. A scroll-reactive word strip, stat cards and a prompt into the wizard.
 */
export function Story() {
  const { t, locale } = useI18n();
  const reduce = useReducedMotion() ?? false;
  const onAnchor = useAnchorScroll();
  const cta = t.story.cta;

  return (
    <section id="story" aria-labelledby={TITLE_ID} className="relative isolate bg-canvas">
      {/* Opening statement */}
      <div className="px-6 pt-[22svh] pb-[18svh] sm:px-10">
        <Reveal from="above" distance={40}>
          <p className="mb-8 text-center font-mono text-[11px] tracking-[0.25em] text-muted uppercase md:mb-12">
            {t.story.eyebrow}
          </p>
        </Reveal>
        <Statement key={locale} id={TITLE_ID} reduce={reduce} />
      </div>

      {/* Sticky storytelling */}
      {reduce ? <StackedChapters /> : <PinnedChapters />}

      {/* Scroll-reactive word strip */}
      <div className="border-y border-fg/10">
        <Marquee items={t.story.marquee} />
      </div>

      {/* Proof + hand-off to onboarding */}
      <div className="mx-auto w-full max-w-7xl px-6 pt-[14svh] pb-[16svh] sm:px-10 2xl:max-w-[100rem]">
        <Reveal from="start" distance={60}>
          <p className="mb-8 font-mono text-[11px] tracking-[0.25em] text-muted uppercase md:mb-10">
            {t.story.statsEyebrow}
          </p>
        </Reveal>
        <Stats key={locale} />

        <div className="mt-[12svh] text-center font-display text-[clamp(1.75rem,3.5vw,3rem)] leading-tight tracking-[-0.02em] text-muted">
          <a
            href="#onboarding"
            onClick={onAnchor}
            className={`group inline-flex flex-col items-center gap-5 rounded-2xl px-4 py-2 transition-colors duration-300 hover:text-fg ${FOCUS_RING}`}
          >
            <AssembleText
              key={locale}
              text={`${cta.before}${cta.em}${cta.after}`}
              accentWord={cta.before.trim().split(" ").length}
              accentClassName="italic text-fg"
              seed={29}
            />
            <Magnetic strength={0.6}>
              <span
                aria-hidden="true"
                className="flex size-14 animate-bounce items-center justify-center rounded-full bg-accent text-on-accent shadow-[0_5px_0_0_var(--raised)]"
              >
                <svg viewBox="0 0 16 16" className="size-5" fill="none">
                  <path
                    d="M8 3v10m0 0 4-4m-4 4-4-4"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </Magnetic>
          </a>
        </div>
      </div>
    </section>
  );
}
