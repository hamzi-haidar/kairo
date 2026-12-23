"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import { useI18n } from "@/app/lib/i18n";

/**
 * The three chapter visuals. Each is decorative (aria-hidden), drawn with SVG,
 * and driven by a 0..1 `progress` motion value so it can be tied to scroll
 * (pinned sequence) or simply set to 1 (reduced motion). In Arabic the drawing
 * is mirrored by flipping x coordinates; SVG text inherits the page direction,
 * so "start"/"end" anchors already follow it.
 */

type VisualProps = { progress: MotionValue<number>; animate?: boolean };

const CARD =
  "relative h-full w-full overflow-hidden rounded-3xl border border-fg/10 bg-surface shadow-[0_10px_0_0_var(--raised)]";
const LABEL = "font-mono uppercase";
const VB = 400;

/** x-mirroring helpers for right-to-left layouts. */
function useMirror() {
  const { dir } = useI18n();
  const rtl = dir === "rtl";
  return {
    rtl,
    x: (x: number, width = 0) => (rtl ? VB - x - width : x),
  };
}

/* ------------------------------------------------------------------ */
/* 01 — Plan: a day timeline whose blocks slide into place             */
/* ------------------------------------------------------------------ */

const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17];
const TOP = 92;
const PX_PER_HOUR = 34;

const BLOCKS = [
  { from: 9, to: 11, strong: true },
  { from: 11.25, to: 11.75, strong: false },
  { from: 12, to: 13, strong: false },
  { from: 13.5, to: 15.5, strong: true },
  { from: 16, to: 16.75, strong: false },
] as const;

export function TimelineVisual({ progress }: VisualProps) {
  const { t, num } = useI18n();
  const m = useMirror();
  return (
    <div className={CARD} aria-hidden="true">
      <svg viewBox={`0 0 ${VB} ${VB}`} className="h-full w-full" fill="none">
        <text
          x={m.x(32)}
          y="48"
          textAnchor="start"
          className={LABEL}
          fill="var(--muted)"
          fontSize="13"
          letterSpacing="3"
        >
          {t.visuals.tomorrow}
        </text>
        <text
          x={m.x(368)}
          y="48"
          textAnchor="end"
          className={LABEL}
          fill="var(--accent)"
          fontSize="13"
          letterSpacing="2"
        >
          {t.visuals.planned(num(6))}
        </text>

        {HOURS.map((h, i) => {
          const y = TOP + i * PX_PER_HOUR;
          return (
            <g key={h}>
              <text
                x={m.x(32)}
                y={y + 4}
                textAnchor="start"
                className={LABEL}
                fill="var(--muted)"
                fontSize="12"
              >
                {num(h).padStart(2, num(0))}
              </text>
              <line
                x1={m.x(70)}
                x2={m.x(368)}
                y1={y}
                y2={y}
                stroke="var(--fg)"
                strokeOpacity="0.08"
              />
            </g>
          );
        })}

        {BLOCKS.map((block, i) => (
          <TimelineBlock
            key={i}
            block={block}
            label={t.visuals.blocks[i]}
            index={i}
            progress={progress}
          />
        ))}
      </svg>
    </div>
  );
}

function TimelineBlock({
  block,
  label,
  index,
  progress,
}: {
  block: (typeof BLOCKS)[number];
  label: string;
  index: number;
  progress: MotionValue<number>;
}) {
  const m = useMirror();
  const start = index * 0.13;
  const end = start + 0.4;
  // Blocks fly in from the far side and land with an overshoot.
  const x = useTransform(
    progress,
    [start, end - 0.08, end],
    [m.rtl ? -120 : 120, m.rtl ? 6 : -6, 0],
  );
  const opacity = useTransform(progress, [start, start + 0.15], [0, 1]);

  const y = TOP + (block.from - 9) * PX_PER_HOUR + 2;
  const h = (block.to - block.from) * PX_PER_HOUR - 4;
  const color = block.strong ? "var(--accent)" : "var(--muted)";

  return (
    <motion.g style={{ x, opacity }}>
      <rect x={m.x(78, 290)} y={y} width="290" height={h} rx="10" fill={color} fillOpacity="0.16" />
      <rect x={m.x(78, 4)} y={y} width="4" height={h} rx="2" fill={color} />
      <text
        x={m.x(94)}
        y={y + h / 2}
        textAnchor="start"
        dominantBaseline="middle"
        className="font-sans"
        fill="var(--fg)"
        fontSize={h < 24 ? 11 : 13}
      >
        {label}
      </text>
    </motion.g>
  );
}

