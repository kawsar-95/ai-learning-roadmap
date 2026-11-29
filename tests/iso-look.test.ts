import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import type { TopicFile } from "../src/lib/content-schema.ts";
import { attachWalkthroughs } from "../src/lib/walkthrough-files.ts";
import { ISO_SCALES, blockAnchor, blockK, isoLayout, isoPillY, isoScale } from "../src/lib/walkthrough.ts";

const dir = new URL("../src/content/", import.meta.url);
const ownDir = new URL("walkthroughs/", dir);
const readJson = (url: URL) => JSON.parse(readFileSync(url, "utf8"));
const ownFiles = (slug: string): Record<string, unknown> => {
  const folder = new URL(`${slug}/`, ownDir);
  if (!existsSync(folder)) return {};
  return Object.fromEntries(
    readdirSync(folder)
      .filter((n) => n.endsWith(".json"))
      .map((n) => [n.slice(0, -".json".length), readJson(new URL(n, folder))]),
  );
};
const parts = readdirSync(dir)
  .filter((n) => n.endsWith(".json") && n !== "interview.json")
  .map((n) => {
    const part = readJson(new URL(n, dir)) as TopicFile;
    return attachWalkthroughs(part, ownFiles(part.slug));
  });
const walks = parts.flatMap((p) => p.sections.flatMap((s) => (s.walkthrough ? [{ key: `${p.slug}#${s.id}`, walk: s.walkthrough }] : [])));

test("the isometric look: the pilot fits at full size or bigger", () => {
  const pilot = walks.find((w) => w.key === "system-design#s1");
  assert.ok(pilot);
  assert.ok((isoScale(pilot.walk) ?? 0) >= 1);
});

test("the isometric look: the name sits under the object and the second line over it, closer at a smaller scale", () => {
  for (const s of ISO_SCALES) {
    const { name, sub } = isoPillY(s);
    assert.ok(name > 0 && sub < 0);
  }
  assert.ok(isoPillY(0.65).name < isoPillY(1).name);
});

test("the isometric look: every scale it picks is one of the allowed scales", () => {
  for (const { key, walk } of walks) {
    const s = isoScale(walk);
    assert.ok(s === null || (ISO_SCALES as readonly number[]).includes(s), key);
  }
});

test("the block look: every walk-through fits as big blocks, and a line ends on the outline of a block", () => {
  for (const { key, walk } of walks) {
    const layout = isoLayout(walk, true);
    assert.ok(layout?.block, `${key} fits as blocks`);
  }
  const a = blockAnchor(0, 0, 1);
  const k = blockK(1);
  const [x] = a.exit(500, 0);
  assert.ok(Math.abs(x - 22 * k) <= 0.6);
  const [, y] = a.exit(0, 500);
  assert.ok(Math.abs(y - 24 * k) <= 0.6);
});
