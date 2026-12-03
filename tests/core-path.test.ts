import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildRoadmap } from "../src/lib/roadmap-schema.ts";
import { PHASE_PATHS } from "../src/data/ultralearning-core.ts";
import { lessonRole, pathRole, resolvePhasePath } from "../src/lib/core-path.ts";
import { ULTRA_TOPICS } from "../src/data/ultralearning.ts";

// ACCEPTANCE TEST: the lesson-level 80/20 path.
// The Learning Dashboard tiers whole topics. This file checks the layer under it: which lessons of a phase
// are the essential ones, which are put off, and that the picks are real, cheap enough, and tested.

const read = (name: string): unknown => JSON.parse(readFileSync(new URL(`../src/data/${name}`, import.meta.url), "utf8"));
const phases = buildRoadmap(read("roadmap-lessons.json"), read("roadmap-phases.json")).flatMap((stage) => stage.phases);
const phaseTopics = ULTRA_TOPICS.filter((t) => t.kind === "phase");
const resolved = phaseTopics.map((topic) => {
  const phase = phases.find((p) => p.folder === topic.id);
  assert.ok(phase, `${topic.id} is a real phase`);
  const path = resolvePhasePath(phase, topic.tier);
  assert.ok(path, `${topic.id} has a path`);
  return { topic, phase, path };
});

test("every lesson phase has a path, and nothing else does", () => {
  assert.deepEqual(Object.keys(PHASE_PATHS).sort(), phaseTopics.map((t) => t.id).sort());
  assert.equal(resolved.length, 20);
});

test("every pick and skip range points at real lessons, with no repeats or overlaps", () => {
  // resolvePhasePath throws on a missing lesson, a repeated pick, an empty range, or a pick inside a range.
  for (const { path } of resolved) assert.ok(path.picks.length > 0);
  for (const { phase, path } of resolved) {
    const ns = path.picks.map((p) => p.n);
    assert.deepEqual(ns, [...ns].sort((a, b) => a - b), `${phase.folder}: picks are in lesson order`);
    assert.ok(path.picks.every((p) => p.title.length > 0 && p.minutes > 0 && /^\d\d-[a-z0-9-]+$/.test(p.dir)));
  }
});

test("a broken path fails loudly instead of showing a dead link", () => {
  const phase = phases.find((p) => p.folder === "13-tools-and-protocols")!;
  const saved = PHASE_PATHS["13-tools-and-protocols"];
  try {
    PHASE_PATHS["13-tools-and-protocols"] = { core: [{ n: 999, why: "x" }], skip: [] };
    assert.throws(() => resolvePhasePath(phase, 1), /no lesson 999/);
    PHASE_PATHS["13-tools-and-protocols"] = { core: [{ n: 6, why: "x" }], skip: [{ from: 5, to: 7, reason: "x" }] };
    assert.throws(() => resolvePhasePath(phase, 1), /both a pick and in a skip range/);
    PHASE_PATHS["13-tools-and-protocols"] = { core: [{ n: 6, why: "x" }, { n: 6, why: "y" }], skip: [] };
    assert.throws(() => resolvePhasePath(phase, 1), /twice/);
    PHASE_PATHS["13-tools-and-protocols"] = { core: [{ n: 6, why: "x" }], skip: [{ from: 900, to: 910, reason: "x" }] };
    assert.throws(() => resolvePhasePath(phase, 1), /holds no lesson/);
    PHASE_PATHS["13-tools-and-protocols"] = { core: [{ n: 6, why: "x" }], skip: [{ from: 8, to: 12, reason: "x" }, { from: 12, to: 14, reason: "y" }] };
    assert.throws(() => resolvePhasePath(phase, 1), /two skip ranges/);
  } finally {
    PHASE_PATHS["13-tools-and-protocols"] = saved;
  }
});

test("every lesson that a quiz question cites is on the essential path, so the quiz never asks about a skipped lesson", () => {
  for (const { topic, path } of resolved) {
    const picked = new Set(path.picks.map((p) => `src/content/lessons/${topic.id}/${p.dir}.md`));
    for (const q of topic.quiz) {
      const source = (q.source ?? "").split("#")[0];
      if (!source.startsWith(`src/content/lessons/${topic.id}/`)) continue;
      assert.ok(picked.has(source), `${q.id} cites ${source}, which is not a pick of ${topic.id}`);
    }
  }
});

test("Tier 1 and 2 picks add up to about the topic's effort hours; Tier 3 and 4 starters stay under it", () => {
  for (const { topic, path } of resolved) {
    const effortMinutes = topic.effortHours * 60;
    const ratio = path.pickMinutes / effortMinutes;
    if (topic.tier <= 2) {
      assert.ok(ratio >= 0.5 && ratio <= 1.5, `${topic.id}: picks take ${(path.pickMinutes / 60).toFixed(1)} h against ${topic.effortHours} h of effort`);
    } else {
      assert.ok(ratio >= 0.25 && ratio <= 1.5, `${topic.id}: starter picks take ${(path.pickMinutes / 60).toFixed(1)} h against ${topic.effortHours} h of effort`);
    }
  }
});

