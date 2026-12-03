import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ULTRA_TOPICS } from "../src/data/ultralearning.ts";

// ACCEPTANCE TEST: quiz integrity.
// Question: can a learner who knows NOTHING reach the mastery bar? It must be impossible by answer
// position ("always B"), by option length ("pick the longest"), or by other test-taking tells.
// If a check here fails, fix the QUESTIONS. Do not loosen a threshold.

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const PASS_RATIO = 0.8; // MASTERY_THRESHOLD in src/lib/mastery.ts

type Q = {
  topic: string;
  tier: number;
  id: string;
  prompt: string;
  options: string[];
  answer: number;
  why: string;
  source: string;
};

const bank: Q[] = ULTRA_TOPICS.flatMap((t) =>
  t.quiz.map((q) => ({
    topic: t.id,
    tier: t.tier,
    id: q.id,
    prompt: q.q,
    options: [...q.options],
    answer: q.answer,
    why: q.why,
    source: String((q as { source?: string }).source ?? ""),
  })),
);
const quizTopics = ULTRA_TOPICS.filter((t) => t.tier <= 2);
const forTopic = (id: string) => bank.filter((q) => q.topic === id);
const lens = (q: Q) => q.options.map((o) => o.length);
const others = (q: Q) => lens(q).filter((_, i) => i !== q.answer);
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const argExtreme = (xs: number[], pick: "max" | "min") => {
  let best = 0;
  xs.forEach((x, i) => {
    if (pick === "max" ? x > xs[best] : x < xs[best]) best = i;
  });
  return best;
};

test("Tier 1 topics ship at least 5 questions and Tier 2 topics at least 4", () => {
  for (const t of quizTopics) {
    const need = t.tier === 1 ? 5 : 4;
    assert.ok(forTopic(t.id).length >= need, `${t.id} (tier ${t.tier}) has ${forTopic(t.id).length} questions, needs ${need}`);
  }
});

test("every question has exactly 4 distinct options and a valid answer index", () => {
  for (const q of bank) {
    assert.equal(q.options.length, 4, `${q.id} has ${q.options.length} options`);
    assert.equal(new Set(q.options.map((o) => o.trim().toLowerCase())).size, 4, `${q.id} repeats an option`);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, `${q.id} has answer index ${q.answer}`);
  }
});

test("no giveaway options such as 'all of the above'", () => {
  const tell = /\b(all|none|any) of the above\b|\bboth [a-d] and [a-d]\b/i;
  for (const q of bank) for (const o of q.options) assert.ok(!tell.test(o), `${q.id}: giveaway option "${o}"`);
});

test("every question explains its answer and cites a real source file", () => {
  for (const q of bank) {
    assert.ok(q.why.trim().length >= 40, `${q.id} needs a real explanation (>= 40 chars)`);
    const file = q.source.split("#")[0].trim();
    assert.ok(file !== "", `${q.id} has no source`);
    const abs = join(ROOT, file);
    assert.ok(existsSync(abs) && statSync(abs).isFile() && statSync(abs).size > 200, `${q.id}: source "${q.source}" is not a real file`);
  }
});

test("question ids and prompts are unique", () => {
  assert.equal(new Set(bank.map((q) => q.id)).size, bank.length, "duplicate question id");
  assert.equal(new Set(bank.map((q) => q.prompt.trim().toLowerCase())).size, bank.length, "duplicate prompt");
});

test("correct answers are spread across all four positions", () => {
  assert.ok(bank.length >= 40, `the bank has only ${bank.length} questions`);
  for (let p = 0; p < 4; p++) {
    const s = bank.filter((q) => q.answer === p).length / bank.length;
    assert.ok(s >= 0.15 && s <= 0.35, `position ${p} holds ${(s * 100).toFixed(0)}% of correct answers (want 15-35%)`);
  }
  for (const t of quizTopics) {
    const qs = forTopic(t.id);
    const positions = qs.map((q) => q.answer);
    assert.ok(new Set(positions).size >= 3, `${t.id}: correct answers use fewer than 3 positions`);
    const counts = [0, 1, 2, 3].map((p) => positions.filter((x) => x === p).length);
    assert.ok(Math.max(...counts) <= Math.ceil(qs.length / 2), `${t.id}: one position holds ${Math.max(...counts)} of ${qs.length} answers`);
  }
});

test("the correct option is not systematically the longest", () => {
  assert.ok(bank.length >= 40, `the bank has only ${bank.length} questions`);
  const strictlyLongest = bank.filter((q) => lens(q)[q.answer] > Math.max(...others(q))).length / bank.length;
  assert.ok(strictlyLongest <= 0.4, `the correct option is the strictly longest in ${(strictlyLongest * 100).toFixed(0)}% of questions (want <= 40%)`);
  const ratio = mean(bank.map((q) => lens(q)[q.answer] / mean(others(q))));
  assert.ok(ratio >= 0.8 && ratio <= 1.2, `correct options average ${ratio.toFixed(2)}x the length of the distractors (want 0.8-1.2)`);
  const obvious = bank.filter((q) => lens(q)[q.answer] >= 1.5 * mean(others(q))).length / bank.length;
  assert.ok(obvious <= 0.15, `${(obvious * 100).toFixed(0)}% of questions have a correct option >= 1.5x the distractor length (want <= 15%)`);
});

test("learners who know nothing cannot reach the mastery bar on any topic quiz", () => {
  const strategies: Record<string, (q: Q) => number> = {
    "always A": () => 0,
    "always B": () => 1,
    "always C": () => 2,
    "always D": () => 3,
    "always the longest": (q) => argExtreme(lens(q), "max"),
    "always the shortest": (q) => argExtreme(lens(q), "min"),
  };
  for (const t of quizTopics) {
    const qs = forTopic(t.id);
    assert.ok(qs.length > 0, `${t.id} has no quiz`);
    for (const [name, pick] of Object.entries(strategies)) {
      const right = qs.filter((q) => pick(q) === q.answer).length;
      assert.ok(right / qs.length < PASS_RATIO, `${t.id}: "${name}" scores ${right}/${qs.length}, which would count as mastered`);
    }
  }
});
