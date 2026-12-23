"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

/** A ring that trails the mouse and swells over anything clickable. Desktop only. */
export function CursorRing() {
  const reduce = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 34, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 500, damping: 34, mass: 0.5 });

  useEffect(() => {
    if (reduce || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- enabling a browser-only feature after mount
    setEnabled(true);
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const target = e.target as Element | null;
      setHovering(Boolean(target?.closest("a, button, label, input, [role='option']")));
    };
    const down = () => setPressed(true);
    const up = () => setPressed(false);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, [reduce, x, y]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[70] -mt-4 -ml-4 size-8 rounded-full border-[1.5px] border-accent"
      style={{ x: sx, y: sy }}
      animate={{ scale: pressed ? 0.7 : hovering ? 1.8 : 1, opacity: hovering ? 0.9 : 0.55 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
    />
  );
}
