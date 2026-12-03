// Builds docs/learning-system/overlap-report.md from the measured pairs and the live core-path data of both apps.
//
//   python3 ultralearning-overlap.py --roadmap <roadmap> --guide <guide> --min 0.30 --same-topic --dump-titles titles.json > pairs.txt
//   node overlap-report.mjs <roadmap> <guide> pairs.txt titles.json > overlap-report.md
//
// Node 24 (type stripping). Every role label (core, put off, tier) comes from the data of the apps, so the
// report cannot disagree with the Ultralearning pages.

import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [roadmapRoot, guideRoot, pairsFile, titlesFile] = process.argv.slice(2).map((p) => resolve(p));
const load = (root, rel) => import(pathToFileURL(join(root, rel)).href);

const { ULTRA_TOPICS } = await load(roadmapRoot, "src/data/ultralearning.ts");
const { PHASE_PATHS } = await load(roadmapRoot, "src/data/ultralearning-core.ts");
const { lessonRole } = await load(roadmapRoot, "src/lib/core-path.ts");
const lessonsJson = JSON.parse(readFileSync(join(roadmapRoot, "src/data/roadmap-lessons.json"), "utf8")).phases;

const { TOPICS } = await load(guideRoot, "lib/ultralearning/topics.ts");
const { CORE_PAGES } = await load(guideRoot, "lib/ultralearning/core.ts");
const { CONTENT_PAGES } = await load(guideRoot, "lib/reading-state.ts");
process.chdir(guideRoot);
const { getReadingMinutes } = await load(guideRoot, "lib/reading-time.ts");
const { existsSync } = await import("node:fs");

const roadmapTier = Object.fromEntries(ULTRA_TOPICS.map((t) => [t.id, t.tier]));
const guideTier = Object.fromEntries(TOPICS.map((t) => [t.id, t.tier]));

/** { tier, onPath, label, where } of one document key. */
function describe(key) {
  if (key.startsWith("roadmap:")) {
    const [folder, n] = key.slice("roadmap:".length).split("#");
    const tier = roadmapTier[folder];
    const role = lessonRole(folder, Number(n));
    const onPath = tier <= 2 && role === "core";
    const label = `Tier ${tier} · ${role === "core" ? (tier <= 2 ? "core" : "starter") : tier <= 2 ? "put off" : "put off as a whole"}`;
    return { tier, onPath, label, module: `roadmap:${folder}`, short: `roadmap ${folder} #${n}` };
  }
  const [module, slug] = key.slice("guide:".length).split("/");
  const tier = guideTier[module];
  const spec = CORE_PAGES[module];
  const onPath = tier <= 2 && Boolean(spec && (spec.all || spec.core.some((c) => c.slug === slug)));
  const label = `Tier ${tier} · ${tier <= 2 ? (onPath ? "core" : "put off") : "put off as a whole"}`;
  return { tier, onPath, label, module: `guide:${module}`, short: `guide ${module}/${slug}` };
}

const titles = JSON.parse(readFileSync(titlesFile, "utf8"));
const pairLine = /^(\d\.\d\d) \| ((?:roadmap|guide):\S+) (.*?) \| ((?:roadmap|guide):\S+) (.*)$/;
const pairs = readFileSync(pairsFile, "utf8")
  .split("\n")
  .map((l) => pairLine.exec(l))
  .filter(Boolean)
  .map((m) => ({ score: Number(m[1]), a: m[2], ta: m[3], b: m[4], tb: m[5] }));

const MIN = 0.4;
const SERIES_MIN = 0.5; // pairs inside one module or phase are series pages; list them only from here
const rows = pairs
  .filter((p) => p.score >= MIN)
  .map((p) => {
    const da = describe(p.a), db = describe(p.b);
    return { ...p, da, db, same: da.module === db.module };
  })
  .filter((p) => !p.same || p.score >= SERIES_MIN);

