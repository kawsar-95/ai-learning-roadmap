// Layout and text helpers for the walk-through player. No React here, so
// `node --test` can load it.

import type { Lang } from "./i18n.ts";
import type { Bilingual, WalkNodeKind, WalkStep, Walkthrough } from "./content-schema.ts";

/** The height of a box in the diagram, in diagram units. */
export const NODE_H = 56;
/** Empty space kept left and right of the diagram, so a box at the edge does not touch the frame. */
export const DIAGRAM_PAD = 8;
const MIN_W = 112;
const MAX_W = 240;

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** The text with Bangla digits on the Bangla site, for readouts and badges. */
export function localDigits(text: string, lang: Lang): string {
  return lang === "bn" ? text.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]) : text;
}

/** The text of a readout value in one language, or null for a dash. */
export function valueText(value: string | Bilingual | null | undefined, lang: Lang): string | null {
  if (value === null || value === undefined) return null;
  return typeof value === "string" ? localDigits(value, lang) : value[lang];
}

/** The width of a box that holds these lines of text. */
export function boxWidth(lines: string[]): number {
  const longest = Math.max(0, ...lines.map((line) => [...line].length));
  return Math.min(MAX_W, Math.max(MIN_W, Math.round(52 + longest * 7.2)));
}

/**
 * The width of every box in one language: wide enough for its label and for
 * every second line any step gives it, so a box keeps its size between steps.
 */
export function nodeWidths(w: Walkthrough, lang: Lang): Map<string, number> {
  const lines = new Map<string, string[]>(w.nodes.map((n) => [n.id, [n.label[lang]]]));
  for (const step of w.steps) {
    for (const s of step.show) {
      if (s.sub) lines.get(s.id)?.push(s.sub[lang]);
    }
  }
  return new Map([...lines].map(([id, l]) => [id, boxWidth(l)]));
}

export type Box = { x: number; y: number; w: number; h: number };

/** The point where a line from the centre of `box` towards (tx, ty) leaves the box. */
export function boxExit(box: Box, tx: number, ty: number): [number, number] {
  const dx = tx - box.x;
  const dy = ty - box.y;
  if (dx === 0 && dy === 0) return [box.x, box.y];
  const sx = dx === 0 ? Infinity : box.w / 2 / Math.abs(dx);
  const sy = dy === 0 ? Infinity : box.h / 2 / Math.abs(dy);
  const s = Math.min(sx, sy);
  return [box.x + dx * s, box.y + dy * s];
}

/** The ends of a line from the edge of `a` to the edge of `b`, `gap` units clear of each box. */
export function linkEnds(a: Box, b: Box, gap = 6): { x1: number; y1: number; x2: number; y2: number } {
  const [ax, ay] = boxExit(a, b.x, b.y);
  const [bx, by] = boxExit(b, a.x, a.y);
  const len = Math.hypot(bx - ax, by - ay);
  const r = (n: number) => Math.round(n * 10) / 10;
  if (len <= gap * 2) return { x1: r(ax), y1: r(ay), x2: r(bx), y2: r(by) };
  const ux = (bx - ax) / len;
  const uy = (by - ay) / len;
  return { x1: r(ax + ux * gap), y1: r(ay + uy * gap), x2: r(bx - ux * gap), y2: r(by - uy * gap) };
}

/** Where a line meets something: its middle, and the point where a line from that middle towards (tx, ty) leaves it. */
export type LinkAnchor = { cx: number; cy: number; gap: number; exit: (tx: number, ty: number) => [number, number] };

/** The anchor of a flat box: its middle, and its edge. */
export function boxAnchor(box: Box): LinkAnchor {
  return { cx: box.x, cy: box.y, gap: 6, exit: (tx, ty) => boxExit(box, tx, ty) };
}

/**
 * Whether a point is on an isometric object drawn at (x, y): the floor tile with its two sides, or the
 * block that stands on it. Same numbers as IsoNode (the tile is 42 wide, the object group is lowered 6 units).
 */
function onIsoObject(x: number, y: number, scale: number, px: number, py: number): boolean {
  const gx = (px - x) / scale;
  const gy = (py - y - 6 * scale) / scale;
  const tile = Math.abs(gx) / 42 + Math.abs(gy) / 21 <= 1 || (Math.abs(gx) / 42 + Math.abs(gy - 7) / 21 <= 1 && gy > 0);
  const body = Math.abs(gx) <= 26 && gy >= -36 && gy <= 17;
  return tile || body;
}

