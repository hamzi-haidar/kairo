"use client";

import { useRef, useState, type ComponentType } from "react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useI18n, type Dictionary } from "@/app/lib/i18n";
import { DUR, EASE, SPRING_SOFT } from "@/app/lib/motion";
import { Reveal } from "../motion/Reveal";
import { CHAPTER_FRAMES, VISUAL_RANGES, activeChapter } from "./data";
import { FocusVisual, TimelineVisual, WeekVisual } from "./visuals";

type Chapter = Dictionary["story"]["chapters"][number];
type VisualComponent = ComponentType<{ progress: MotionValue<number>; animate?: boolean }>;
const VISUALS: VisualComponent[] = [TimelineVisual, FocusVisual, WeekVisual];

/* ------------------------------------------------------------------ */
/* Shared text block                                                   */
/* ------------------------------------------------------------------ */

function ChapterText({ chapter, index }: { chapter: Chapter; index: number }) {
  const { num } = useI18n();
  return (
    <>
      <p className="font-mono text-[11px] tracking-[0.25em] text-muted uppercase">
        <span className="text-accent">{num(index + 1).padStart(2, num(0))}</span> · {chapter.label}
      </p>
      <h3 className="mt-4 max-w-[14ch] font-display text-[clamp(2.25rem,5vw,4.75rem)] leading-[0.95] tracking-[-0.02em] text-fg md:mt-6">
        {chapter.title.before}
        <em className="pe-[0.06em] text-accent italic">{chapter.title.em}</em>
        {chapter.title.after}
      </h3>
      <p className="mt-3 max-w-[38ch] text-[15px] leading-relaxed text-muted sm:text-base md:mt-6 md:text-lg 2xl:text-xl">
        {chapter.body}
      </p>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Pinned, scroll-driven sequence                                      */
/* ------------------------------------------------------------------ */

export function PinnedChapters() {
  const { t } = useI18n();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: wrapperRef, offset: ["start start", "end end"] });
  // Lenis already smooths the page; a soft spring keeps the visuals buttery.
  const smooth = useSpring(scrollYProgress, SPRING_SOFT);
  // The first visual builds while the stage rises into view, so it is complete when the pin starts.
  const { scrollYProgress: entry } = useScroll({
    target: wrapperRef,
    offset: ["start 0.7", "start start"],
  });
  const entrySmooth = useSpring(entry, SPRING_SOFT);

  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next = activeChapter(v);
    setActive((prev) => (prev === next ? prev : next));
  });

  return (
    <div ref={wrapperRef} className="relative h-[400svh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <GiantNumber progress={smooth} active={active} />

        <div className="relative mx-auto grid h-full w-full max-w-7xl grid-rows-[auto_minmax(0,1fr)] gap-6 px-6 pt-[max(5rem,11svh)] pb-8 sm:px-10 md:grid-cols-2 md:grid-rows-1 md:items-center md:gap-12 md:py-0 md:ps-24 lg:gap-20 lg:ps-28 2xl:max-w-[100rem]">
          {/* Visual: above on mobile, at the end on desktop */}
          <div className="flex justify-center md:order-2 md:justify-end">
            <div className="relative aspect-square h-[min(34svh,22rem)] md:h-auto md:w-full md:max-w-[min(36rem,70svh)]">
              {VISUALS.map((Visual, i) => (
                <ChapterLayer key={i} index={i} progress={scrollYProgress} visual>
                  <ScrollVisual
                    Visual={Visual}
                    index={i}
                    progress={i === 0 ? entrySmooth : smooth}
                  />
                </ChapterLayer>
              ))}
            </div>
          </div>

          {/* Text: below on mobile, at the start on desktop */}
          <div className="relative h-full md:order-1 md:h-[min(30rem,70svh)]">
            {t.story.chapters.map((chapter, i) => (
              <ChapterLayer
                key={i}
                index={i}
                progress={scrollYProgress}
                className="flex flex-col justify-start md:justify-center"
              >
                <ChapterText chapter={chapter} index={i} />
              </ChapterLayer>
            ))}
          </div>
        </div>

        <ProgressRail progress={smooth} active={active} />
      </div>
    </div>
  );
}

