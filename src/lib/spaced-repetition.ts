// A spaced-repetition scheduler for mastered Ultralearning topics. Review
// reminders land at same-day, next-day, 3-day, 7-day and 30-day intervals
// after mastery, matching standard spaced-repetition spacing. The schedule
// lives in localStorage as a JSON object: { "<topic id>": ReviewState }.
// This file has no React and no server imports, so client components and
// `node --test` can use it.

/** Days after the previous review that the next one falls due, by stage. Stage 0 is "due the same day" mastery happened. */
export const REVIEW_INTERVALS_DAYS: readonly number[] = [0, 1, 3, 7, 30];

export const SPACED_REPETITION_STORAGE_KEY = "spaced-repetition";

export type ReviewState = {
  /** When the topic first reached mastery (ms epoch). */
  masteredAt: number;
  /** Index into REVIEW_INTERVALS_DAYS: how many reviews have been passed so far. */
  stage: number;
  /** When the next review is due (ms epoch). */
  nextReviewAt: number;
  /** When the topic was last reviewed, or null before the first review. */
  lastReviewAt: number | null;
};

export type ReviewSchedule = Record<string, ReviewState>;

const DAY_MS = 24 * 60 * 60 * 1000;

function addDays(ms: number, days: number): number {
  return ms + days * DAY_MS;
}

/** The review schedule entry for a topic that just reached mastery for the first time. */
export function startSchedule(now: number): ReviewState {
  return { masteredAt: now, stage: 0, nextReviewAt: addDays(now, REVIEW_INTERVALS_DAYS[0]), lastReviewAt: null };
}

/**
 * The next schedule state after a review attempt. Passing advances to the
 * next interval; failing resets to stage 0, due again right away (now).
 */
export function advanceSchedule(state: ReviewState, now: number, passed: boolean): ReviewState {
  if (!passed) return { ...state, stage: 0, nextReviewAt: now, lastReviewAt: now };
  const nextStage = Math.min(state.stage + 1, REVIEW_INTERVALS_DAYS.length - 1);
  return { ...state, stage: nextStage, nextReviewAt: addDays(now, REVIEW_INTERVALS_DAYS[nextStage]), lastReviewAt: now };
}

/**
 * The one rule the quiz hook uses after every attempt, so cramming cannot move the schedule.
 *  - no schedule yet, pass: start the schedule (first mastery)
 *  - no schedule yet, fail: nothing to schedule (undefined)
 *  - schedule, fail: reset to stage 0, due now (at any time, even early)
 *  - schedule, pass, review is due: advance exactly one stage (even if very overdue)
 *  - schedule, pass, review not yet due: unchanged (an early pass earns nothing)
 */
export function applyReviewAttempt(existing: ReviewState | undefined, passed: boolean, now: number): ReviewState | undefined {
  if (!existing) return passed ? startSchedule(now) : undefined;
  if (!passed) return advanceSchedule(existing, now, false);
  if (!isDue(existing, now)) return existing;
  return advanceSchedule(existing, now, true);
}

/** True once `state.nextReviewAt` has passed. */
export function isDue(state: ReviewState, now: number): boolean {
  return now >= state.nextReviewAt;
}

/** How many days overdue a review is (0 when not yet due or due today). */
export function overdueDays(state: ReviewState, now: number): number {
  return Math.max(0, Math.floor((now - state.nextReviewAt) / DAY_MS));
}

/** The ids due for review now, in order from most to least overdue. */
export function dueTopicIds(schedule: ReviewSchedule, now: number): string[] {
  return Object.entries(schedule)
    .filter(([, state]) => isDue(state, now))
    .sort((a, b) => overdueDays(b[1], now) - overdueDays(a[1], now))
    .map(([id]) => id);
}

/** The stored schedule. Bad text, a wrong shape, or an invalid entry gives no entry for that id. */
export function parseSchedule(raw: string | null): ReviewSchedule {
  if (!raw) return {};
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return {};
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
  const schedule: ReviewSchedule = {};
  for (const [id, entry] of Object.entries(value)) {
    const { masteredAt, stage, nextReviewAt, lastReviewAt } = (entry ?? {}) as Partial<ReviewState>;
    if (
      Number.isFinite(masteredAt) &&
      Number.isInteger(stage) &&
      (stage as number) >= 0 &&
      Number.isFinite(nextReviewAt) &&
      (lastReviewAt === null || Number.isFinite(lastReviewAt))
    ) {
      schedule[id] = {
        masteredAt: masteredAt as number,
        stage: stage as number,
        nextReviewAt: nextReviewAt as number,
        lastReviewAt: (lastReviewAt as number | null) ?? null,
      };
    }
  }
  return schedule;
}

export function serializeSchedule(schedule: ReviewSchedule): string {
  return JSON.stringify(schedule);
}
