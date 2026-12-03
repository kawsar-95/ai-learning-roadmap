import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MASTERY_THRESHOLD,
  isWeakScore,
  masteryStatus,
  scoreRatio,
} from "../src/lib/mastery.ts";

test("masteryStatus: no visit and no quiz attempt is not-started", () => {
  assert.equal(masteryStatus(false, undefined), "not-started");
});

test("masteryStatus: a visit alone is visited, never mastered", () => {
  assert.equal(masteryStatus(true, undefined), "visited");
});

test("masteryStatus: a quiz attempt below the threshold is visited, not mastered", () => {
  assert.equal(masteryStatus(false, { best: 1, total: 3 }), "visited");
});

test(`masteryStatus: a quiz attempt at or above ${MASTERY_THRESHOLD * 100}% is mastered`, () => {
  assert.equal(masteryStatus(false, { best: 4, total: 5 }), "mastered");
  assert.equal(masteryStatus(false, { best: 3, total: 3 }), "mastered");
});

test("masteryStatus: a page visit never substitutes for a passing quiz", () => {
  assert.equal(masteryStatus(true, { best: 1, total: 5 }), "visited");
});

test("scoreRatio: undefined or zero-total gives null", () => {
  assert.equal(scoreRatio(undefined), null);
  assert.equal(scoreRatio({ best: 0, total: 0 }), null);
});

test("scoreRatio: the ratio of best to total", () => {
  assert.equal(scoreRatio({ best: 3, total: 5 }), 0.6);
});

test("isWeakScore: below the weak threshold is weak, at or above is not", () => {
  assert.equal(isWeakScore(0.5), true);
  assert.equal(isWeakScore(0.6), false);
  assert.equal(isWeakScore(null), false);
});
