# Kairo

A landing page and onboarding flow for Kairo, a made-up focus app ("time, well spent"). It's a showcase of an animation-heavy, bilingual page: a parallax landscape, scroll storytelling, a mini-game and a five-step setup wizard, in English and Arabic, with day and night themes.

There's no live link: this project isn't deployed.

## Features

- **Parallax hero:** stars, moon or sun, clouds, birds, pine ridges and fog moving at different speeds, with a headline that assembles letter by letter.
- **Scroll story:** a statement that lights up word by word, pinned chapters, a marquee that reacts to scroll speed and counting stats.
- **"Pop the pings":** a 20-second game where you pop notification bubbles with tap, click or keyboard.
- **Setup wizard:** name, intentions, daily rhythm, style and a finish screen.
- **Day and night themes:** switched with a circular reveal, with no flash on load.
- **English and Arabic:** Arabic mirrors the whole page right to left, with Arabic fonts and digits.
- **Reduced motion:** when the visitor asks for less motion, big movement turns into fades.

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router) with React 19 and TypeScript
- [Tailwind CSS v4](https://tailwindcss.com)
- [Motion](https://motion.dev) for animation and [Lenis](https://lenis.darkroom.engineering) for smooth scrolling
- Small typed i18n context written for this project (no library)

## Getting started

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Scripts

| Script                 | What it does                                |
| ---------------------- | ------------------------------------------- |
| `npm run dev`          | Start the dev server                        |
| `npm run build`        | Production build                            |
| `npm run lint`         | ESLint                                      |
| `npm run typecheck`    | TypeScript check                            |
| `npm run format`       | Format every file with Prettier             |
| `npm run format:check` | Check formatting without changing files     |
| `npm run knip`         | Find unused files, exports and dependencies |

## Project structure

```
app/
  components/   one folder per section (hero, story, game, onboarding, footer, header)
                plus motion/ for the shared animation components
  lib/          i18n, theme switching, motion constants and shared styles
```
