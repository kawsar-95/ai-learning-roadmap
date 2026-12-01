// Mastery scoring for the Ultralearning dashboard: tells "read/visited" apart
// from "demonstrated mastery". Mastery never comes from a page visit alone —
// only from a passing quiz attempt, scored with the existing quiz engine
// (src/lib/quiz.ts). This file has no React and no server imports, so client
// components and `node --test` can use it.

/** The share of a quiz that must be right for a topic to count as mastered. */
export const MASTERY_THRESHOLD = 0.8;

export type MasteryStatus = "not-started" | "visited" | "mastered";

/** The shape saved by src/lib/quiz.ts: the best attempt's right answers out of the quiz total. */
export type BestScore = { best: number; total: number };

/**
 * A topic's status from what is already known: whether any of its sections
 * were visited (read/done), and its best quiz attempt so far (if any).
 *
 * - no visit and no quiz attempt: "not-started"
 * - visited, or attempted but below threshold: "visited"
 * - a quiz attempt at or above MASTERY_THRESHOLD: "mastered"
 */
export function masteryStatus(visited: boolean, best: BestScore | undefined): MasteryStatus {
  if (best && best.total > 0 && best.best / best.total >= MASTERY_THRESHOLD) return "mastered";
  if (visited || best) return "visited";
  return "not-started";
}

/** The best quiz attempt's score as a 0-1 ratio, or null if there is no attempt. */
export function scoreRatio(best: BestScore | undefined): number | null {
  if (!best || best.total <= 0) return null;
  return best.best / best.total;
}

/** True when a ratio (0-1) is below the threshold that counts as a weak score. */
export function isWeakScore(ratio: number | null, weakBelow = 0.6): boolean {
  return ratio !== null && ratio < weakBelow;
}
