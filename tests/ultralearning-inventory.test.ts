import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildInventory } from "../scripts/ultralearning-inventory.mjs";
import { ULTRA_TOPICS } from "../src/data/ultralearning.ts";
import { PHASE_PATHS } from "../src/data/ultralearning-core.ts";
import { resolvePhasePath } from "../src/lib/core-path.ts";

// The lesson-level inventory lists every lesson of the 20 phases and every section of the 18 Parts once,
// with the tier of its topic and its role on the 80/20 path. These tests check the generator, not the
// checked-in file: run `node scripts/ultralearning-inventory.mjs --check` to see if the file is current.

const doc = buildInventory();
const phases = JSON.parse(readFileSync(new URL("../src/data/roadmap-lessons.json", import.meta.url), "utf8")).phases as {
  folder: string;
  lessons: { n: number; title: string }[];
}[];

/** The table rows of one topic: the lines between its `###` heading and the next heading. */
function rowsOf(id: string): string[] {
  const start = doc.indexOf(`### ${id}: `);
  assert.ok(start >= 0, `no heading for ${id}`);
  const rest = doc.slice(start + 4);
  const end = rest.search(/\n##/);
  const block = end === -1 ? rest : rest.slice(0, end);
  return block.split("\n").filter((l) => /^\| \d+ \|/.test(l));
}

test("every topic of the dashboard has a heading, once", () => {
  for (const t of ULTRA_TOPICS) {
    assert.equal(doc.split(`### ${t.id}: `).length - 1, 1, `${t.id} is not listed exactly once`);
  }
});

test("every lesson of every phase is listed once, in order", () => {
  let total = 0;
  for (const phase of phases) {
    const rows = rowsOf(phase.folder);
    assert.equal(rows.length, phase.lessons.length, `${phase.folder}: ${rows.length} rows for ${phase.lessons.length} lessons`);
    assert.deepEqual(
      rows.map((r) => Number(r.split("|")[1])),
      phase.lessons.map((l) => l.n),
      `${phase.folder}: lesson numbers`,
    );
    total += rows.length;
  }
  assert.equal(total, phases.reduce((n, p) => n + p.lessons.length, 0));
  assert.match(doc, new RegExp(`${phases.length} lesson phases with ${total} lessons`));
});

test("every section of every Part is listed", () => {
  const parts = ULTRA_TOPICS.filter((t) => t.kind === "part");
  let total = 0;
  for (const part of parts) {
    const content = JSON.parse(readFileSync(new URL(`../src/content/${part.id}.json`, import.meta.url), "utf8")) as { sections: unknown[] };
    const rows = rowsOf(part.id);
    assert.equal(rows.length, content.sections.length, `${part.id}: sections`);
    total += rows.length;
  }
  assert.match(doc, new RegExp(`${parts.length} Parts with ${total} sections`));
});

test("the path column matches the picks: core, put off and extra depth for Tier 1 and 2, starter for Tier 3 and 4", () => {
  for (const t of ULTRA_TOPICS.filter((x) => x.kind === "phase")) {
    const rows = rowsOf(t.id);
    const role = (r: string) => r.split("|")[4].trim();
    const picks = PHASE_PATHS[t.id].core.length;
    if (t.tier <= 2) {
      assert.equal(rows.filter((r) => role(r) === "core").length, picks, `${t.id}: core rows`);
      assert.equal(rows.filter((r) => role(r) === "starter").length, 0, `${t.id}: a starter in an essential phase`);
      assert.ok(rows.some((r) => role(r) === "put off"), `${t.id}: no put-off lesson`);
      const path = resolvePhasePath({ folder: t.id, lessons: phases.find((p) => p.folder === t.id)!.lessons as never }, t.tier)!;
      assert.equal(rows.filter((r) => role(r) === "extra depth").length, path.restLessonCount, `${t.id}: extra-depth rows`);
      assert.equal(rows.filter((r) => role(r) === "").length, 0, `${t.id}: a lesson has no role`);
    } else {
      assert.equal(rows.filter((r) => role(r) === "starter").length, picks, `${t.id}: starter rows`);
      assert.equal(rows.filter((r) => role(r) === "core").length, 0, `${t.id}: a core lesson in a Tier ${t.tier} phase`);
    }
  }
});

test("the totals table has one row for each tier, and its path count is the sum of the picks", () => {
  for (const tier of [1, 2, 3, 4]) {
    const row = new RegExp(`\\| ${tier}: [A-Za-z]+ \\| \\d+ \\| \\d+ \\| \\d+ \\| [\\d.]+ h \\| (\\d+) \\| [\\d.]+ h \\|`).exec(doc);
    assert.ok(row, `no totals row for Tier ${tier}`);
    const expected = ULTRA_TOPICS.filter((t) => t.kind === "phase" && t.tier === tier).reduce((n, t) => n + PHASE_PATHS[t.id].core.length, 0);
    assert.equal(Number(row[1]), expected, `Tier ${tier}: lessons on the path`);
  }
});