/** The anchor of a block: its outline is a hexagon, 22 units to each side and 24 up and down, at a size. */
export function blockAnchor(x: number, y: number, scale: number): LinkAnchor {
  const k = blockK(scale);
  const inside = (px: number, py: number) => {
    const ax = Math.abs(px - x) / k;
    const ay = Math.abs(py - y) / k;
    return ax <= 22 && ay <= 24 - (12 / 22) * ax;
  };
  return {
    cx: x,
    cy: y,
    gap: 3,
    exit: (tx, ty) => {
      const len = Math.hypot(tx - x, ty - y);
      if (len === 0) return [x, y];
      const ux = (tx - x) / len;
      const uy = (ty - y) / len;
      let d = 0;
      while (d < len && d < 200 && inside(x + ux * (d + 0.5), y + uy * (d + 0.5))) d += 0.5;
      return [x + ux * d, y + uy * d];
    },
  };
}

/** The anchor of an isometric object: its middle is the middle of the object, and a line leaves it at the object's outline, not at the corner of a box around it. */
export function isoAnchor(x: number, y: number, scale: number): LinkAnchor {
  const cx = x;
  const cy = y + 6 * scale;
  return {
    cx,
    cy,
    gap: 3,
    exit: (tx, ty) => {
      const len = Math.hypot(tx - cx, ty - cy);
      if (len === 0) return [cx, cy];
      const ux = (tx - cx) / len;
      const uy = (ty - cy) / len;
      let d = 0;
      // Walk out from the middle until the line is off the object (the object is under 120 units across).
      while (d < len && d < 120 && onIsoObject(x, y, scale, cx + ux * (d + 0.5), cy + uy * (d + 0.5))) d += 0.5;
      return [cx + ux * d, cy + uy * d];
    },
  };
}

/** The ends of a line between two anchors, each end clear of its anchor by that anchor's `gap`. */
export function anchorEnds(a: LinkAnchor, b: LinkAnchor): { x1: number; y1: number; x2: number; y2: number } {
  const [ax, ay] = a.exit(b.cx, b.cy);
  const [bx, by] = b.exit(a.cx, a.cy);
  const len = Math.hypot(bx - ax, by - ay);
  const r = (n: number) => Math.round(n * 10) / 10;
  if (len <= (a.gap + b.gap) * 2) return { x1: r(ax), y1: r(ay), x2: r(bx), y2: r(by) };
  const ux = (bx - ax) / len;
  const uy = (by - ay) / len;
  return { x1: r(ax + ux * a.gap), y1: r(ay + uy * a.gap), x2: r(bx - ux * b.gap), y2: r(by - uy * b.gap) };
}

/**
 * The middle, in diagram units, of the boxes a step is about (hot or warn),
 * or null when it marks none. A narrow screen scrolls the diagram to it.
 */
export function focusX(w: Walkthrough, step: WalkStep): number | null {
  const xs = step.show
    .filter((s) => s.state === "hot" || s.state === "warn")
    .map((s) => s.x ?? w.nodes.find((n) => n.id === s.id)?.x)
    .filter((x): x is number => x !== undefined);
  if (!xs.length) return null;
  return (Math.min(...xs) + Math.max(...xs)) / 2;
}

/** What a box is, which picks its color: people, your services, fast memory, data, queues, guards, models, measures, notes. */
export type WalkRole = "people" | "compute" | "memory" | "data" | "queue" | "guard" | "model" | "measure" | "note";

/**
 * The role of each kind of box. The record is exhaustive on purpose: a kind added to
 * WALK_NODE_KINDS does not compile until it is given a color here.
 */
export const NODE_ROLE: Record<WalkNodeKind, WalkRole> = {
  user: "people",
  browser: "people",
  dns: "compute",
  server: "compute",
  service: "compute",
  balancer: "compute",
  cache: "memory",
  cdn: "memory",
  database: "data",
  storage: "data",
  file: "data",
  queue: "queue",
  lock: "guard",
  key: "guard",
  shield: "guard",
  tool: "guard",
  model: "model",
  clock: "measure",
  chart: "measure",
  note: "note",
};

/**
 * What a whole walk-through draws, so the key under the diagram does not change from step
 * to step: whether a box or a line is ever in the warn state, and whether a line ever
 * sends a dot out or back.
 */
