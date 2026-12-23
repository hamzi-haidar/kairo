---
name: kairo-design
description: Kairo design system for the onboarding page in this project — brand, colors, type, motion rules, i18n, component conventions and file layout. Use before writing or changing any UI section, animation or component in this project.
---

# Kairo design system

Kairo is a (fictional) focus companion app. Tagline: **"time, well spent."** / «وقت في مكانه».
Mood: a layered mountain lake landscape by night (default) or day. Flat colours, rich motion.

## Taste rules (from the client)

- **No "AI look"**: no gradients (text or backgrounds), no glows, no neon/pastel multi-accent palettes, no glassmorphism. Depth comes from flat layers and hard offset shadows (`shadow-[0_6px_0_0_var(--raised)]`).
- **Lots of motion**: parallax, things sliding in from every side, springy bounces, assembling text, reactive hover. More is welcome, but keep it smooth (transform/opacity) and respect reduced motion.
- Light + dark themes and English + Arabic (RTL) are required for every new piece of UI.

## Stack (already installed; ask before adding dependencies)

- Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4 (CSS-first, no tailwind.config).
- `motion` v15 from `"motion/react"`. `lenis` smooth scroll is mounted at the root.
- Shared motion constants and the seeded PRNG: `@/app/lib/motion` (`EASE`, `DUR`, `SPRING_SOFT`, `SPRING_BOUNCY`, `mulberry32`).
- Focus ring class: `FOCUS_RING` from `@/app/lib/styles`.

## Theme tokens (`app/globals.css`)

CSS variables switch with `<html data-theme="day|night">`; Tailwind classes map to them:

| Class       | Night   | Day     | Use                                       |
| ----------- | ------- | ------- | ----------------------------------------- |
| `canvas`    | #0b1524 | #eef2f5 | page background                           |
| `surface`   | #132238 | #ffffff | cards                                     |
| `raised`    | #1a2b42 | #e2e8ef | offset shadows, inactive dots             |
| `fg`        | #e9e4d4 | #13233a | primary text (use `fg/10` etc. for lines) |
| `muted`     | #9aa6b8 | #4a5a70 | secondary text                            |
| `accent`    | #e8b04b | #9a6212 | the ONE accent: CTAs, highlights, focus   |
| `on-accent` | #0b1524 | #ffffff | text on accent                            |

Landscape vars: `--sky`, `--ridge-far|mid|near|front`, `--orb`, `--fog`, `--cloud`, `--stars`. `day:` variant exists for day-only tweaks.
Never use `white/…` or hardcoded hex in UI (exception: the in-app theme preview in the wizard, which is always dark).

Theme switching: `app/lib/theme.ts` (`switchTheme` does a circular View Transition reveal; an inline script in the layout applies the saved theme before paint).

## i18n (`app/lib/i18n`)

- All copy lives in `en.ts`; `ar.ts` mirrors its shape (typed as `Dictionary`). Never hardcode visible text in components.
- `const { t, locale, dir, num, setLocale } = useI18n()`. `num(n, decimals)` formats digits (Arabic-Indic in Arabic).
- Use logical classes (`ms-`, `me-`, `ps-`, `start-`, `end-`, `text-start`) and `rtl:` variants; mirror slide directions with `dir`.
- Arabic: never split words into letters (breaks joining); avoid tashkeel in huge display text; letter-spacing is reset globally.
- Fonts: Instrument Serif (display) + Geist (body) for English; Amiri (display) + IBM Plex Sans Arabic (body) for Arabic, swapped via `html[lang="ar"]`.

## Motion toolkit (`app/components/motion/`)

- `AssembleText`: letters (or Arabic words) fly in scattered and snap together. `trigger="mount" | "view"`.
- `Reveal`: slide in from `start | end | below | above | zoom`, bouncy by default; mirrors in RTL.
- `Magnetic`: child pulls toward the cursor. `Tilt`: 3D tilt toward the cursor.
- `Marquee`: endless word strip that speeds up/skews with scroll velocity.
- `CursorRing`: trailing cursor ring (desktop only).
- Every component checks `useReducedMotion()`: no positional motion, opacity fades only.
- Seeded randomness only during render (`mulberry32`), rounded values, so SSR and client markup match. `Math.random()` only in event handlers / helpers outside components.

## Page structure

1. `SiteHeader` (fixed; logo, language dropdown, theme toggle, scroll progress).
2. `#top` Hero: pinned parallax landscape (stars, sun/moon, clouds, birds, ridges with pine forests, fog).
3. `#story` Story: read-along statement, pinned Plan/Focus/Reflect chapters, marquee, stat cards.
4. `#game` PingGame: "Pop the pings" mini-game.
5. `#onboarding` wizard (5 steps).
6. Footer with rising ridges and assembling wordmark.

## Code conventions

- One folder per section in `app/components/<section>/`, named exports. Client components start with `"use client";`.
- Accessibility: landmarks, real buttons/inputs/labels, keyboard operable, decorative SVG `aria-hidden`, contrast ≥ 4.5:1 in both themes.
- Responsive from 360px to 4K. No `any`. Must pass `npx tsc --noEmit` and `npx eslint .`.
