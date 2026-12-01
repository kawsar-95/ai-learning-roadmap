import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { applyReviewAttempt, startSchedule, REVIEW_INTERVALS_DAYS } from "../src/lib/spaced-repetition.ts";

// ACCEPTANCE TEST: spaced repetition must not be gameable by cramming.
// `applyReviewAttempt(existing, passed, now)` is the one pure rule the hook uses after every quiz attempt.
//   - no schedule yet + pass  -> startSchedule(now)        (first mastery)
//   - no schedule yet + fail  -> undefined                  (nothing to schedule)
//   - schedule + fail         -> stage 0, due now           (any time, even early)
//   - schedule + pass, due    -> advance exactly one stage  (even if very overdue)
//   - schedule + pass, early  -> unchanged                  (cramming earns nothing)

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const DAY = 24 * 60 * 60 * 1000;
const MIN = 60 * 1000;
const T0 = Date.UTC(2026, 11, 2, 10, 0, 0);

test("a first pass starts the schedule and a first fail starts nothing", () => {
  assert.deepEqual(applyReviewAttempt(undefined, true, T0), startSchedule(T0));
  assert.equal(applyReviewAttempt(undefined, false, T0), undefined);
});

test("the same-day review, due right after mastery, advances to the next-day stage", () => {
  const s1 = applyReviewAttempt(startSchedule(T0), true, T0 + MIN)!;
  assert.equal(s1.stage, 1);
  assert.equal(s1.nextReviewAt, T0 + MIN + REVIEW_INTERVALS_DAYS[1] * DAY);
});

test("a pass before the review is due does not advance the schedule", () => {
  const s1 = applyReviewAttempt(startSchedule(T0), true, T0 + MIN)!;
  const early = applyReviewAttempt(s1, true, T0 + 2 * MIN)!;
  assert.equal(early.stage, s1.stage);
  assert.equal(early.nextReviewAt, s1.nextReviewAt);
});

test("cramming (ten perfect attempts one minute apart) cannot reach the long intervals", () => {
  let s = applyReviewAttempt(undefined, true, T0)!;
  for (let i = 1; i <= 10; i++) s = applyReviewAttempt(s, true, T0 + i * MIN)!;
  assert.ok(s.stage <= 1, `ended at stage ${s.stage}`);
  assert.ok(s.nextReviewAt <= T0 + DAY + 10 * MIN, "next review is more than a day away");
});

test("a failed review resets to stage 0, due immediately, even when it was early", () => {
  const s1 = applyReviewAttempt(startSchedule(T0), true, T0 + MIN)!;
  const failed = applyReviewAttempt(s1, false, T0 + 2 * MIN)!;
  assert.equal(failed.stage, 0);
  assert.equal(failed.nextReviewAt, T0 + 2 * MIN);
});

test("a very overdue review advances one stage, not several", () => {
  const s1 = applyReviewAttempt(startSchedule(T0), true, T0 + MIN)!;
  const late = s1.nextReviewAt + 40 * DAY;
  const s2 = applyReviewAttempt(s1, true, late)!;
  assert.equal(s2.stage, 2);
  assert.equal(s2.nextReviewAt, late + REVIEW_INTERVALS_DAYS[2] * DAY);
});

test("passing exactly when due walks the whole ladder: same day, 1, 3, 7, 30 days", () => {
  let s = startSchedule(T0);
  let now = T0;
  const stages = [s.stage];
  for (let i = 1; i < REVIEW_INTERVALS_DAYS.length; i++) {
    now = Math.max(now, s.nextReviewAt);
    s = applyReviewAttempt(s, true, now)!;
    stages.push(s.stage);
  }
  assert.deepEqual(stages, [0, 1, 2, 3, 4]);
  assert.equal(s.nextReviewAt, now + 30 * DAY);
  now = s.nextReviewAt;
  const again = applyReviewAttempt(s, true, now)!;
  assert.equal(again.stage, 4, "the last stage stays at 30 days");
  assert.equal(again.nextReviewAt, now + 30 * DAY);
});

test("the progress hook sends every attempt through applyReviewAttempt", () => {
  const src = readFileSync(join(ROOT, "src/components/progress/useProgress.ts"), "utf8");
  assert.match(src, /applyReviewAttempt\(/);
  assert.doesNotMatch(src, /advanceSchedule\(existing/);
});