function advice(p) {
  const [x, y] = [p.da, p.db];
  const nameA = `\`${p.a.replace(/^(roadmap|guide):/, "")}\``, nameB = `\`${p.b.replace(/^(roadmap|guide):/, "")}\``;
  if (p.same) {
    return x.onPath && y.onPath
      ? "Same module. Both are core. Read them in order and skim the repeated parts of the second."
      : x.onPath || y.onPath
        ? "Same module. One is core. Read the core page and skip the other."
        : "Same module. Both are put off. Read the first when you need the topic.";
  }
  if (x.onPath && y.onPath) {
    if (x.tier === y.tier) return "Both are core and have the same tier. Skim the repeated parts of the page that you read second.";
    const [first, tier] = x.tier < y.tier ? [nameA, x.tier] : [nameB, y.tier];
    return `Both are core. Read ${first} (Tier ${tier}) first. Skim the repeated parts of the other.`;
  }
  if (x.onPath || y.onPath) {
    const [keep, other, od] = x.onPath ? [nameA, nameB, y] : [nameB, nameA, x];
    return `Read ${keep} (core). ${other} is ${od.tier <= 2 ? "put off" : `Tier ${od.tier}`} and repeats it.`;
  }
  return "Neither is core. Read one of the two when you need the topic.";
}

const cell = (key, title, d) => `${key.startsWith("roadmap:") ? "roadmap" : "guide"} ${key.replace(/^(roadmap|guide):/, "").replace("#", " #")}: ${title} [${d.label}]`;
const table = (list) =>
  "| Overlap | First | Second | What to do |\n|---|---|---|---|\n" +
  list.map((p) => `| ${p.score.toFixed(2)} | ${cell(p.a, p.ta, p.da)} | ${cell(p.b, p.tb, p.db)} | ${advice(p)} |`).join("\n");

const onPathPairs = rows.filter((p) => p.da.onPath || p.db.onPath);
const optionalPairs = rows.filter((p) => !p.da.onPath && !p.db.onPath);
const optionalCross = optionalPairs.filter((p) => !p.same);

// ---- same title, different content
const norm = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const byTitle = new Map();
for (const [key, [, title]] of Object.entries(titles)) {
  const k = norm(title);
  if (!byTitle.has(k)) byTitle.set(k, []);
  byTitle.get(k).push(key);
}
const scoreOf = new Map(pairs.map((p) => [`${p.a}|${p.b}`, p.score]));
const sameTitle = [];
for (const [, keys] of byTitle) {
  for (let i = 0; i < keys.length; i++) {
    for (let j = i + 1; j < keys.length; j++) {
      const a = keys[i], b = keys[j];
      const s = scoreOf.get(`${a}|${b}`) ?? scoreOf.get(`${b}|${a}`);
      if (describe(a).module === describe(b).module) continue;
      sameTitle.push({ a, b, score: s ?? null });
    }
  }
}
sameTitle.sort((x, y) => (y.score ?? 0) - (x.score ?? 0));
const sameTitleTable =
  "| Overlap | First | Second |\n|---|---|---|\n" +
  sameTitle
    .map((p) => `| ${p.score === null ? "below 0.30" : p.score.toFixed(2)} | ${cell(p.a, titles[p.a][1], describe(p.a))} | ${cell(p.b, titles[p.b][1], describe(p.b))} |`)
    .join("\n");

// ---- content that does not fit the goals (live numbers)
const minutesOf = new Map();
for (const ph of lessonsJson) for (const l of ph.lessons) minutesOf.set(`${ph.folder}#${l.n}`, l.minutes);
const hours = (m) => (m / 60).toFixed(1);
const groups = [];
for (const [folder, path] of Object.entries(PHASE_PATHS)) {
  if (roadmapTier[folder] > 2) continue;
  for (const g of path.skip) {
    let m = 0, c = 0;
    for (let n = g.from; n <= g.to; n++) if (minutesOf.has(`${folder}#${n}`)) { m += minutesOf.get(`${folder}#${n}`); c++; }
    groups.push({ folder, from: g.from, to: g.to, count: c, minutes: m, reason: g.reason });
  }
}
groups.sort((a, b) => b.minutes - a.minutes);
const groupTable =
  "| Where | Lessons | Time | Why it is put off |\n|---|---|---|---|\n" +
  groups
    .slice(0, 12)
    .map((g) => `| roadmap ${g.folder} | ${g.from === g.to ? g.from : `${g.from} to ${g.to}`} (${g.count} ${g.count === 1 ? "lesson" : "lessons"}) | ${hours(g.minutes)} h | ${g.reason} |`)
    .join("\n");