export function walkUses(w: Walkthrough): { warn: boolean; out: boolean; back: boolean } {
  const uses = { warn: false, out: false, back: false };
  for (const step of w.steps) {
    if (step.show.some((s) => s.state === "warn")) uses.warn = true;
    for (const link of step.links) {
      if (link.state === "warn") uses.warn = true;
      if (link.flow === "to" || link.flow === "both") uses.out = true;
      if (link.flow === "back" || link.flow === "both") uses.back = true;
    }
  }
  return uses;
}

/** A rounded rectangle as a path: the hard shadow of a box. A path and not a <rect>, so the first <rect> of a box stays the box itself. */
export function roundedRectPath(x: number, y: number, w: number, h: number, r: number): string {
  return `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
}

/**
 * The padding left and right of a line label's pill: `base` units each side, less where a box
 * stands beside the label, so the pill stays `clear` units off every box. The text never moves;
 * only the pill gives way. `label` is the text's box (x, y, w, h) in diagram units.
 */
export function labelPads(label: { x: number; y: number; w: number; h: number }, boxes: Box[], base = 4, clear = 1.5): { left: number; right: number } {
  let left = base;
  let right = base;
  const top = label.y - 1;
  const bottom = label.y + label.h + 1;
  for (const b of boxes) {
    const l = b.x - b.w / 2 - clear;
    const r = b.x + b.w / 2 + clear;
    const t = b.y - b.h / 2 - clear;
    const u = b.y + b.h / 2 + clear;
    if (t >= bottom || u <= top) continue;
    if (l >= label.x + label.w) right = Math.max(0, Math.min(right, l - (label.x + label.w)));
    else if (r <= label.x) left = Math.max(0, Math.min(left, label.x - r));
  }
  return { left, right };
}

/** For each readout, whether its text differs from the step before. The first step marks none. */
export function changedValues(
  prev: (string | Bilingual | null)[] | undefined,
  cur: (string | Bilingual | null)[] | undefined,
): boolean[] {
  if (!cur) return [];
  if (!prev) return cur.map(() => false);
  return cur.map((value, i) => valueText(value, "en") !== valueText(prev[i], "en"));
}

/** Where a section's walk-through is served from, as a path from the site root. The caller adds the basePath. */
export function walkthroughPath(slug: string, sectionId: string): string {
  return `/walkthroughs/${slug}/${sectionId}.json`;
}

type WithWalkthroughs = { slug: string; sections: readonly { id: string; walkthrough?: Walkthrough }[] };

/**
 * The static params of the walk-through route: one file for each section that
 * has a walk-through. `file` keeps the `.json` extension, so the export writes
 * `walkthroughs/<slug>/<id>.json` and a static host serves it as JSON.
 */
export function walkthroughParams(topics: readonly WithWalkthroughs[]): { slug: string; file: string }[] {
  return topics.flatMap((t) => t.sections.filter((s) => s.walkthrough).map((s) => ({ slug: t.slug, file: `${s.id}.json` })));
}

/** The walk-through that `walkthroughPath` points at, or undefined. */
export function findWalkthrough(topics: readonly WithWalkthroughs[], slug: string, file: string): Walkthrough | undefined {
  if (!file.endsWith(".json")) return undefined;
  const id = file.slice(0, -".json".length);
  return topics.find((t) => t.slug === slug)?.sections.find((s) => s.id === id)?.walkthrough;
}

/** The Parts that draw their walk-throughs in the isometric look (where a walk-through fits it). Parts are added one at a time. */
export const ISO_PARTS: ReadonlySet<string> = new Set(["system-design", "llm-fundamentals", "prompt-engineering", "context-engineering", "fine-tuning-roadmap", "rag-knowledge-systems", "agents-and-agentic-systems", "tool-use-and-integrations", "inference", "multimodal-engineering", "evaluation-engineering", "deploying-and-operating-ai-systems", "ai-engineering-book", "visual-learning-resources", "ai-application-architecture", "cost-and-performance-optimization", "llmops-and-observability", "safety-security-and-guardrails"]);

/** The size of a block, in units of its drawing (22 units half-width), at an isometric scale. */
export function blockK(scale: number): number {
  return Math.round(scale * 1.7 * 100) / 100;
}

/** The scales an isometric object may be drawn at, from the biggest down. */
export const ISO_SCALES = [1.6, 1.3, 1, 0.8, 0.65, 0.5] as const;

/** How much taller than its flat layout a diagram may grow to make room for isometric objects. */
const ISO_STRETCH = [1, 1.2, 1.4, 1.65, 1.9, 2.2] as const;

/** Where an isometric object's name and second line sit, from the centre of its box, at a scale. */
export function isoPillY(scale: number): { name: number; sub: number } {
  const ps = isoPillScale(scale);
  return { name: Math.round(28 * scale + 14 * ps), sub: -Math.round(28 * scale + 12 * ps) };
}

/** How much bigger than the usual 11.5 px a name and a second line are drawn when the objects are big. */
export function isoPillScale(scale: number): number {
  return scale > 1 ? 1 + (scale - 1) * 0.6 : 1;
}

const isoPillW = (text: string, ps: number) => ps * Math.max(34, [...text].length * 6.6 + 18);

/**
 * The room an isometric object takes at a scale: the floor tile, the name under it and the second
 * line over it. A box of kind `note` is drawn flat, so it keeps its own box.
 */
export function isoFootprint(x: number, y: number, boxW: number, kind: WalkNodeKind, texts: string[], scale: number, block = false): Box {
  if (kind === "note") return { x, y, w: boxW, h: NODE_H };
  if (block) {
    // A block carries its name, so only the second line adds a pill, over the block.
    const k = blockK(scale);
    const half = Math.max(22 * k, texts.length > 1 ? isoPillW(texts[1], 1) / 2 : 0);
    const top = y - 24 * k - (texts.length > 1 ? 28 : 0);
    const bottom = y + 24 * k;
    return { x, y: (top + bottom) / 2, w: half * 2, h: bottom - top };
  }
  const pills = isoPillY(scale);
  const ps = isoPillScale(scale);
  const half = Math.max(42 * scale, ...texts.map((t) => isoPillW(t, ps) / 2));
  const top = y + (texts.length > 1 ? pills.sub - 10 * ps : -34 * scale - 4);
  const bottom = y + pills.name + 10 * ps;
  return { x, y: (top + bottom) / 2, w: half * 2, h: bottom - top };
}

/** Where every box of an isometric walk-through stands, and how big the diagram and the objects are. */
export type IsoLayout = {
  scale: number;
  height: number;
  /** Whether the objects are big blocks with their name on them. */
  block: boolean;
  /** The place of a box in every step; `step:id` for a box a step moves, `id` for the rest. */
  pos: Map<string, { x: number; y: number }>;
};

/** The place of a box in one step of an isometric layout. */
export function isoAt(layout: IsoLayout, step: number, id: string): { x: number; y: number } | undefined {
  return layout.pos.get(`${step}:${id}`) ?? layout.pos.get(id);
}

const AIR = 26;
/** Empty space kept above and below the objects, so a pill never touches the edge of the diagram. */
const EDGE = 6;

/**
 * Finds a scale, a height and a place for every box such that, in every step and in both languages, the
 * isometric objects stay inside the diagram and clear of each other. It starts from the flat layout,
 * stretches it down, and pushes overlapping objects apart. Null when nothing fits; the walk-through then
 * keeps its flat boxes.
 */
export function isoLayout(w: Walkthrough, block = false): IsoLayout | null {
  const byId = new Map(w.nodes.map((n) => [n.id, n]));
  const widths = { en: nodeWidths(w, "en"), bn: nodeWidths(w, "bn") };
  const moved = new Set<string>();
  w.steps.forEach((step, i) => {
    for (const s of step.show) if (s.x !== undefined || s.y !== undefined) moved.add(`${i}:${s.id}`);
  });
  for (const scale of ISO_SCALES) {
    for (const stretch of ISO_STRETCH) {
      const height = Math.round(w.height * stretch);
      const pos = new Map<string, { x: number; y: number }>();
      for (const n of w.nodes) pos.set(n.id, { x: n.x, y: n.y * stretch });
      w.steps.forEach((step, i) => {
        for (const s of step.show) {
          if (!moved.has(`${i}:${s.id}`)) continue;
          const n = byId.get(s.id);
          if (n) pos.set(`${i}:${s.id}`, { x: s.x ?? n.x, y: (s.y ?? n.y) * stretch });
        }
      });
      const at = (i: number, id: string) => pos.get(`${i}:${id}`) ?? pos.get(id) as { x: number; y: number };
      const rects = (i: number) =>
        w.steps[i].show.flatMap((s) => {
          const n = byId.get(s.id);
          if (!n) return [];
          const p = at(i, s.id);
          const wide = Math.max(widths.en.get(n.id) ?? 112, widths.bn.get(n.id) ?? 112);
          const texts = [n.label.en, n.label.bn, ...(s.sub ? [s.sub.en, s.sub.bn] : [])];
          const subOnly = s.sub ? texts : texts.slice(0, 2);
          const longest = [...subOnly].sort((a, b) => [...b].length - [...a].length)[0];
          return [{ id: s.id, key: moved.has(`${i}:${s.id}`) ? `${i}:${s.id}` : s.id, p, r: isoFootprint(p.x, p.y, wide, n.kind, s.sub ? [longest, longest] : [longest], scale, block) }];
        });
      for (let round = 0; round < 120; round++) {
        let changed = false;
        for (let i = 0; i < w.steps.length; i++) {
          const rs = rects(i);
          for (let a = 0; a < rs.length; a++) {
            for (let b = a + 1; b < rs.length; b++) {
              const A = rs[a];
              const B = rs[b];
              const ox = (A.r.w + B.r.w) / 2 + AIR - Math.abs(A.r.x - B.r.x);
              const oy = (A.r.h + B.r.h) / 2 + AIR - Math.abs(A.r.y - B.r.y);
              if (ox <= 0 || oy <= 0) continue;
              changed = true;
              const free = (r: (typeof rs)[number]) => !moved.has(r.key) || r.key.startsWith(`${i}:`);
              const fa = free(A) ? 1 : 0;
              const fb = free(B) ? 1 : 0;
              const total = fa + fb || 1;
              if (oy <= ox) {
                const d = oy * (A.r.y <= B.r.y ? 1 : -1);
                A.p.y -= (d * fa) / total;
                B.p.y += (d * fb) / total;
              } else {
                const d = ox * (A.r.x <= B.r.x ? 1 : -1);
                A.p.x -= (d * fa) / total;
                B.p.x += (d * fb) / total;
              }
            }
          }
          for (const r of rs) {
            const half = r.r.w / 2;
            const above = r.p.y - r.r.y;
            const lo = r.r.h / 2 - above;
            const hi = height - r.r.h / 2 - above;
            r.p.x = Math.min(w.width + 8 - half, Math.max(-8 + half, r.p.x));
            r.p.y = Math.min(hi - EDGE, Math.max(lo + EDGE, r.p.y));
          }
        }
        if (!changed) break;
      }
      let fits = true;
      for (let i = 0; i < w.steps.length && fits; i++) {
        const rs = rects(i);
        for (const { r } of rs) {
          if (r.y - r.h / 2 < EDGE - 0.5 || r.y + r.h / 2 > height - EDGE + 0.5 || r.x - r.w / 2 < -8.5 || r.x + r.w / 2 > w.width + 8.5) fits = false;
        }
        for (let a = 0; a < rs.length && fits; a++) {
          for (let b = a + 1; b < rs.length; b++) {
            const A = rs[a].r;
            const B = rs[b].r;
            if (Math.abs(A.x - B.x) < (A.w + B.w) / 2 + AIR - 0.5 && Math.abs(A.y - B.y) < (A.h + B.h) / 2 + AIR - 0.5) fits = false;
          }
        }
      }
      // A line label sits mid-line; it must not land on an object or on its name pill.
      for (let i = 0; i < w.steps.length && fits; i++) {
        const rs = rects(i);
        const byKey = new Map(rs.map((r) => [r.id, r]));
        for (const link of w.steps[i].links) {
          const a = byKey.get(link.from);
          const b = byKey.get(link.to);
          if (!link.label || !a || !b) continue;
          for (const lang of ["en", "bn"] as const) {
            const text = link.label[lang];
            if (!text) continue;
            const lw = [...text].length * 6.8 + 12;
            const cx = (a.p.x + b.p.x) / 2;
            const cy = (a.p.y + b.p.y) / 2 - 12;
            for (const o of rs) {
              if (o === a || o === b) {
                if (Math.abs(o.r.x - cx) < o.r.w / 2 + lw / 2 && Math.abs(o.r.y - cy) < o.r.h / 2 + 8) fits = false;
              } else if (Math.abs(o.r.x - cx) < o.r.w / 2 + lw / 2 && Math.abs(o.r.y - cy) < o.r.h / 2 + 8) fits = false;
            }
          }
        }
      }
      if (fits) return { scale, height, block, pos };
    }
  }
  return null;
}

/** The scale an isometric walk-through is drawn at, or null when it keeps the flat boxes. */
export function isoScale(w: Walkthrough): number | null {
  return isoLayout(w)?.scale ?? null;
}
