// Regenerates the "Score of every topic" table in docs/ultralearning-roadmap.md
// straight from the live data, so the doc cannot drift from src/data/ultralearning.ts
// and src/lib/priority.ts.
//
//   node scripts/generate-priority-table.mjs
//
// Run it again after any change to a topic's priority ratings, tier, or
// effort hours, then commit the updated doc.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { ULTRA_TOPICS } from "../src/data/ultralearning.ts";
import { topicPriority } from "../src/lib/priority.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const docPath = join(root, "docs/ultralearning-roadmap.md");

const rows = ULTRA_TOPICS.map((t) => {
  const r = topicPriority(t, ULTRA_TOPICS);
  const byFactor = Object.fromEntries(r.breakdown.map((b) => [b.factor, b.rating]));
  return {
    tier: t.tier,
    id: t.id,
    score: Math.round(r.score),
    relevance: byFactor.relevance,
    frequency: byFactor.frequency,
    impact: byFactor.impact,
    dependency: r.dependency,
    difficulty: t.priority.difficulty,
    hours: t.effortHours,
    perHour: Math.round((r.score / t.effortHours) * 10) / 10,
  };
}).sort((a, b) => a.tier - b.tier || b.score - a.score);

const header =
  "| Tier | Topic id | Score | Relevance | Frequency | Impact | Dependency | Difficulty | Hours | Points per hour |\n" +
  "|---|---|---|---|---|---|---|---|---|---|\n";
const body = rows
  .map(
    (r) =>
      `| ${r.tier} | \`${r.id}\` | ${r.score} | ${r.relevance} | ${r.frequency} | ${r.impact} | ${r.dependency} | ${r.difficulty} | ${r.hours} | ${r.perHour.toFixed(1)} |`,
  )
  .join("\n");
const table = header + body + "\n";

const doc = readFileSync(docPath, "utf8");
const startMarker = "### Score of every topic\n";
const endMarker = "\n## 6.";
const startIdx = doc.indexOf(startMarker);
const endIdx = doc.indexOf(endMarker, startIdx);
if (startIdx === -1 || endIdx === -1) {
  throw new Error('Could not find the "### Score of every topic" section markers in the doc');
}
const introEnd = doc.indexOf("\n\n", startIdx + startMarker.length) + 2;
const before = doc.slice(0, introEnd);
const after = doc.slice(endIdx);
const next = before + table + after;

if (next === doc) {
  console.log("docs/ultralearning-roadmap.md: the score table already matches the live data.");
} else {
  writeFileSync(docPath, next);
  console.log("docs/ultralearning-roadmap.md: the score table was regenerated from the live data.");
}
