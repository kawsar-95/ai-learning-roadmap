import { test } from "node:test";
import assert from "node:assert/strict";
import {
  REVIEW_INTERVALS_DAYS,
  advanceSchedule,
  dueTopicIds,
  isDue,
  overdueDays,
  parseSchedule,
  serializeSchedule,
  startSchedule,
} from "../src/lib/spaced-repetition.ts";

const DAY = 24 * 60 * 60 * 1000;

test("REVIEW_INTERVALS_DAYS: same-day, next-day, 3-day, 7-day, 30-day", () => {
  assert.deepEqual([...REVIEW_INTERVALS_DAYS], [0, 1, 3, 7, 30]);
});

test("startSchedule: stage 0, due the same day mastery happened", () => {
  const now = 1000 * DAY;
  const state = startSchedule(now);
  assert.equal(state.stage, 0);
  assert.equal(state.nextReviewAt, now);
  assert.equal(state.lastReviewAt, null);
});

test("advanceSchedule: a passing review moves to the next interval", () => {
  const now = 1000 * DAY;
  const state = startSchedule(now);
  const next = advanceSchedule(state, now, true);
  assert.equal(next.stage, 1);
  assert.equal(next.nextReviewAt, now + 1 * DAY);
});

test("advanceSchedule: stage never exceeds the last interval (30-day)", () => {
  let state = startSchedule(0);
  for (let i = 0; i < 10; i++) state = advanceSchedule(state, state.nextReviewAt, true);
  assert.equal(state.stage, REVIEW_INTERVALS_DAYS.length - 1);
});

test("advanceSchedule: a failed review resets to stage 0, due right away", () => {
  const now = 1000 * DAY;
  const mastered = advanceSchedule(startSchedule(0), 7 * DAY, true); // stage 1
  const failed = advanceSchedule(mastered, now, false);
  assert.equal(failed.stage, 0);
  assert.equal(failed.nextReviewAt, now);
});

test("isDue / overdueDays", () => {
  const state = startSchedule(0);
  assert.equal(isDue(state, 0), true);
  assert.equal(overdueDays(state, 3 * DAY), 3);
  const future = advanceSchedule(state, 0, true); // due in 1 day
  assert.equal(isDue(future, 0), false);
  assert.equal(overdueDays(future, 0), 0);
});

test("dueTopicIds: sorted most overdue first, excludes not-yet-due topics", () => {
  const now = 10 * DAY;
  const schedule = {
    a: { masteredAt: 0, stage: 0, nextReviewAt: 1 * DAY, lastReviewAt: null },
    b: { masteredAt: 0, stage: 0, nextReviewAt: 5 * DAY, lastReviewAt: null },
    c: { masteredAt: 0, stage: 0, nextReviewAt: 20 * DAY, lastReviewAt: null },
  };
  assert.deepEqual(dueTopicIds(schedule, now), ["a", "b"]);
});

test("parseSchedule / serializeSchedule round-trip", () => {
  const schedule = { x: { masteredAt: 0, stage: 2, nextReviewAt: 7 * DAY, lastReviewAt: 3 * DAY } };
  const raw = serializeSchedule(schedule);
  assert.deepEqual(parseSchedule(raw), schedule);
});

test("parseSchedule: bad or missing data gives an empty schedule", () => {
  for (const raw of [null, "", "not json", "[]", '"x"', "null"]) {
    assert.deepEqual(parseSchedule(raw), {}, String(raw));
  }
});

test("parseSchedule: drops an entry with an invalid shape, keeps the valid ones", () => {
  const raw = JSON.stringify({
    good: { masteredAt: 0, stage: 0, nextReviewAt: 1, lastReviewAt: null },
    bad: { masteredAt: "nope", stage: 0, nextReviewAt: 1, lastReviewAt: null },
  });
  const parsed = parseSchedule(raw);
  assert.ok(parsed.good);
  assert.ok(!parsed.bad);
});