const phaseMinutes = (folder) => lessonsJson.find((p) => p.folder === folder).lessons.reduce((s, l) => s + l.minutes, 0);
const tier34Phases = ULTRA_TOPICS.filter((t) => t.tier >= 3 && lessonsJson.some((p) => p.folder === t.id));
const tier34Lines = tier34Phases
  .map((t) => ({ id: t.id, tier: t.tier, lessons: lessonsJson.find((p) => p.folder === t.id).lessons.length, minutes: phaseMinutes(t.id) }))
  .sort((a, b) => b.minutes - a.minutes);
const phaseTable =
  "| Phase | Tier | Lessons | Time |\n|---|---|---|---|\n" +
  tier34Lines.map((p) => `| roadmap ${p.id} | ${p.tier} | ${p.lessons} | ${hours(p.minutes)} h |`).join("\n");

const guideTier34 = TOPICS.filter((t) => t.tier >= 3).map((t) => {
  const pages = CONTENT_PAGES.filter((p) => p.dir === t.id);
  let m = 0, counted = 0;
  for (const p of pages) if (existsSync(join(guideRoot, "content", p.dir, `${p.slug}.mdx`))) { m += getReadingMinutes(p.dir, p.slug); counted++; }
  return { id: t.id, tier: t.tier, pages: pages.length, minutes: m, counted };
}).sort((a, b) => b.minutes - a.minutes);
const guideTable =
  "| Module | Tier | Pages | Reading time |\n|---|---|---|---|\n" +
  guideTier34.map((p) => `| guide ${p.id} | ${p.tier} | ${p.pages} | ${p.counted === p.pages ? `${hours(p.minutes)} h` : `${hours(p.minutes)} h (${p.pages - p.counted} pages have no MDX file)`} |`).join("\n");

const roadmapDocs = Object.keys(titles).filter((k) => k.startsWith("roadmap:")).length;
const guideDocs = Object.keys(titles).length - roadmapDocs;
const ge = (x) => pairs.filter((p) => p.score >= x).length;

const out = `# Overlapping content report

Snapshot of 2026-12-02. It covers both apps: ${roadmapDocs} lessons of the AI Engineering Roadmap and ${guideDocs} pages of the AI Testing Guide that have a text file. The guide's Linux pages are defined in code, so they are not measured.

## How the overlap is measured

- The score is the TF-IDF cosine similarity of the prose of two lessons or pages. Code blocks, front matter and markup are removed first.
- 1.00 means the same words in the same proportions. Pages of one series score high because they share a vocabulary. A high score is a flag for a person to read both pages. It is not proof of a copy.
- ${pairs.length} pairs score 0.30 or more. ${ge(0.4)} score 0.40 or more. ${ge(0.5)} score 0.50 or more.
- The tables list pairs of 0.40 or more. A pair inside one module or phase is listed from 0.50, because a series repeats its own words.
- Every label in square brackets comes from the live data of the apps (\`lib/ultralearning/core.ts\` in the guide, \`src/data/ultralearning-core.ts\` in the roadmap). "Core" means the page is on the essential path. "Put off" means the module is essential but the page is not. "Put off as a whole" means the topic is Tier 3 or Tier 4.
- Nothing is deleted. The report says what to read, not what to remove.
- To repeat the measurement, run the two scripts in \`docs/learning-system/tools/\` of the roadmap repo. The first line of each script shows the command.

## 1. Overlaps that change your study path

At least one of the two pages is core. ${onPathPairs.length} pairs.

${table(onPathPairs)}

## 2. Overlaps between content that is put off

Neither page is core. ${optionalCross.length} pairs across modules or phases, and ${optionalPairs.length - optionalCross.length} inside one module or phase. The table lists the ${Math.min(optionalCross.length, 40)} pairs with the highest score across modules.

${table(optionalCross.slice(0, 40))}

## 3. Same title, different content

These pairs share a title but sit in different modules. A pair at 0.40 or more repeats its text, and it also appears in section 1 or 2. A pair below 0.40 shares only the title and teaches different things. Read the page that matches your task.

${sameTitleTable}

## 4. Content that does not fit your goals

These lessons and pages are not duplicates. They sit far from the goals of an AI-ready QA/SDET. The core path puts them off.

### Roadmap: the largest groups put off inside the essential phases

${groupTable}

### Roadmap: Tier 3 and Tier 4 phases (put off as a whole, each has a short starter list)

${phaseTable}

### Guide: Tier 3 and Tier 4 modules (put off as a whole)

${guideTable}
`;
process.stdout.write(out);
