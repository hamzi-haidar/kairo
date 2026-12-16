// Scroll choreography for the Story section. Copy lives in the i18n dictionaries.

/**
 * Scroll keyframes for chapter crossfades inside the pinned sequence
 * (progress 0..1 across the tall wrapper). Each chapter owns about a third.
 * `shift` is a sideways slide in px (signed by reading direction at use).
 */
export const CHAPTER_FRAMES = [
  { input: [0, 0.28, 0.34], opacity: [1, 1, 0], shift: [0, 0, -120], blur: [0, 0, 8] },
  {
    input: [0.3, 0.36, 0.61, 0.67],
    opacity: [0, 1, 1, 0],
    shift: [120, 0, 0, -120],
    blur: [8, 0, 0, 8],
  },
  { input: [0.63, 0.69, 1], opacity: [0, 1, 1], shift: [120, 0, 0], blur: [8, 0, 0] },
] as const;

/**
 * Range over which each chapter's visual "builds" (0 → 1). The first visual is
 * fed an entry progress (stage rising into view) instead, so its range is 0..1.
 */
export const VISUAL_RANGES = [
  [0, 1],
  [0.36, 0.6],
  [0.69, 0.93],
] as const;

export function activeChapter(progress: number): number {
  if (progress < 0.32) return 0;
  if (progress < 0.65) return 1;
  return 2;
}