/** Maps overall progress to the 0..1 "build" progress of one visual. */
function ScrollVisual({
  Visual,
  index,
  progress,
}: {
  Visual: VisualComponent;
  index: number;
  progress: MotionValue<number>;
}) {
  const [from, to] = VISUAL_RANGES[index];
  const local = useTransform(progress, [from, to], [0, 1]);
  return <Visual progress={local} />;
}

/**
 * One chapter's layer. Text slides in sideways (mirrored in Arabic) and out the
 * other side; visuals swing in with a 3D turn instead.
 */
function ChapterLayer({
  index,
  progress,
  className = "",
  visual = false,
  children,
}: {
  index: number;
  progress: MotionValue<number>;
  className?: string;
  visual?: boolean;
  children: React.ReactNode;
}) {
  const { dir } = useI18n();
  const sign = dir === "rtl" ? -1 : 1;
  const frame = CHAPTER_FRAMES[index];
  const input: number[] = [...frame.input];
  const opacity = useTransform<number, number>(progress, input, [...frame.opacity]);
  const shift = useTransform<number, number>(progress, input, [...frame.shift]);
  const blurPx = useTransform<number, number>(progress, input, [...frame.blur]);
  const filter = useTransform(blurPx, (b) => (b < 0.05 ? "none" : `blur(${b.toFixed(2)}px)`));
  const x = useTransform(shift, (s) => (visual ? 0 : s * sign));
  const rotateY = useTransform(shift, (s) => (visual ? (s / 120) * -35 * sign : 0));
  const scale = useTransform(opacity, [0, 1], visual ? [0.8, 1] : [1, 1]);

  return (
    <motion.div
      className={`absolute inset-0 ${className}`}
      style={{ opacity, x, rotateY, scale, filter, transformPerspective: 1200 }}
    >
      {children}
    </motion.div>
  );
}

/** A huge chapter number drifting behind the content. */
function GiantNumber({ progress, active }: { progress: MotionValue<number>; active: number }) {
  const { num } = useI18n();
  const y = useTransform(progress, [0, 1], ["15%", "-15%"]);
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute inset-0 flex items-center justify-end pe-[4vw]"
      style={{ y }}
    >
      <motion.span
        key={active}
        className="font-display text-[clamp(16rem,40vw,42rem)] leading-none text-transparent [-webkit-text-stroke:1.5px_color-mix(in_oklab,var(--fg)_14%,transparent)]"
        initial={{ opacity: 0, scale: 0.6, rotate: -12 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 140, damping: 14 }}
      >
        {num(active + 1)}
      </motion.span>
    </motion.div>
  );
}

function ProgressRail({ progress, active }: { progress: MotionValue<number>; active: number }) {
  const { t } = useI18n();
  return (
    <div
      aria-hidden="true"
      className="absolute end-3 top-1/2 flex h-32 -translate-y-1/2 flex-col items-center sm:end-5 md:start-8 md:end-auto md:h-40 lg:start-12"
    >
      <div className="relative h-full w-[2px] rounded-full bg-fg/10">
        <motion.div
          className="absolute inset-0 origin-top rounded-full bg-accent"
          style={{ scaleY: progress }}
        />
        {t.story.chapters.map((c, i) => (
          <motion.span
            key={i}
            className="absolute left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-canvas"
            style={{ top: `${(i / (t.story.chapters.length - 1)) * 100}%` }}
            initial={false}
            animate={{
              backgroundColor: i <= active ? "var(--accent)" : "var(--raised)",
              scale: i === active ? 1.7 : 1,
            }}
            transition={{ type: "spring", stiffness: 500, damping: 14 }}
          />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Reduced motion: chapters stacked, simple fades                      */
/* ------------------------------------------------------------------ */

export function StackedChapters() {
  const { t } = useI18n();
  const done = useMotionValue(1);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-24 px-6 py-16 sm:px-10 md:gap-32 2xl:max-w-[100rem]">
      {t.story.chapters.map((chapter, i) => {
        const Visual = VISUALS[i];
        return (
          <motion.div
            key={i}
            className="grid items-center gap-10 md:grid-cols-2 md:gap-16"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: DUR.base, ease: EASE }}
          >
            <div className="mx-auto aspect-square w-full max-w-[22rem] md:order-2 md:max-w-[32rem]">
              <Visual progress={done} animate={false} />
            </div>
            <Reveal from="start" bounce={false} className="md:order-1">
              <ChapterText chapter={chapter} index={i} />
            </Reveal>
          </motion.div>
        );
      })}
    </div>
  );
}
