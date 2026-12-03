import { test } from "node:test";
import assert from "node:assert/strict";
import { ULTRA_TOPICS } from "../src/data/ultralearning.ts";
import { LEARNING_GUIDES } from "../src/data/ultralearning-guides.ts";

// ACCEPTANCE TEST: every Tier 1 topic has a guide in the nine-step teaching format:
//   1 what is it (simple English)   2 why a QA engineer cares   3 the 20% that matters
//   4 technical understanding (diagram + working code)   5 direct application (what to build)
//   6 drills (basic / intermediate / advanced)   7 active recall (5 questions, answers hidden in the UI)
//   8 mastery test (an unfamiliar problem)   9 real-world use in the Agentic QA workflow
// Contract: src/data/ultralearning-guides.ts exports LEARNING_GUIDES: Record<topicId, LearningGuide>.

type Drill = { task: string; successCheck: string };
type Guide = {
  whatIsIt: string;
  whyQaCares: string;
  twentyPercent: string[];
  analogy: string;
  technical: { explanation: string; diagram: string; code: { language: string; code: string; note?: string } };
  directApplication: string;
  drills: { basic: Drill; intermediate: Drill; advanced: Drill };
  recall: { q: string; a: string }[];
  masteryTest: { problem: string; passCriteria: string[] };
  realWorld: string;
  sources: { title: string; url: string; claim: string }[];
  verifiedOn: string;
};

const guides = LEARNING_GUIDES as unknown as Record<string, Guide>;
const tier1 = ULTRA_TOPICS.filter((t) => t.tier === 1);
const within = (s: string, lo: number, hi: number) => s.trim().length >= lo && s.trim().length <= hi;
const sentences = (s: string) => s.split(/(?<=[.!?])\s+/).filter(Boolean);
const wordCount = (s: string) => s.trim().split(/\s+/).length;
const today = new Date().toISOString().slice(0, 10);

test("every Tier 1 topic has a guide, and no guide exists for an unknown topic", () => {
  for (const t of tier1) assert.ok(guides[t.id], `${t.id} has no learning guide`);
  const ids = new Set(ULTRA_TOPICS.map((t) => t.id));
  for (const id of Object.keys(guides)) assert.ok(ids.has(id), `guide for unknown topic ${id}`);
});

test("steps 1-3: simple English, a real-world analogy, and the 20% that matters", () => {
  for (const t of tier1) {
    const g = guides[t.id];
    assert.ok(within(g.whatIsIt, 80, 700), `${t.id}.whatIsIt length`);
    assert.ok(within(g.whyQaCares, 80, 700), `${t.id}.whyQaCares length`);
    assert.ok(within(g.analogy, 40, 500), `${t.id}.analogy length`);
    for (const field of ["whatIsIt", "whyQaCares", "analogy"] as const) {
      const ss = sentences(g[field]);
      const avg = ss.reduce((a, s) => a + wordCount(s), 0) / ss.length;
      assert.ok(avg <= 22, `${t.id}.${field}: average sentence is ${avg.toFixed(1)} words (want <= 22, simple English)`);
      assert.ok(Math.max(...ss.map(wordCount)) <= 35, `${t.id}.${field}: a sentence is longer than 35 words`);
    }
    assert.ok(g.twentyPercent.length >= 4 && g.twentyPercent.length <= 8, `${t.id}.twentyPercent has ${g.twentyPercent.length} items`);
    for (const item of g.twentyPercent) assert.ok(within(item, 10, 160), `${t.id}.twentyPercent item length: ${item}`);
  }
});

