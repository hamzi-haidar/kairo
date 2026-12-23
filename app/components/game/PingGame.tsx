"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  motionValue,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  type MotionValue,
} from "motion/react";
import { useI18n } from "@/app/lib/i18n";
import { SPRING_BOUNCY } from "@/app/lib/motion";
import { FOCUS_RING } from "@/app/lib/styles";
import { AssembleText } from "../motion/AssembleText";
import { Magnetic } from "../motion/Magnetic";
import { Reveal } from "../motion/Reveal";

/** Round length in seconds and how many pings bounce around at once. */
const DURATION = 20;
const COUNT = 6;

type Phase = "idle" | "playing" | "over";

/** A bouncing notification. Physics lives here; the DOM reads x/y motion values. */
type Body = {
  id: number;
  text: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  mx: MotionValue<number>;
  my: MotionValue<number>;
};

type Burst = {
  id: number;
  x: number;
  y: number;
  sparks: { dx: number; dy: number; size: number }[];
};

const PING_W = 170;
const PING_H = 46;

/** A new ping at a random spot, heading in a random direction. Only called from events, never during render. */
function createBody(id: number, W: number, H: number, pings: string[], slow: boolean): Body {
  const angle = Math.random() * Math.PI * 2;
  const speed = (slow ? 50 : 150) + Math.random() * (slow ? 30 : 110);
  const x = Math.random() * Math.max(1, W - PING_W);
  const y = 56 + Math.random() * Math.max(1, H - PING_H - 80);
  return {
    id,
    text: pings[Math.floor(Math.random() * pings.length)],
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    w: PING_W,
    h: PING_H,
    mx: motionValue(x),
    my: motionValue(y),
  };
}

