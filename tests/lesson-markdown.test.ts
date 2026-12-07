import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { headingSlugger, renderLesson, renderLessonWithOutline, resolveLessonHref } from "../src/lib/lesson-markdown.ts";
import type { LessonSource } from "../src/lib/lesson-markdown.ts";

const src: LessonSource = { folder: "01-math", dir: "02-vectors", commit: "abc123", lang: "en" };
const content = (path: string) => new URL(`../src/content/lessons/${path}`, import.meta.url);

test("renderLesson drops the first title line and keeps the rest", () => {
  const html = renderLesson("# Vectors\n\n## Why\n\nSome text.\n", src);
  assert.doesNotMatch(html, /<h1/);
  assert.match(html, /<h2 id="why">Why<\/h2>/);
});

test("headingSlugger makes GitHub-style ids and numbers repeats", () => {
  const slug = headingSlugger();
  assert.equal(slug("Build It"), "build-it");
  assert.equal(slug("What's new? (2026)"), "whats-new-2026");
  assert.equal(slug("Phase 1 — Setup"), "phase-1--setup");
  assert.equal(slug("Lab"), "lab");
  assert.equal(slug("Lab"), "lab-1");
  assert.equal(slug("Lab"), "lab-2");
  assert.equal(slug("!!!"), "section");
});

test("renderLessonWithOutline lists the h2 headings with the ids it gives them", () => {
  const md = "# T\n\n## The `ToolRegistry` class\n\n### Detail\n\n## Use It\n\n## Use It\n";
  const { html, outline } = renderLessonWithOutline(md, src);
  assert.deepEqual(outline, [
    { id: "the-toolregistry-class", title: "The ToolRegistry class", level: 2 },
    { id: "use-it", title: "Use It", level: 2 },
    { id: "use-it-1", title: "Use It", level: 2 },
  ]);
  assert.match(html, /<h2 id="the-toolregistry-class">The <code>ToolRegistry<\/code> class<\/h2>/);
  assert.match(html, /<h3 id="detail">Detail<\/h3>/);
  assert.equal(renderLesson(md, src), html);
});

test("renderLesson escapes raw HTML and blocks script links", () => {
  const html = renderLesson('<script>alert(1)</script>\n\n[x](javascript:alert(1)) <img src=x onerror=alert(1)>\n', src);
  assert.doesNotMatch(html, /<script|<img src=x|javascript:/);
  assert.match(html, /&lt;script&gt;/);
});

