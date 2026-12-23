"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { LOCALES, useI18n, type Locale } from "@/app/lib/i18n";
import { FOCUS_RING } from "@/app/lib/styles";

/** Accessible language dropdown: a button that opens an animated listbox. */
export function LanguageMenu() {
  const { locale, setLocale, t } = useI18n();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();
  const current = LOCALES.find((l) => l.id === locale) ?? LOCALES[0];

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // Move focus into the list when it opens.
  useEffect(() => {
    if (open) listRef.current?.focus();
  }, [open]);

  const openMenu = () => {
    setActiveIndex(LOCALES.findIndex((l) => l.id === locale));
    setOpen(true);
  };

  const choose = (id: Locale) => {
    setLocale(id);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const onListKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((i) => (i + 1) % LOCALES.length);
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((i) => (i - 1 + LOCALES.length) % LOCALES.length);
        break;
      case "Home":
        e.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        e.preventDefault();
        setActiveIndex(LOCALES.length - 1);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(LOCALES[activeIndex].id);
        break;
      case "Escape":
        e.preventDefault();
        setOpen(false);
        buttonRef.current?.focus();
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <motion.button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`${t.header.language}: ${current.label}`}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            openMenu();
          }
        }}
        whileTap={reduce ? undefined : { scale: 0.92 }}
        className={`flex h-11 items-center gap-2 rounded-full border border-fg/15 bg-canvas/60 px-4 text-sm text-fg backdrop-blur-md transition-colors hover:border-fg/35 ${FOCUS_RING}`}
      >
        <GlobeIcon />
        <span>{current.label}</span>
        <motion.svg
          aria-hidden
          viewBox="0 0 16 16"
          className="size-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 18 }}
        >
          <path d="M4 6l4 4 4-4" />
        </motion.svg>
      </motion.button>

      <AnimatePresence>
        {open ? (
          <motion.ul
            ref={listRef}
            id={listId}
            role="listbox"
            tabIndex={-1}
            aria-label={t.header.language}
            aria-activedescendant={`${listId}-${LOCALES[activeIndex].id}`}
            onKeyDown={onListKeyDown}
            className="absolute end-0 top-[calc(100%+0.5rem)] z-10 min-w-44 origin-top overflow-hidden rounded-2xl border border-fg/10 bg-surface p-1.5 shadow-[0_18px_40px_-20px_rgb(0_0_0/0.5)] outline-none"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: -6 }}
            transition={{ type: "spring", stiffness: 420, damping: 26 }}
          >
            {LOCALES.map((l, i) => {
              const selected = l.id === locale;
              return (
                <motion.li
                  key={l.id}
                  id={`${listId}-${l.id}`}
                  role="option"
                  aria-selected={selected}
                  lang={l.id}
                  onClick={() => choose(l.id)}
                  onPointerEnter={() => setActiveIndex(i)}
                  initial={reduce ? false : { opacity: 0, x: -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: 0.04 + i * 0.05,
                    type: "spring",
                    stiffness: 380,
                    damping: 22,
                  }}
                  className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl px-3 text-sm transition-colors ${
                    i === activeIndex ? "bg-fg/8 text-fg" : "text-muted"
                  }`}
                >
                  <span>{l.label}</span>
                  {selected ? (
                    <svg
                      aria-hidden
                      viewBox="0 0 16 16"
                      className="size-4 text-accent"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3.5 8.5l3 3 6-7" />
                    </svg>
                  ) : null}
                </motion.li>
              );
            })}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function GlobeIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
    </svg>
  );
}