/** "Pop the pings": tap the notifications bouncing into your focus before time runs out. */
export function PingGame() {
  const { t, num, locale } = useI18n();
  const reduce = useReducedMotion() ?? false;
  const arenaRef = useRef<HTMLDivElement>(null);
  const bodies = useRef<Body[]>([]);
  const nextId = useRef(0);
  const timeLeft = useRef(DURATION);
  const lastSecond = useRef(DURATION);
  const phaseRef = useRef<Phase>("idle");
  const pingsRef = useRef(t.game.pings);

  const [phase, setPhase] = useState<Phase>("idle");
  const [items, setItems] = useState<Body[]>([]);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [score, setScore] = useState(0);
  const [seconds, setSeconds] = useState(DURATION);
  const timeBar = useMotionValue(1);

  useEffect(() => {
    pingsRef.current = t.game.pings;
  }, [t]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const spawn = (): Body => {
    const arena = arenaRef.current;
    return createBody(
      nextId.current++,
      arena?.clientWidth ?? 600,
      arena?.clientHeight ?? 400,
      pingsRef.current,
      reduce,
    );
  };

  const start = () => {
    bodies.current = Array.from({ length: COUNT }, spawn);
    setItems([...bodies.current]);
    setBursts([]);
    setScore(0);
    timeLeft.current = DURATION;
    lastSecond.current = DURATION;
    setSeconds(DURATION);
    timeBar.set(1);
    setPhase("playing");
  };

  const pop = (id: number) => {
    const body = bodies.current.find((b) => b.id === id);
    if (!body || phaseRef.current !== "playing") return;
    bodies.current = bodies.current.filter((b) => b.id !== id);
    setItems([...bodies.current]);
    setScore((s) => s + 1);

    // Particle burst from the ping's centre.
    const sparks = Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2 + Math.random() * 0.4;
      const d = 40 + Math.random() * 50;
      return { dx: Math.cos(a) * d, dy: Math.sin(a) * d, size: 4 + Math.random() * 6 };
    });
    const burst = { id, x: body.x + body.w / 2, y: body.y + body.h / 2, sparks };
    setBursts((list) => [...list, burst]);
    setTimeout(() => setBursts((list) => list.filter((b) => b.id !== id)), 700);

    // A new ping bounces in shortly after; distractions never really stop.
    setTimeout(() => {
      if (phaseRef.current !== "playing") return;
      const fresh = spawn();
      bodies.current = [...bodies.current, fresh];
      setItems([...bodies.current]);
    }, 380);
  };

  // Physics + clock, one step per frame while playing.
  useAnimationFrame((_, delta) => {
    if (phase !== "playing" || !arenaRef.current) return;
    const dt = Math.min(delta, 50) / 1000;
    const W = arenaRef.current.clientWidth;
    const H = arenaRef.current.clientHeight;
    // Pings speed up a little as the session goes on.
    const boost = 1 + (1 - timeLeft.current / DURATION) * 0.6;

    for (const b of bodies.current) {
      b.x += b.vx * dt * boost;
      b.y += b.vy * dt * boost;
      if (b.x < 0) {
        b.x = 0;
        b.vx = Math.abs(b.vx);
      } else if (b.x + b.w > W) {
        b.x = W - b.w;
        b.vx = -Math.abs(b.vx);
      }
      if (b.y < 48) {
        b.y = 48;
        b.vy = Math.abs(b.vy);
      } else if (b.y + b.h > H - 10) {
        b.y = H - 10 - b.h;
        b.vy = -Math.abs(b.vy);
      }
      b.mx.set(b.x);
      b.my.set(b.y);
    }

    timeLeft.current -= dt;
    timeBar.set(Math.max(0, timeLeft.current / DURATION));
    const s = Math.max(0, Math.ceil(timeLeft.current));
    if (s !== lastSecond.current) {
      lastSecond.current = s;
      setSeconds(s);
    }
    if (timeLeft.current <= 0) {
      bodies.current = [];
      setItems([]);
      setPhase("over");
    }
  });

  const verdict = t.game.verdicts[score < 8 ? 0 : score < 16 ? 1 : 2];
  const title = t.game.title;

  return (
    <section
      id="game"
      aria-labelledby="game-title"
      className="relative bg-canvas px-4 py-24 sm:px-8 sm:py-32"
    >
      <div className="mx-auto max-w-5xl">
        <header className="text-center">
          <Reveal from="above" distance={40}>
            <p className="font-mono text-[11px] tracking-[0.25em] text-muted uppercase">
              {t.game.eyebrow}
            </p>
          </Reveal>
          <h2
            id="game-title"
            className="mt-5 font-display text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.95] tracking-[-0.02em] text-fg"
          >
            <AssembleText
              key={locale}
              text={`${title.before}${title.em}${title.after}`}
              accentWord={title.before.trim().split(" ").length}
              accentClassName="italic text-accent"
              seed={41}
            />
          </h2>
          <Reveal from="below" delay={0.2}>
            <p className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-muted sm:text-base">
              {t.game.sub}
            </p>
          </Reveal>
        </header>

        <Reveal from="zoom" className="mt-12 sm:mt-16">
          <div
            ref={arenaRef}
            role="group"
            aria-label={t.game.field}
            className="relative h-[26rem] overflow-hidden rounded-3xl border border-fg/10 bg-surface shadow-[0_10px_0_0_var(--raised)] sm:h-[32rem]"
          >
            {/* Score and clock */}
            <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-4 font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
              <p aria-live="polite">
                {t.game.score}{" "}
                <motion.span
                  key={score}
                  className="inline-block text-base text-fg tabular-nums"
                  initial={reduce ? false : { scale: 2, color: "var(--accent)" }}
                  animate={{ scale: 1, color: "var(--fg)" }}
                  transition={SPRING_BOUNCY}
                >
                  {num(score)}
                </motion.span>
              </p>
              <p>
                {t.game.time}{" "}
                <span className="text-base text-fg tabular-nums">
                  {t.game.seconds(num(seconds))}
                </span>
              </p>
            </div>
            <motion.div
              aria-hidden
              className="absolute inset-x-0 top-0 z-20 h-1 origin-left bg-accent rtl:origin-right"
              style={{ scaleX: timeBar }}
            />

            {/* Pings */}
            <AnimatePresence>
              {items.map((b) => (
                <motion.button
                  key={b.id}
                  type="button"
                  aria-label={t.game.pop(b.text)}
                  onPointerDown={() => pop(b.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      pop(b.id);
                    }
                  }}
                  className={`absolute top-0 left-0 z-10 flex h-[46px] w-[170px] cursor-pointer items-center gap-2.5 rounded-2xl border border-fg/10 bg-canvas px-3 text-start text-[13px] text-fg shadow-[0_4px_0_0_var(--raised)] ${FOCUS_RING}`}
                  style={{ x: b.mx, y: b.my }}
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 1.5, opacity: 0, transition: { duration: 0.2 } }}
                  whileHover={reduce ? undefined : { scale: 1.08 }}
                  transition={SPRING_BOUNCY}
                >
                  <span
                    aria-hidden
                    className="relative grid size-6 shrink-0 place-items-center rounded-full bg-accent text-on-accent"
                  >
                    <BellIcon />
                    <span className="absolute -end-0.5 -top-0.5 size-2 animate-ping rounded-full bg-accent" />
                  </span>
                  <span className="truncate">{b.text}</span>
                </motion.button>
              ))}
            </AnimatePresence>

            {/* Pop bursts */}
            {bursts.map((burst) => (
              <div
                key={burst.id}
                aria-hidden
                className="pointer-events-none absolute top-0 left-0 z-10"
                style={{ transform: `translate(${burst.x}px, ${burst.y}px)` }}
              >
                {burst.sparks.map((s, i) => (
                  <motion.span
                    key={i}
                    className={`absolute rounded-full ${i % 3 === 0 ? "bg-fg" : "bg-accent"}`}
                    style={{
                      width: s.size,
                      height: s.size,
                      marginLeft: -s.size / 2,
                      marginTop: -s.size / 2,
                    }}
                    initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                    animate={{ x: s.dx, y: s.dy, scale: 0, opacity: 0 }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  />
                ))}
              </div>
            ))}

            {/* Start / results */}
            <AnimatePresence>
              {phase !== "playing" ? (
                <motion.div
                  key={phase}
                  className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-6 px-6 text-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 1.1 }}
                  transition={{ duration: 0.3 }}
                >
                  {phase === "over" ? (
                    <div>
                      <p className="font-display text-[clamp(2.25rem,5vw,4rem)] leading-none text-fg">
                        <AssembleText
                          key={`${locale}-${score}`}
                          text={t.game.result(num(score))}
                          trigger="mount"
                          seed={score + 3}
                        />
                      </p>
                      <motion.p
                        className="mt-3 text-muted"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ ...SPRING_BOUNCY, delay: 0.6 }}
                      >
                        {verdict}
                      </motion.p>
                    </div>
                  ) : (
                    <IdlePings />
                  )}
                  <Magnetic strength={0.5}>
                    <motion.button
                      type="button"
                      onClick={start}
                      whileHover={reduce ? undefined : { scale: 1.08 }}
                      whileTap={reduce ? undefined : { scale: 0.9 }}
                      animate={reduce ? undefined : { y: [0, -8, 0] }}
                      transition={{ y: { duration: 1.4, repeat: Infinity, ease: "easeInOut" } }}
                      className={`inline-flex h-14 items-center gap-2 rounded-full bg-accent px-8 text-base font-medium text-on-accent shadow-[0_6px_0_0_var(--raised)] ${FOCUS_RING}`}
                    >
                      {phase === "over" ? t.game.again : t.game.start}
                    </motion.button>
                  </Magnetic>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** Three sample pings wobbling in place on the start screen. */