test("step 4: an explanation, a diagram, and code that is more than a stub", () => {
  for (const t of tier1) {
    const { technical } = guides[t.id];
    assert.ok(within(technical.explanation, 100, 1200), `${t.id}.technical.explanation length`);
    const lines = technical.diagram.split("\n").filter((l) => l.trim());
    assert.ok(lines.length >= 3, `${t.id}.technical.diagram needs >= 3 lines`);
    assert.match(technical.diagram, /->|→|-->|[│┌└├─]/, `${t.id}.technical.diagram has no flow arrows or boxes`);
    assert.ok(["ts", "js", "python", "bash", "json", "yaml"].includes(technical.code.language), `${t.id}: code language ${technical.code.language}`);
    const codeLines = technical.code.code.split("\n").filter((l) => l.trim());
    assert.ok(codeLines.length >= 6, `${t.id}: code sample has only ${codeLines.length} lines`);
    assert.doesNotMatch(technical.code.code, /\bTODO\b|<your[- ]|your-api-key-here/i, `${t.id}: code sample has a placeholder`);
  }
});

test("steps 5-6: a direct application and three drills of rising difficulty", () => {
  for (const t of tier1) {
    const g = guides[t.id];
    assert.ok(within(g.directApplication, 80, 600), `${t.id}.directApplication length`);
    const tasks = [g.drills.basic, g.drills.intermediate, g.drills.advanced];
    for (const d of tasks) {
      assert.ok(within(d.task, 40, 500), `${t.id}: a drill task has the wrong length`);
      assert.ok(within(d.successCheck, 30, 400), `${t.id}: a drill needs a success check`);
    }
    assert.equal(new Set(tasks.map((d) => d.task.trim().toLowerCase())).size, 3, `${t.id}: drills repeat`);
  }
});

test("steps 7-9: five recall questions, an unfamiliar mastery problem, and a real-world link", () => {
  for (const t of tier1) {
    const g = guides[t.id];
    assert.equal(g.recall.length, 5, `${t.id} needs exactly 5 recall questions`);
    for (const r of g.recall) {
      assert.match(r.q.trim(), /\?$/, `${t.id}: recall question must end with "?": ${r.q}`);
      assert.ok(r.a.trim().length >= 30, `${t.id}: recall answer too short`);
      assert.ok(!r.q.toLowerCase().includes(r.a.trim().toLowerCase()), `${t.id}: the question contains its own answer`);
    }
    assert.equal(new Set(g.recall.map((r) => r.q.trim().toLowerCase())).size, 5, `${t.id}: duplicate recall question`);
    assert.ok(within(g.masteryTest.problem, 120, 900), `${t.id}.masteryTest.problem length`);
    assert.ok(g.masteryTest.passCriteria.length >= 3, `${t.id}: needs >= 3 pass criteria`);
    for (const c of g.masteryTest.passCriteria) assert.ok(c.trim().length >= 20, `${t.id}: a pass criterion is too short`);
    assert.ok(within(g.realWorld, 100, 700), `${t.id}.realWorld length`);
  }
});

test("claims are tied to official sources and a verification date", () => {
  const lowQualityHosts = /(^|\.)(medium\.com|dev\.to|substack\.com|youtube\.com|youtu\.be|reddit\.com|quora\.com)$/;
  for (const t of tier1) {
    const g = guides[t.id];
    assert.ok(g.sources.length >= 2, `${t.id} needs >= 2 sources`);
    for (const s of g.sources) {
      const url = new URL(s.url);
      assert.equal(url.protocol, "https:", `${t.id}: source must be https: ${s.url}`);
      assert.ok(!lowQualityHosts.test(url.hostname), `${t.id}: not an official source: ${s.url}`);
      assert.ok(s.title.trim().length >= 5 && s.claim.trim().length >= 20, `${t.id}: a source needs a title and the claim it supports`);
    }
    assert.match(g.verifiedOn, /^\d{4}-\d{2}-\d{2}$/, `${t.id}.verifiedOn`);
    assert.ok(g.verifiedOn >= "2026-12-01" && g.verifiedOn <= today, `${t.id}.verifiedOn ${g.verifiedOn} is outside 2026-12-01..${today}`);
  }
});

test("guides are written per topic, not copy-pasted", () => {
  for (const field of ["whatIsIt", "whyQaCares", "analogy", "directApplication", "realWorld"] as const) {
    const texts = tier1.map((t) => guides[t.id][field].trim().toLowerCase());
    assert.equal(new Set(texts).size, texts.length, `${field} is repeated across topics`);
  }
});