test("renderLesson renders math with KaTeX, figures as a curriculum link, and code escaped", () => {
  const html = renderLesson("```math\nx^2\n```\n\n```figure\ns1-demo\n```\n\n```python\nif a < b: pass\n```\n", src);
  assert.match(html, /class="lesson-math" tabindex="0"><span class="katex-display">/);
  assert.match(html, /href="https:\/\/aiengineeringfromscratch\.com\/lesson\?path=phases\/01-math\/02-vectors"/);
  assert.match(html, /code-block-lang">python<\/span><pre class="shiki" tabindex="0"><code>if a &lt; b: pass/);
});

test("renderLesson makes every box that can scroll sideways reachable with the keyboard", () => {
  const md = "| a | b |\n|---|---|\n| 1 | 2 |\n\n```math\nx^2\n```\n\n```python\nprint(1)\n```\n\nA raw <table><tr><td>x</td></tr></table> in the text.\n";
  const html = renderLesson(md, src);
  // The table, the display math and the code block all scroll in a narrow box.
  assert.match(html, /<table tabindex="0">/);
  assert.match(html, /<div class="lesson-math" tabindex="0">/);
  assert.match(html, /<pre class="shiki" tabindex="0">/);
  // Raw HTML from the markdown stays escaped, so it cannot add its own tag.
  assert.doesNotMatch(html, /<table><tr>/);
  assert.equal(html.match(/<table\b/g)?.length, 1);
});

test("renderLesson renders $inline$ math but leaves prices and code spans alone", () => {
  const html = renderLesson("An $m \\times n$ matrix costs $5 and $10, see `$x$`.\n", src);
  assert.equal(html.match(/class="katex"/g)?.length, 1);
  assert.match(html, /costs \$5 and \$10/);
  assert.match(html, /<code>\$x\$<\/code>/);
});

test("resolveLessonHref: other lessons stay on this site, images and files pin to the copied commit", () => {
  assert.equal(resolveLessonHref("../../../05-nlp/03-bpe/docs/en.md#step", { ...src, lang: "bn", base: "/site" }), "/site/bn/roadmap/05-nlp/03-bpe/#step");
  assert.equal(
    resolveLessonHref("../assets/plot.png", src),
    "https://raw.githubusercontent.com/rohitg00/ai-engineering-from-scratch/abc123/phases/01-math/02-vectors/assets/plot.png",
  );
  assert.equal(
    resolveLessonHref("../code/main.py", src),
    "https://github.com/rohitg00/ai-engineering-from-scratch/blob/abc123/phases/01-math/02-vectors/code/main.py",
  );
  assert.equal(resolveLessonHref("https://example.com/a", src), "https://example.com/a");
  assert.equal(resolveLessonHref("#top", src), "#top");
});

test("every roadmap lesson has its copied text, renders, and links only to lessons that exist", () => {
  const { phases } = JSON.parse(readFileSync(new URL("../src/data/roadmap-lessons.json", import.meta.url), "utf8"));
  const { commit } = JSON.parse(readFileSync(content("source.json"), "utf8"));
  assert.ok(existsSync(content("LICENSE")), "the curriculum LICENSE travels with the copy");
  const pages = new Set<string>();
  for (const p of phases) for (const l of p.lessons) pages.add(`/roadmap/${p.folder}/${l.dir}/`);

  let count = 0;
  for (const p of phases) {
    for (const l of p.lessons) {
      const { html, outline } = renderLessonWithOutline(readFileSync(content(`${p.folder}/${l.dir}.md`), "utf8"), { folder: p.folder, dir: l.dir, commit, lang: "en" });
      assert.ok(html.length > 200, `${p.folder}/${l.dir} renders`);
      for (const [, href] of html.matchAll(/href="(\/roadmap\/[^"#]+)/g)) {
        assert.ok(pages.has(href), `${p.folder}/${l.dir} links to a missing lesson ${href}`);
      }
      // The "On this page" list: at least 3 parts, and every id is unique and on a heading.
      const ids = [...html.matchAll(/<h[2-6] id="([^"]+)">/g)].map((m) => m[1]);
      assert.equal(new Set(ids).size, ids.length, `${p.folder}/${l.dir} repeats a heading id`);
      assert.ok(outline.length >= 3, `${p.folder}/${l.dir} has ${outline.length} h2 parts`);
      for (const item of outline) assert.ok(ids.includes(item.id), `${p.folder}/${l.dir} outline id ${item.id}`);
      count++;
    }
  }
  assert.equal(count, 542);
});

test("renderLesson turns the Type / Language / Time lines into a definition list", () => {
  const md = "# T\n\n> Hook.\n\n**Type:** Build\n**Languages:** Python, `Rust`\n**Time:** ~90 minutes\n\n## A\n";
  const html = renderLesson(md, src);
  assert.match(html, /<dl class="lesson-meta">/);
  assert.match(html, /<div><dt>Type<\/dt><dd>Build<\/dd><\/div>/);
  assert.match(html, /<dt>Languages<\/dt><dd>Python, <code>Rust<\/code><\/dd>/);
  assert.match(html, /<dt>Time<\/dt><dd>~90 minutes<\/dd>/);
  assert.doesNotMatch(html, /<strong>Type/);
});

test("renderLesson leaves an ordinary bold-led paragraph alone", () => {
  const html = renderLesson("# T\n\n**Note:** one line only.\n\nText **bold:** inside.\n", src);
  assert.doesNotMatch(html, /lesson-meta/);
  assert.match(html, /<p><strong>Note:<\/strong> one line only\.<\/p>/);
});

test("every lesson's metadata block renders as a definition list with Type and Time", () => {
  const root = content("");
  let count = 0;
  for (const folder of readdirSync(root)) {
    if (!statSync(new URL(folder, root)).isDirectory()) continue;
    const dir = new URL(`${folder}/`, root);
    for (const file of readdirSync(dir)) {
      if (!file.endsWith(".md")) continue;
      const html = renderLesson(readFileSync(new URL(file, dir), "utf8"), { folder, dir: file.replace(/\.md$/, ""), commit: "abc", lang: "en" });
      const meta = html.match(/<dl class="lesson-meta">[\s\S]*?<\/dl>/)?.[0] ?? "";
      assert.match(meta, /<dt>Type<\/dt>/, `${folder}/${file} has no Type`);
      assert.match(meta, /<dt>Time<\/dt>/, `${folder}/${file} has no Time`);
      count++;
    }
  }
  assert.equal(count, 542);
});