function IdlePings() {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  return (
    <div aria-hidden className="flex flex-wrap justify-center gap-3">
      {t.game.pings.slice(0, 3).map((text, i) => (
        <motion.span
          key={text}
          className="flex items-center gap-2 rounded-2xl border border-fg/10 bg-canvas px-3 py-2 text-[13px] text-fg shadow-[0_4px_0_0_var(--raised)]"
          initial={{ scale: 0, rotate: -30 }}
          animate={
            reduce ? { scale: 1, rotate: 0 } : { scale: 1, rotate: [-4, 4, -4], y: [0, -6, 0] }
          }
          transition={{
            scale: { ...SPRING_BOUNCY, delay: i * 0.12 },
            rotate: { duration: 2 + i * 0.3, repeat: Infinity, ease: "easeInOut" },
            y: { duration: 1.6 + i * 0.2, repeat: Infinity, ease: "easeInOut" },
          }}
        >
          <span className="grid size-5 place-items-center rounded-full bg-accent text-on-accent">
            <BellIcon />
          </span>
          {text}
        </motion.span>
      ))}
    </div>
  );
}

function BellIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-3" fill="currentColor" aria-hidden>
      <path d="M8 1.5a4 4 0 0 0-4 4v2.3L2.6 10.4A.75.75 0 0 0 3.3 11.5h9.4a.75.75 0 0 0 .7-1.1L12 7.8V5.5a4 4 0 0 0-4-4zM6.2 12.5a1.9 1.9 0 0 0 3.6 0z" />
    </svg>
  );
}
