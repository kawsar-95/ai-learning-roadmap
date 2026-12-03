import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ULTRA_TOPICS } from "../src/data/ultralearning.ts";
import { PRIORITY_WEIGHTS, priorityScore, dependencyRating, topicPriority, recommendNext } from "../src/lib/priority.ts";

// ACCEPTANCE TEST: a transparent priority score for every topic.
// Contract (src/lib/priority.ts, pure TS, no "@/" imports):
//   PRIORITY_WEIGHTS  { relevance, frequency, impact, dependency }  positive, sum to 1. Difficulty is NOT a weight.
//   priorityScore(f)  0..100 from 1-5 ratings. It must ignore f.difficulty ("never confuse difficulty with importance").
//   dependencyRating(id, topics)  1-5, DERIVED from how many topics depend on `id` through prerequisites (transitively).
//   topicPriority(topic, all)     { score, dependency, breakdown[4]{factor,rating,weight,points}, learningEfficiency }
//   recommendNext(topics, masteredIds, limit = 3)  next topics to study: prerequisites mastered, best score first.
// Each topic carries: priority: { relevance, frequency, impact, difficulty (ints 1-5), rationale: {same four keys -> string} }
// and optionally tierNote (string) when its tier disagrees with its score.

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const FACTORS = ["relevance", "frequency", "impact", "dependency"] as const;
type Input = Parameters<typeof priorityScore>[0];
type Rated = {
  priority: {
    relevance: number;
    frequency: number;
    impact: number;
    difficulty: number;
    rationale: Record<"relevance" | "frequency" | "impact" | "difficulty", string>;
  };
  tierNote?: string;
};
const rated = (t: unknown) => t as Rated;
const input = (o: Record<string, number>) => o as unknown as Input;

test("weights are positive, sum to 1, and difficulty is not one of them", () => {
  assert.deepEqual(Object.keys(PRIORITY_WEIGHTS).sort(), [...FACTORS].sort());
  const sum = Object.values(PRIORITY_WEIGHTS).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1) < 1e-9, `weights sum to ${sum}`);
  for (const w of Object.values(PRIORITY_WEIGHTS)) assert.ok(w > 0);
});

test("priorityScore spans 0..100, rises with every factor, and ignores difficulty", () => {
  assert.equal(priorityScore(input({ relevance: 1, frequency: 1, impact: 1, dependency: 1 })), 0);
  assert.equal(priorityScore(input({ relevance: 5, frequency: 5, impact: 5, dependency: 5 })), 100);
  const mid = { relevance: 3, frequency: 4, impact: 5, dependency: 2 };
  assert.equal(priorityScore(input({ ...mid, difficulty: 1 })), priorityScore(input({ ...mid, difficulty: 5 })));
  for (const k of FACTORS) {
    assert.ok(priorityScore(input({ ...mid, [k]: 5 })) > priorityScore(input({ ...mid, [k]: 1 })), `${k} does not raise the score`);
  }
});

test("dependencyRating comes from the prerequisite graph", () => {
  // a is needed by b, c (through b) and d; b by c; c, d, e are needed by nothing.
  const g = [
    { id: "a", prerequisites: [] as string[] },
    { id: "b", prerequisites: ["a"] },
    { id: "c", prerequisites: ["b"] },
    { id: "d", prerequisites: ["a"] },
    { id: "e", prerequisites: [] as string[] },
  ];
  assert.equal(dependencyRating("e", g as never), 1);
  assert.equal(dependencyRating("c", g as never), 1);
  assert.ok(dependencyRating("a", g as never) > dependencyRating("b", g as never));
  assert.ok(dependencyRating("b", g as never) >= dependencyRating("c", g as never));
  for (const t of ULTRA_TOPICS) {
    const r = dependencyRating(t.id, ULTRA_TOPICS);
    assert.ok(Number.isInteger(r) && r >= 1 && r <= 5, `${t.id} dependency rating ${r}`);
  }
  const rs = ULTRA_TOPICS.map((t) => dependencyRating(t.id, ULTRA_TOPICS));
  assert.ok(Math.max(...rs) >= 3 && Math.min(...rs) === 1, "ratings should span the range on the real graph");
});

test("every topic has integer 1-5 ratings and its own written reason for each", () => {
  const reasons = new Set<string>();
  let total = 0;
  for (const t of ULTRA_TOPICS) {
    const p = rated(t).priority;
    assert.ok(p, `${t.id} has no priority block`);
    for (const k of ["relevance", "frequency", "impact", "difficulty"] as const) {
      assert.ok(Number.isInteger(p[k]) && p[k] >= 1 && p[k] <= 5, `${t.id}.${k} = ${p[k]}`);
      const why = p.rationale?.[k] ?? "";
      assert.ok(why.trim().length >= 25, `${t.id}.${k} needs a real reason`);
      reasons.add(why.trim().toLowerCase());
      total++;
    }
  }
  assert.ok(reasons.size / total >= 0.9, "reasons are copy-pasted across topics");
  for (const k of ["relevance", "frequency", "impact", "difficulty"] as const) {
    const distinct = new Set(ULTRA_TOPICS.map((t) => rated(t).priority[k]));
    assert.ok(distinct.size >= 3, `${k} uses fewer than 3 distinct ratings, so it says nothing`);
  }
});

