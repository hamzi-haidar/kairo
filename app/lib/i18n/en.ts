// English copy for the whole page. `ar.ts` mirrors this shape exactly.

/** A headline with one highlighted word: before + em + after. */
export type Accented = { before: string; em: string; after: string };

export const en = {
  header: {
    home: "Kairo, back to top",
    skip: "Skip to setup",
    language: "Language",
    toDay: "Switch to day",
    toNight: "Switch to night",
  },

  hero: {
    eyebrow: "Welcome to Kairo",
    title: "Time, well spent.",
    /** Index of the highlighted word in `title`. */
    accentWord: 1,
    lead: "A quiet companion for the hours that matter. Two minutes of setup, then it gets out of your way.",
    begin: "Begin setup",
    what: "What is Kairo?",
    scroll: "Scroll",
  },

  story: {
    eyebrow: "What Kairo does",
    statement:
      "Your day isn’t too short. It’s scattered. Kairo gathers it back into something whole.",
    chapters: [
      {
        label: "Plan",
        title: { before: "Shape the day before it ", em: "shapes", after: " you." },
        body: "Sketch tomorrow in a minute. Kairo turns your list into honest blocks of time that actually fit.",
      },
      {
        label: "Focus",
        title: { before: "One thing. ", em: "Fully", after: " there." },
        body: "Start a session and the noise waits outside. The ring fills, the work moves, nothing pings.",
      },
      {
        label: "Reflect",
        title: { before: "See where the hours ", em: "really", after: " went." },
        body: "A quiet look back each week. No streaks to protect, no guilt, just patterns you can use.",
      },
    ] as { label: string; title: Accented; body: string }[],
    statsEyebrow: "After a month with Kairo",
    stats: [
      {
        value: 2.4,
        decimals: 1,
        format: (n: string) => `${n}h`,
        label: "more deep work a week, on average",
      },
      {
        value: 31,
        decimals: 0,
        format: (n: string) => `${n}%`,
        label: "fewer context switches by week three",
      },
      {
        value: 9,
        decimals: 0,
        format: (n: string) => `${n} in 10`,
        label: "end the day knowing where it went",
      },
    ],
    cta: { before: "Let’s set ", em: "yours", after: " up." } as Accented,
    marquee: ["Plan", "Focus", "Reflect", "Rest", "Repeat"],
  },

  game: {
    eyebrow: "A tiny game",
    title: { before: "Pop the ", em: "pings", after: "." } as Accented,
    sub: "Notifications keep bouncing into your focus. Pop as many as you can before the session ends.",
    field: "Game area",
    start: "Start a session",
    again: "Play again",
    score: "Popped",
    time: "Time left",
    seconds: (n: string) => `${n}s`,
    result: (n: string) => `You popped ${n}.`,
    verdicts: ["Distracted, but honest.", "Solid focus.", "Untouchable. Deep work mode."],
    pings: [
      "New message",
      "3 likes",
      "Meeting moved",
      "Sale ends soon",
      "Quick question?",
      "Breaking news",
      "Update ready",
      "You were tagged",
    ],
    pop: (text: string) => `Pop “${text}”`,
  },

  visuals: {
    tomorrow: "Tomorrow",
    planned: (h: string) => `${h}h planned`,
    blocks: [
      "Deep work · launch notes",
      "Standup",
      "Lunch, away from screens",
      "Write · chapter two",
      "Inbox, once",
    ],
    deepWork: "Deep work",
    resting: "Notifications resting",
    thisWeek: "This week",
    weekTotal: (h: string) => `${h}h deep work`,
    avg: "Avg",
    best: "Best day",
    days: ["M", "T", "W", "T", "F", "S", "S"],
  },

  onboarding: {
    eyebrow: "Set up · about a minute",
    title: { before: "Make Kairo ", em: "yours", after: "." } as Accented,
    lead: "Five small questions. No account, no email. Nothing leaves this page.",
    formLabel: "Kairo setup",
    steps: ["Name", "Intentions", "Rhythm", "Style", "All set"],
    step: "Step",
    of: "of",
    progressLabel: "Setup progress",
    stepStatus: (n: string, total: string, label: string) => `Step ${n} of ${total}: ${label}`,
    hints: ["Type a name to continue", "Pick at least one", null, null, null] as (string | null)[],
    press: "Press",
    enterKey: "Enter ↵",
    back: "Back",
    next: "Continue",
    finish: "Finish setup",
    joinList: (items: string[]) =>
      items.length <= 1
        ? (items[0] ?? "")
        : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`,

    name: {
      title: { before: "What should we ", em: "call", after: " you?" } as Accented,
      sub: "Just a first name is perfect. It stays on this page.",
      label: "Your first name",
      hello: "Hello",
      morning: "Good morning",
      afternoon: "Good afternoon",
      evening: "Good evening",
      late: "Still up",
      end: ".",
      lateEnd: "?",
    },

    intentions: {
      title: { before: "What do you want ", em: "more", after: " time for?" } as Accented,
      sub: "Pick as many as feel true. You can change these any time.",
      items: {
        "deep-work": { label: "Deep work", phrase: "deep work", blurb: "Hard problems, no pings." },
        learning: { label: "Learning", phrase: "learning", blurb: "Books, courses, new skills." },
        writing: { label: "Writing", phrase: "writing", blurb: "Drafts that actually ship." },
        health: { label: "Health", phrase: "your health", blurb: "Move, stretch, breathe." },
        "side-project": {
          label: "Side project",
          phrase: "your side project",
          blurb: "The thing you keep meaning to build.",
        },
        rest: { label: "Rest", phrase: "rest", blurb: "Real breaks, zero guilt." },
      },
      none: "Nothing picked yet",
      picked: (n: string, count: number) => `${n} picked${count >= 4 ? ", ambitious" : ""}`,
    },

    rhythm: {
      title: { before: "When do you focus ", em: "best", after: "?" } as Accented,
      sub: "Tell us your window and we'll guard it for you.",
      legend: "Time of day",
      times: {
        morning: { label: "Morning", plural: "Mornings", window: "6 – 11 am" },
        afternoon: { label: "Afternoon", plural: "Afternoons", window: "12 – 5 pm" },
        night: { label: "Night", plural: "Late nights", window: "8 pm – late" },
      },
      length: "Session length",
      min: "min",
      minutes: (n: string) => `${n} minutes`,
      moods: ["Quick, bright sprints.", "A classic deep block.", "Long, immersive dives."],
    },

    style: {
      title: { before: "Pick your ", em: "vibe", after: "." } as Accented,
      sub: "How Kairo looks while you're in the zone.",
      legend: "Theme",
      themes: {
        lamp: { label: "Lamp", blurb: "Warm light on a dark desk." },
        lake: { label: "Lake", blurb: "Cool, still and clear." },
        pine: { label: "Pine", blurb: "Quiet green, deep woods." },
      },
      preview: (theme: string) => `Preview of the ${theme} theme`,
      nowFocusing: "Now focusing",
      you: "You",
    },

    done: {
      eyebrow: "You’re all set",
      welcome: "Welcome, ",
      friend: "friend",
      sessions: (n: string) => `${n}-minute sessions`,
      moreTimeFor: "more time for",
      whatMatters: "what matters",
      noise: "We’ll keep the noise out.",
      setup: "Your setup",
      minChip: (n: string) => `${n} min`,
      themeChip: (label: string) => `${label} theme`,
      edit: "Edit choices",
      start: "Start my first session",
      started: "Session starts now",
      startedNote: (n: string) =>
        `${n} minutes, on the clock. Phone face down. Go make something good.`,
    },
  },

  footer: {
    tagline: "Time, well spent.",
    legal: "© 2026 Kairo, a demo company.",
    nav: "Footer",
    links: ["Privacy", "Terms", "Help"],
  },
};

export type Dictionary = typeof en;
