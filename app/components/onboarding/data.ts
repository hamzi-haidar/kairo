// Static data, types and small pure helpers for the onboarding wizard.
// All visible copy lives in the i18n dictionaries (app/lib/i18n).

export type IntentionId = "deep-work" | "learning" | "writing" | "health" | "side-project" | "rest";
export type TimeId = "morning" | "afternoon" | "night";
export type ThemeId = "lamp" | "lake" | "pine";

export interface Choices {
  name: string;
  intentions: IntentionId[];
  time: TimeId;
  length: number;
  theme: ThemeId;
}

export const DEFAULT_CHOICES: Choices = {
  name: "",
  intentions: [],
  time: "morning",
  length: 50,
  theme: "lamp",
};

export const STEP_IDS = ["name", "intentions", "rhythm", "style", "done"] as const;
export const LAST_STEP = STEP_IDS.length - 1;

export const INTENTION_IDS: IntentionId[] = [
  "deep-work",
  "learning",
  "writing",
  "health",
  "side-project",
  "rest",
];
export const TIME_IDS: TimeId[] = ["morning", "afternoon", "night"];
export const THEME_IDS: ThemeId[] = ["lamp", "lake", "pine"];

/** In-app focus themes: flat colours, [main, deep, light] plus the dark surface they sit on. */
export const THEMES: Record<ThemeId, { colors: [string, string, string]; surface: string }> = {
  lamp: { colors: ["#e8b04b", "#b9822a", "#f3d48a"], surface: "#14110b" },
  lake: { colors: ["#7fb2d9", "#4f86b5", "#b9d6ec"], surface: "#0b1524" },
  pine: { colors: ["#8db596", "#5e8c6a", "#c3d8c6"], surface: "#0e1b16" },
};

export const LENGTH_MIN = 25;
export const LENGTH_MAX = 90;
export const LENGTH_STEP = 5;

export function isStepValid(step: number, c: Choices): boolean {
  if (step === 0) return c.name.trim().length > 0;
  if (step === 1) return c.intentions.length > 0;
  return true;
}

/** 0 = short sprints, 1 = classic block, 2 = long dives. Indexes the `moods` copy. */
export function lengthMood(length: number): 0 | 1 | 2 {
  if (length <= 35) return 0;
  if (length <= 60) return 1;
  return 2;
}

export { mulberry32 } from "@/app/lib/motion";
export { FOCUS_RING } from "@/app/lib/styles";
