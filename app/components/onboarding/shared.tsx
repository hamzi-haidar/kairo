"use client";

import { useEffect, useRef, type RefObject } from "react";
import type { Accented } from "@/app/lib/i18n";

/** Focus an element once when a step mounts, but only after the user has navigated. */
export function useFocusOnMount<T extends HTMLElement>(enabled: boolean): RefObject<T | null> {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (enabled) ref.current?.focus({ preventScroll: true });
  }, [enabled]);
  return ref;
}

export interface StepProps {
  /** Move focus into this step on mount (true after any navigation). */
  autoFocus: boolean;
  headingId: string;
}

export function StepHeading({
  id,
  focusRef,
  title,
  sub,
}: {
  id: string;
  focusRef?: RefObject<HTMLHeadingElement | null>;
  title: Accented;
  sub?: string;
}) {
  return (
    <div>
      <h3
        id={id}
        ref={focusRef}
        tabIndex={-1}
        className="font-display text-[clamp(2rem,5.5vw,3.25rem)] leading-[1.05] tracking-[-0.02em] text-fg focus:outline-none"
      >
        {title.before}
        <em className="text-accent italic">{title.em}</em>
        {title.after}
      </h3>
      {sub ? <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted">{sub}</p> : null}
    </div>
  );
}