test("topicPriority explains the score factor by factor", () => {
  for (const t of ULTRA_TOPICS) {
    const r = topicPriority(t, ULTRA_TOPICS);
    const p = rated(t).priority;
    assert.equal(r.dependency, dependencyRating(t.id, ULTRA_TOPICS));
    const expected = priorityScore(input({ relevance: p.relevance, frequency: p.frequency, impact: p.impact, dependency: r.dependency }));
    assert.ok(Math.abs(r.score - expected) < 1e-6, `${t.id}: score ${r.score} != ${expected}`);
    assert.equal(r.breakdown.length, 4);
    assert.deepEqual([...r.breakdown.map((b: { factor: string }) => b.factor)].sort(), [...FACTORS].sort());
    assert.ok(Math.abs(r.breakdown.reduce((a: number, b: { points: number }) => a + b.points, 0) - r.score) < 0.01, `${t.id}: points do not add up`);
    assert.ok(Math.abs(r.breakdown.reduce((a: number, b: { weight: number }) => a + b.weight, 0) - 1) < 1e-9);
    assert.ok(Math.abs(r.learningEfficiency - r.score / t.effortHours) < 0.01, `${t.id}: learningEfficiency is score per study hour`);
  }
});

test("tiers agree with the computed scores, or the exception is justified in writing", () => {
  const score = new Map(ULTRA_TOPICS.map((t) => [t.id, topicPriority(t, ULTRA_TOPICS).score]));
  const avg = (tier: number) => {
    const xs = ULTRA_TOPICS.filter((t) => t.tier === tier).map((t) => score.get(t.id)!);
    return xs.reduce((a, b) => a + b, 0) / xs.length;
  };
  const means = [1, 2, 3, 4].map(avg);
  assert.ok(means[0] > means[1] && means[1] > means[2] && means[2] > means[3], `tier means ${means.map((m) => m.toFixed(1)).join(" > ")} are not strictly decreasing`);
  let outliers = 0;
  for (const t of ULTRA_TOPICS) {
    const s = score.get(t.id)!;
    const tooLow = t.tier <= 2 && s < avg(t.tier + 1);
    const tooHigh = t.tier >= 3 && s > avg(t.tier - 1);
    if (tooLow || tooHigh) {
      outliers++;
      assert.ok((rated(t).tierNote ?? "").trim().length >= 40, `${t.id} (tier ${t.tier}, score ${s.toFixed(0)}) disagrees with its score and has no tierNote`);
    }
  }
  assert.ok(outliers / ULTRA_TOPICS.length <= 0.25, `${outliers} of ${ULTRA_TOPICS.length} topics disagree with their score`);
});

test("recommendNext offers only topics whose prerequisites are mastered, best score first", () => {
  const none = new Set<string>();
  const first = recommendNext(ULTRA_TOPICS, none, 5);
  assert.ok(first.length > 0);
  for (const t of first) assert.ok(t.prerequisites.every((p: string) => none.has(p)), `${t.id} has unmet prerequisites`);
  const scores = first.map((t: (typeof ULTRA_TOPICS)[number]) => topicPriority(t, ULTRA_TOPICS).score);
  for (let i = 1; i < scores.length; i++) assert.ok(scores[i - 1] >= scores[i], "not ordered by score");
  assert.equal(recommendNext(ULTRA_TOPICS, none, 2).length, 2);

  const top = first[0];
  const after = recommendNext(ULTRA_TOPICS, new Set([top.id]), 100);
  assert.ok(!after.some((t: (typeof ULTRA_TOPICS)[number]) => t.id === top.id), "a mastered topic must not be offered again");
  const unlocked = ULTRA_TOPICS.filter((t) => t.prerequisites.length > 0 && t.prerequisites.every((p) => p === top.id));
  for (const d of unlocked) assert.ok(after.some((t: (typeof ULTRA_TOPICS)[number]) => t.id === d.id), `${d.id} should unlock`);

  assert.deepEqual(recommendNext(ULTRA_TOPICS, new Set(ULTRA_TOPICS.map((t) => t.id)), 3), []);
});

test("the written roadmap explains the formula, the method, and lists every score", () => {
  const doc = readFileSync(join(ROOT, "docs/ultralearning-roadmap.md"), "utf8");
  assert.match(doc, /how the priority score works/i);
  for (const [factor, weight] of Object.entries(PRIORITY_WEIGHTS)) {
    assert.ok(doc.toLowerCase().includes(factor), `the doc never mentions ${factor}`);
    assert.ok(doc.includes(`${Math.round(weight * 100)}%`), `the doc never states the ${factor} weight`);
  }
  for (const t of ULTRA_TOPICS) {
    const s = Math.round(topicPriority(t, ULTRA_TOPICS).score);
    const hasRow = doc.split("\n").some((l) => l.includes(t.id) && new RegExp(`\\b${s}\\b`).test(l));
    assert.ok(hasRow, `no line in the doc shows ${t.id} with score ${s}`);
  }
  for (const technique of ["metalearning", "focus", "directness", "drill", "retrieval", "feedback", "retention", "intuition", "experimentation"]) {
    assert.ok(doc.toLowerCase().includes(technique), `the doc never covers the "${technique}" technique`);
  }
});

test("learner-facing text does not talk about 'the mission'", () => {
  for (const file of ["src/data/ultralearning.ts", "docs/ultralearning-roadmap.md"]) {
    const text = readFileSync(join(ROOT, file), "utf8");
    assert.doesNotMatch(text, /\bmission\b/i, `${file} mentions "mission"`);
  }
});
