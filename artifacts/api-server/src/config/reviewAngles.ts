/**
 * reviewAngles.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Central configuration for review angles (narrative perspectives).
 *
 * HOW TO ADD A NEW ANGLE:
 *   Simply add a string to the `reviewAngles` array below.
 *   The string is passed directly to the AI prompt so make it descriptive.
 *
 * HOW TO REMOVE AN ANGLE:
 *   Delete the entry.  No other file needs to change.
 *
 * The generation route picks an angle at random, optionally excluding the
 * most recently used one to avoid consecutive repetition.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const reviewAngles = [
  "Recommendation",
  "Appreciation",
  "Personal Experience",
  "First Visit",
  "Returning Customer",
  "Value For Money",
  "Quick Feedback",
  "Detailed Experience",
] as const;

export type ReviewAngle = (typeof reviewAngles)[number];

/**
 * Picks a random review angle, optionally excluding one angle
 * (used to avoid repeating the same angle on consecutive generations).
 *
 * @param exclude - The angle used in the previous generation (optional).
 */
export function pickReviewAngle(exclude?: string): ReviewAngle {
  const pool = exclude
    ? reviewAngles.filter(a => a !== exclude)
    : [...reviewAngles];

  /* Fall back to the full list if the exclude reduced the pool to zero */
  const source = pool.length > 0 ? pool : reviewAngles;
  return source[Math.floor(Math.random() * source.length)];
}
