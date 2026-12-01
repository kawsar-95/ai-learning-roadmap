// Regenerates the two tables of "## 7. The essential path at lesson level" in docs/ultralearning-roadmap.md
// straight from the live data, so the doc cannot drift from src/data/ultralearning-core.ts and the
// lessons in src/data/roadmap-lessons.json.
//
//   node scripts/generate-core-path-table.mjs
//
// Run it again after any change to the picks, to a tier, or to the lesson files, then commit the doc.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { buildRoadmap } from "../src/lib/roadmap-schema.ts";
import { resolvePhasePath } from "../src/lib/core-path.ts";
import { ULTRA_TOPICS } from "../src/data/ultralearning.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const docPath = join(root, "docs/ultralearning-roadmap.md");
const read = (name) => JSON.parse(readFileSync(join(root, "src/data", name), "utf8"));
const phases = buildRoadmap(read("roadmap-lessons.json"), read("roadmap-phases.json")).flatMap((stage) => stage.phases);

const hours = (minutes) => (Math.round(minutes / 6) / 10).toFixed(1);
const pct = (part, whole) => `${Math.round((100 * part) / whole)}%`;

const rows = ULTRA_TOPICS.filter((t) => t.kind === "phase")
  .map((topic) => {
    const phase = phases.find((p) => p.folder === topic.id);
    return { topic, phase, path: resolvePhasePath(phase, topic.tier) };
  })
  .sort((a, b) => a.topic.tier - b.topic.tier || a.phase.phase - b.phase.phase);

const perPhase =
  "| Tier | Phase | Lessons | Phase time | Picks | Time of the picks | Share of the time | Put off | Time put off | Extra depth | Time of the extra depth |\n" +
  "|---|---|---|---|---|---|---|---|---|---|---|\n" +
  rows
    .map(
      ({ topic, path }) =>
        `| ${topic.tier} | \`${topic.id}\` | ${path.totalLessons} | ${hours(path.totalMinutes)} h | ${path.picks.length} | ${hours(path.pickMinutes)} h | ${pct(path.pickMinutes, path.totalMinutes)} | ${path.skipLessonCount} | ${hours(path.skipMinutes)} h | ${topic.tier <= 2 ? `${path.restLessonCount} | ${hours(path.restMinutes)} h` : "— | —"} |`,
    )
    .join("\n");

const essential = rows.filter((r) => r.topic.tier <= 2);
const sum = (list, key) => list.reduce((total, r) => total + r.path[key], 0);
const totals =
  `\nTier 1 and Tier 2 phases: ${sum(essential, "totalLessons")} lessons and ${hours(sum(essential, "totalMinutes"))} h in all. ` +
  `The picks are ${essential.reduce((n, r) => n + r.path.picks.length, 0)} lessons and ${hours(sum(essential, "pickMinutes"))} h ` +
  `(${pct(sum(essential, "pickMinutes"), sum(essential, "totalMinutes"))} of the time). ` +
  `${sum(essential, "skipLessonCount")} lessons (${hours(sum(essential, "skipMinutes"))} h) are put off by name. ` +
  `${sum(essential, "restLessonCount")} lessons (${hours(sum(essential, "restMinutes"))} h) are extra depth: neither essential nor put off by name.\n`;

const skipRows = rows
  .flatMap(({ topic, path }) => path.skips.map((group) => ({ topic, group })))
  .sort((a, b) => b.group.minutes - a.group.minutes);
const skipTable =
  "| Phase | Lessons | Count | Time | Why it is put off |\n|---|---|---|---|---|\n" +
  skipRows
    .map(({ topic, group }) => {
      const range = group.from === group.to ? `${group.from}` : `${group.from}–${group.to}`;
      return `| \`${topic.id}\` | ${range} | ${group.count} | ${hours(group.minutes)} h | ${group.reason} |`;
    })
    .join("\n");

const generated =
  "#### Picks and put-off lessons of every phase\n\n" +
  "Times are the lesson estimates. Tier 1 and Tier 2 picks are the essential path. Tier 3 and Tier 4 picks are the starter list. In a Tier 1 or Tier 2 phase, every other lesson is either put off by name (with a reason) or extra depth. A Tier 3 or Tier 4 phase is put off as a whole.\n\n" +
  perPhase +
  "\n" +
  totals +
  "\n#### Lessons that are put off, largest first\n\n" +
  skipTable +
  "\n";

const START = "<!-- core-path:start -->\n";
const END = "<!-- core-path:end -->";
const doc = readFileSync(docPath, "utf8");
const startIdx = doc.indexOf(START);
const endIdx = doc.indexOf(END);
if (startIdx === -1 || endIdx === -1) throw new Error("Could not find the core-path markers in the doc");
const next = doc.slice(0, startIdx + START.length) + "\n" + generated + "\n" + doc.slice(endIdx);

if (next === doc) {
  console.log("docs/ultralearning-roadmap.md: the core-path tables already match the live data.");
} else {
  writeFileSync(docPath, next);
  console.log("docs/ultralearning-roadmap.md: the core-path tables were regenerated from the live data.");
}