test("the essential path is a minority of the lessons, not a rename of the whole phase", () => {
  for (const { topic, phase, path } of resolved) {
    if (phase.lessons.length >= 25) {
      assert.ok(path.picks.length / phase.lessons.length <= 0.4, `${topic.id}: ${path.picks.length} of ${phase.lessons.length} lessons is more than 40%`);
    }
    assert.ok(path.pickMinutes < path.totalMinutes, `${topic.id}: the picks are the whole phase`);
  }
  const essential = resolved.filter((r) => r.topic.tier <= 2);
  const picks = essential.reduce((sum, r) => sum + r.path.pickMinutes, 0);
  const all = essential.reduce((sum, r) => sum + r.path.totalMinutes, 0);
  assert.ok(picks / all <= 0.45, `Tier 1 and 2 picks are ${((100 * picks) / all).toFixed(0)}% of those phases' time (want <= 45%)`);
});

test("every pick has a reason, and every skip says why and when to come back", () => {
  for (const [folder, path] of Object.entries(PHASE_PATHS)) {
    for (const pick of path.core) assert.ok(pick.why.length >= 10 && pick.why.length <= 160, `${folder} lesson ${pick.n}: reason is ${pick.why.length} chars`);
    for (const group of path.skip) assert.ok(group.reason.length >= 20 && group.reason.length <= 260, `${folder} ${group.from}-${group.to}: reason is ${group.reason.length} chars`);
  }
});

test("the content the audit flagged as out of fit is put off, with the hours it saves", () => {
  const skipped = (folder: string, from: number, to: number) => {
    const entry = resolved.find((r) => r.topic.id === folder)!;
    const group = entry.path.skips.find((g) => g.from <= from && g.to >= to);
    assert.ok(group, `${folder} lessons ${from}-${to} are not on a skip list`);
    return group;
  };
  assert.equal(Math.round(skipped("13-tools-and-protocols", 32, 45).minutes / 6) / 10, 32.4, "binary reverse engineering: 32.4 h");
  assert.equal(Math.round(skipped("14-agent-engineering", 47, 54).minutes / 6) / 10, 9.2, "product discovery: 9.2 h");
  assert.equal(Math.round(skipped("15-autonomous-systems", 2, 8).minutes / 6) / 10, 7, "self-improving agents: 7 h");
  assert.ok(skipped("19-capstone-projects", 1, 17).minutes / 60 > 400, "the multi-week capstones are put off");
});

test("lessonRole agrees with the resolved paths", () => {
  for (const { topic, path } of resolved) {
    for (const pick of path.picks) assert.equal(lessonRole(topic.id, pick.n), "core");
    for (const group of path.skips) assert.equal(lessonRole(topic.id, group.from), "skip");
  }
  assert.equal(lessonRole("13-tools-and-protocols", 6), "core");
  assert.equal(lessonRole("13-tools-and-protocols", 40), "skip");
  assert.equal(lessonRole("13-tools-and-protocols", 3), "skip");
  assert.equal(lessonRole("13-tools-and-protocols", 23), "skip");
  assert.equal(lessonRole("no-such-phase", 1), null);
});

test("Tier 1 and 2 phases get an essential path; Tier 3 and 4 phases get a starter list", () => {
  for (const { topic, path } of resolved) assert.equal(path.role, topic.tier <= 2 ? "essential" : "starter", topic.id);
  assert.equal(pathRole(1), "essential");
  assert.equal(pathRole(4), "starter");
});

test("every lesson of a phase is a pick, put off, or extra depth, and the minutes add up", () => {
  for (const { topic, phase, path } of resolved) {
    const skipped = path.skips.reduce((n, g) => n + g.count, 0);
    assert.equal(path.picks.length + skipped + path.restLessonCount, phase.lessons.length, `${topic.id}: lesson counts`);
    assert.equal(path.pickMinutes + path.skipMinutes + path.restMinutes, path.totalMinutes, `${topic.id}: minutes`);
    const unlisted = phase.lessons.filter((l) => lessonRole(topic.id, l.n) === null);
    assert.equal(unlisted.length, path.restLessonCount, `${topic.id}: lessonRole() null count`);
  }
  // The docs say 40 lessons (40.9 h) of the Tier 1 and 2 phases are extra depth.
  const essential = resolved.filter((r) => r.topic.tier <= 2);
  assert.equal(essential.reduce((n, r) => n + r.path.restLessonCount, 0), 40);
});
