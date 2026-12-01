"use client";

import {
  BOOKMARKS_STORAGE_KEY,
  PROGRESS_STORAGE_KEY,
  ROADMAP_STORAGE_KEY,
  parseProgress,
  serializeProgress,
  setKeys,
  toggleKey,
} from "@/lib/progress";
import { QUIZ_SCORES_STORAGE_KEY, parseScores, recordBest } from "@/lib/quiz";
import type { QuizScores } from "@/lib/quiz";
import { MASTERY_THRESHOLD, masteryStatus } from "@/lib/mastery";
import type { MasteryStatus } from "@/lib/mastery";
import {
  SPACED_REPETITION_STORAGE_KEY,
  advanceSchedule,
  isDue,
  parseSchedule,
  serializeSchedule,
  startSchedule,
} from "@/lib/spaced-repetition";
import type { ReviewSchedule } from "@/lib/spaced-repetition";
import { createStore } from "./createStore";

const EMPTY: ReadonlySet<string> = new Set();
const NO_SCORES: QuizScores = {};

/** A set of section keys. Progress and bookmarks each have one. */
function createKeyStore(storageKey: string, eventName: string) {
  const store = createStore<ReadonlySet<string>>({
    storageKey,
    eventName,
    parse: parseProgress,
    serialize: serializeProgress,
    empty: EMPTY,
    isEmpty: (keys) => keys.size === 0,
  });
  return {
    use: store.use,
    toggle: (key: string) => store.write(toggleKey(store.get(), key)),
    set: (keys: string[], value: boolean) => store.write(setKeys(store.get(), keys, value)),
    reset: () => store.write(EMPTY),
  };
}

const progress = createKeyStore(PROGRESS_STORAGE_KEY, "progress-change");
const bookmarks = createKeyStore(BOOKMARKS_STORAGE_KEY, "bookmarks-change");
const roadmap = createKeyStore(ROADMAP_STORAGE_KEY, "roadmap-change");

export const toggleDone = progress.toggle;
export const setDone = progress.set;
export const resetProgress = progress.reset;
export const toggleBookmark = bookmarks.toggle;
export const toggleLesson = roadmap.toggle;
export const setLessons = roadmap.set;
export const resetRoadmap = roadmap.reset;

/**
 * The set of done section keys. The static HTML and the first client
 * render show nothing done; the stored list appears after hydration.
 */
export const useProgress = progress.use;

/** The set of bookmarked section keys. Same first-render rule as `useProgress`. */
export const useBookmarks = bookmarks.use;

/** The set of done roadmap lesson keys. Same first-render rule as `useProgress`. */
export const useRoadmapProgress = roadmap.use;

const quizScores = createStore<QuizScores>({
  storageKey: QUIZ_SCORES_STORAGE_KEY,
  eventName: "quiz-scores-change",
  parse: parseScores,
  serialize: JSON.stringify,
  empty: NO_SCORES,
  isEmpty: (scores) => Object.keys(scores).length === 0,
});

/** The best quiz score of each topic. Same first-render rule as `useProgress`. */
export const useQuizScores = quizScores.use;

/** Records one quiz attempt. The best score stays unless this one is higher. */
export function saveQuizScore(slug: string, correct: number, total: number) {
  quizScores.write(recordBest(quizScores.get(), slug, correct, total));
}

const NO_SCHEDULE: ReviewSchedule = {};

const reviewSchedule = createStore<ReviewSchedule>({
  storageKey: SPACED_REPETITION_STORAGE_KEY,
  eventName: "spaced-repetition-change",
  parse: parseSchedule,
  serialize: serializeSchedule,
  empty: NO_SCHEDULE,
  isEmpty: (schedule) => Object.keys(schedule).length === 0,
});

/** The spaced-repetition schedule of every topic that has reached mastery at least once. */
export const useReviewSchedule = reviewSchedule.use;

/**
 * Records one Ultralearning quiz attempt for `topicId`: saves the best score
 * (same store and rules as `saveQuizScore`), and updates the spaced-repetition
 * schedule — starting it on first mastery, advancing it on a passing review,
 * or resetting it to "due now" on a failed review of an already-mastered topic.
 */
export function recordUltraQuizAttempt(topicId: string, correct: number, total: number, now = Date.now()) {
  const scoresBefore = quizScores.get();
  const wasMastered = masteryStatus(false, scoresBefore[topicId]) === "mastered";
  quizScores.write(recordBest(scoresBefore, topicId, correct, total));

  const passed = total > 0 && correct / total >= MASTERY_THRESHOLD;
  const schedule = reviewSchedule.get();
  const existing = schedule[topicId];

  if (!wasMastered && passed) {
    reviewSchedule.write({ ...schedule, [topicId]: startSchedule(now) });
  } else if (existing) {
    reviewSchedule.write({ ...schedule, [topicId]: advanceSchedule(existing, now, passed) });
  }
}

/** The mastery status of each Ultralearning topic: visited sections plus the best quiz score. */
export function ultraMasteryStatuses(
  visitedSectionKeys: ReadonlySet<string>,
  topics: { id: string; sectionKeys: string[] }[],
  scores: QuizScores,
): Record<string, MasteryStatus> {
  const result: Record<string, MasteryStatus> = {};
  for (const topic of topics) {
    const visited = topic.sectionKeys.some((key) => visitedSectionKeys.has(key));
    result[topic.id] = masteryStatus(visited, scores[topic.id]);
  }
  return result;
}

/** The ids due for review right now. */
export function dueReviewIds(schedule: ReviewSchedule, now = Date.now()): string[] {
  return Object.entries(schedule)
    .filter(([, state]) => isDue(state, now))
    .map(([id]) => id);
}
