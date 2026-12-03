import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// src/data/ultralearning.ts uses no "@/" imports and no server-only APIs,
// so node:test can run it directly like the lesson/topic content tests do.
import { ULTRA_TOPICS, TIER_META, getUltraTopic, tierEffortHours, topicsByTier } from "../src/data/ultralearning.ts";

test("every topic has a unique id", () => {
  const ids = ULTRA_TOPICS.map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("there are 38 topics: 18 Parts plus the 20 lesson phases", () => {
  assert.equal(ULTRA_TOPICS.length, 38);
  assert.equal(ULTRA_TOPICS.filter((t) => t.kind === "part").length, 18);
  assert.equal(ULTRA_TOPICS.filter((t) => t.kind === "phase").length, 20);
});

test("every tier (1-4) is used and TIER_META covers all four", () => {
  for (const tier of [1, 2, 3, 4] as const) {
    assert.ok(ULTRA_TOPICS.some((t) => t.tier === tier), `no topic tagged tier ${tier}`);
    assert.ok(TIER_META[tier], `TIER_META missing tier ${tier}`);
  }
});

test("every prerequisite id points at a real topic", () => {
  const ids = new Set(ULTRA_TOPICS.map((t) => t.id));
  for (const topic of ULTRA_TOPICS) {
    for (const prereq of topic.prerequisites) {
      assert.ok(ids.has(prereq), `${topic.id} lists unknown prerequisite "${prereq}"`);
    }
  }
});

test("a topic never lists itself as its own prerequisite", () => {
  for (const topic of ULTRA_TOPICS) assert.ok(!topic.prerequisites.includes(topic.id), topic.id);
});

test("every Tier 1 and Tier 2 topic ships a self-check quiz", () => {
  for (const topic of ULTRA_TOPICS) {
    if (topic.tier === 1 || topic.tier === 2) {
      assert.ok(topic.quiz.length > 0, `${topic.id} (tier ${topic.tier}) has no quiz`);
    }
  }
});

test("every quiz question has a valid answer index and at least 2 options", () => {
  for (const topic of ULTRA_TOPICS) {
    for (const q of topic.quiz) {
      assert.ok(q.options.length >= 2, `${topic.id}/${q.id}: fewer than 2 options`);
      assert.ok(q.answer >= 0 && q.answer < q.options.length, `${topic.id}/${q.id}: answer out of range`);
    }
  }
});

test("quiz question ids are unique within a topic", () => {
  for (const topic of ULTRA_TOPICS) {
    const ids = topic.quiz.map((q) => q.id);
    assert.equal(new Set(ids).size, ids.length, topic.id);
  }
});

test("getUltraTopic finds a known id and returns undefined for an unknown one", () => {
  assert.equal(getUltraTopic("llm-fundamentals")?.title, "LLM Fundamentals (Part 1)");
  assert.equal(getUltraTopic("does-not-exist"), undefined);
});

test("topicsByTier and tierEffortHours agree with a manual filter", () => {
  const tier1 = topicsByTier(1);
  assert.equal(tier1.length, ULTRA_TOPICS.filter((t) => t.tier === 1).length);
  assert.equal(
    tierEffortHours(1),
    tier1.reduce((sum, t) => sum + t.effortHours, 0),
  );
});

test("docs/ultralearning-roadmap.md exists and mentions every topic id", () => {
  const doc = readFileSync(new URL("../docs/ultralearning-roadmap.md", import.meta.url), "utf8");
  for (const topic of ULTRA_TOPICS) {
    assert.ok(doc.includes(topic.id), `docs/ultralearning-roadmap.md does not mention "${topic.id}"`);
  }
});