/* ------------------------------------------------------------------ */
/* 02 — Focus: a ring that fills and gently breathes                   */
/* ------------------------------------------------------------------ */

const SESSION_MIN = 50;
const TICKS = Array.from({ length: 60 }, (_, i) => i);
const round = (n: number) => Math.round(n * 100) / 100; // stable SSR/CSR output

export function FocusVisual({ progress, animate = true }: VisualProps) {
  const { t, num, dir } = useI18n();
  const pathLength = useTransform(progress, [0, 1], [0.001, 1]);
  const time = useTransform(progress, (v) => {
    const remaining = Math.max(0, Math.round(SESSION_MIN * (1 - v)));
    return `${num(remaining).padStart(2, num(0))}:${num(0)}${num(0)}`;
  });
  const ringBreathe = animate
    ? {
        animate: { scale: [1, 1.025, 1] },
        transition: { duration: 4, repeat: Infinity, ease: "easeInOut" as const },
      }
    : {};

  return (
    <div className={CARD} aria-hidden="true">
      <motion.svg
        viewBox="0 0 400 400"
        className="relative h-full w-full"
        fill="none"
        {...ringBreathe}
      >
        {TICKS.map((i) => {
          const a = (i / TICKS.length) * Math.PI * 2;
          const r1 = i % 5 === 0 ? 166 : 172;
          const r2 = 177;
          return (
            <line
              key={i}
              x1={round(200 + Math.cos(a) * r1)}
              y1={round(200 + Math.sin(a) * r1)}
              x2={round(200 + Math.cos(a) * r2)}
              y2={round(200 + Math.sin(a) * r2)}
              stroke="var(--fg)"
              strokeOpacity={i % 5 === 0 ? 0.3 : 0.1}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          );
        })}

        <circle
          cx="200"
          cy="200"
          r="140"
          stroke="var(--fg)"
          strokeOpacity="0.08"
          strokeWidth="14"
        />
        {/* In Arabic the ring fills counter-clockwise. */}
        <g
          transform={
            dir === "rtl"
              ? "rotate(-90 200 200) scale(1 -1) translate(0 -400)"
              : "rotate(-90 200 200)"
          }
        >
          <motion.circle
            cx="200"
            cy="200"
            r="140"
            stroke="var(--accent)"
            strokeWidth="14"
            strokeLinecap="round"
            style={{ pathLength }}
          />
        </g>
      </motion.svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-[10px] tracking-[0.25em] text-muted uppercase sm:text-[11px]">
          {t.visuals.deepWork}
        </span>
        <motion.span className="mt-1 font-display text-[clamp(2.5rem,8vw,4.5rem)] leading-none tracking-[-0.02em] text-fg tabular-nums md:text-[clamp(3rem,5vw,5rem)]">
          {time}
        </motion.span>
        <span className="mt-2 flex items-center gap-2 text-xs text-muted">
          <span className="size-1.5 animate-ping rounded-full bg-accent" />
          {t.visuals.resting}
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 03 — Reflect: a week chart whose bars bounce up, best day in accent */
/* ------------------------------------------------------------------ */

const WEEK = [2.6, 3.4, 2.9, 3.8, 4.6, 0.9, 0.3] as const;
const BEST = 4;
const MAX_H = 5;
const BASE_Y = 336;
const CHART_H = 200;
const BAR_W = 28;
const SLOT = 44;
const CHART_X = 50;

export function WeekVisual({ progress }: VisualProps) {
  const { t, num } = useI18n();
  const m = useMirror();
  const total = WEEK.reduce((sum, h) => sum + h, 0);
  const avgY = BASE_Y - (total / WEEK.length / MAX_H) * CHART_H;
  const extrasOpacity = useTransform(progress, [0.7, 0.95], [0, 1]);

  return (
    <div className={CARD} aria-hidden="true">
      <svg viewBox={`0 0 ${VB} ${VB}`} className="h-full w-full" fill="none">
        <text
          x={m.x(32)}
          y="48"
          textAnchor="start"
          className={LABEL}
          fill="var(--muted)"
          fontSize="13"
          letterSpacing="3"
        >
          {t.visuals.thisWeek}
        </text>
        <text
          x={m.x(32)}
          y="92"
          textAnchor="start"
          className="font-display"
          fill="var(--fg)"
          fontSize="40"
          letterSpacing="-0.8"
        >
          {t.visuals.weekTotal(num(total, 1))}
        </text>

        <line x1="32" x2="368" y1={BASE_Y} y2={BASE_Y} stroke="var(--fg)" strokeOpacity="0.12" />

        {WEEK.map((hours, i) => (
          <WeekBar key={i} index={i} hours={hours} day={t.visuals.days[i]} progress={progress} />
        ))}

        <motion.g style={{ opacity: extrasOpacity }}>
          <line
            x1="32"
            x2="368"
            y1={avgY}
            y2={avgY}
            stroke="var(--muted)"
            strokeOpacity="0.5"
            strokeDasharray="3 6"
          />
          <text
            x={m.x(368)}
            y={avgY - 8}
            textAnchor="end"
            className={LABEL}
            fill="var(--muted)"
            fontSize="11"
            letterSpacing="2"
          >
            {t.visuals.avg}
          </text>
          <BestMarker label={t.visuals.best} />
        </motion.g>
      </svg>
    </div>
  );
}

function barX(i: number, mirror: (x: number, w?: number) => number) {
  return mirror(CHART_X + i * SLOT, BAR_W);
}

function WeekBar({
  index,
  hours,
  day,
  progress,
}: {
  index: number;
  hours: number;
  day: string;
  progress: MotionValue<number>;
}) {
  const m = useMirror();
  const start = index * 0.07;
  // Bars overshoot and settle, like they bounced up.
  const scaleY = useTransform(
    progress,
    [start, start + 0.3, start + 0.4, start + 0.45],
    [0, 1.15, 0.95, 1],
  );
  const h = (hours / MAX_H) * CHART_H;
  const x = barX(index, m.x);
  const isBest = index === BEST;

  return (
    <g>
      <motion.rect
        x={x}
        y={BASE_Y - h}
        width={BAR_W}
        height={h}
        rx="8"
        fill={isBest ? "var(--accent)" : "var(--muted)"}
        fillOpacity={isBest ? 1 : 0.35}
        style={{ scaleY, transformBox: "fill-box", transformOrigin: "50% 100%" }}
      />
      <text
        x={x + BAR_W / 2}
        y={BASE_Y + 26}
        textAnchor="middle"
        className={LABEL}
        fill={isBest ? "var(--accent)" : "var(--muted)"}
        fontSize="12"
      >
        {day}
      </text>
    </g>
  );
}

function BestMarker({ label }: { label: string }) {
  const m = useMirror();
  const h = (WEEK[BEST] / MAX_H) * CHART_H;
  const cx = barX(BEST, m.x) + BAR_W / 2;
  const cy = BASE_Y - h - 18;
  return (
    <g>
      <circle cx={cx} cy={cy} r="9" fill="var(--accent)" fillOpacity="0.2" />
      <circle cx={cx} cy={cy} r="3.5" fill="var(--accent)" />
      <text
        x={m.rtl ? cx + 16 : cx - 16}
        y={cy + 4}
        textAnchor="end"
        className={LABEL}
        fill="var(--accent)"
        fontSize="11"
        letterSpacing="2"
      >
        {label}
      </text>
    </g>
  );
}
