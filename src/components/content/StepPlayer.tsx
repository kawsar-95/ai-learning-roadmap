"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, RefObject } from "react";
import type { WalkLink, WalkNode, WalkShow, WalkStep, Walkthrough } from "@/lib/content-schema";
import { UI } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import {
  DIAGRAM_PAD,
  NODE_H,
  NODE_ROLE,
  changedValues,
  focusX,
  anchorEnds,
  blockAnchor,
  boxAnchor,
  isoAnchor,
  isoAt,
  isoFootprint,
  labelPads,
  localDigits,
  nodeWidths,
  roundedRectPath,
  valueText,
  walkUses,
} from "@/lib/walkthrough";
import type { Box, IsoLayout, LinkAnchor } from "@/lib/walkthrough";
import { Inline } from "./Inline";
import { IsoNode } from "./IsoNode";
import { Icon } from "./WalkIcon";

// The look of the diagram and of the card around it is in globals.css (`.wk-*` and the `--wk-*` colors).
const BOX_R = 14;
const NOTE_R = 10;
const DOT_R = 5.5;
/** How much slower a dot travels than its walk-through asks: the dots read better at an easy pace. */
const DOT_PACE = 1.6;
const SIGN = { "+": "+", "-": "−", "~": "~" } as const;

/** A 20 × 20 line icon for each kind of callout. */
function NoteIcon({ kind }: { kind: "insight" | "tip" | "warn" }) {
  switch (kind) {
    case "insight":
      return (
        <svg viewBox="0 0 20 20" aria-hidden>
          <path d="M10 2.5a5.2 5.2 0 0 0-3 9.5c.6.5.9 1.1.9 1.8v.4h4.2v-.4c0-.7.3-1.3.9-1.8A5.2 5.2 0 0 0 10 2.5zM8 16.5h4M8.8 18.2h2.4" />
        </svg>
      );
    case "tip":
      return (
        <svg viewBox="0 0 20 20" aria-hidden>
          <circle cx="10" cy="10" r="7.5" />
          <path d="m6.6 10.3 2.3 2.3 4.5-4.9" />
        </svg>
      );
    case "warn":
      return (
        <svg viewBox="0 0 20 20" aria-hidden>
          <path d="M10 3 2.5 16.5h15z" />
          <path d="M10 8v4M10 14.2h.01" />
        </svg>
      );
  }
}

/**
 * One box. Every box is drawn in every step, so it can fade in, fade out and move. Its look is in
 * globals.css (`.wk-*`): the state and the role are data attributes. The first <rect> is the box
 * and the texts are direct children of the group, because the browser audits read them that way.
 */
function SceneNode({ node, show, box, lang }: { node: WalkNode; show: WalkShow | undefined; box: Box; lang: Lang }) {
  const state = show?.state;
  const sub = show?.sub?.[lang];
  const note = node.kind === "note";
  const textX = note ? 14 : 40;
  const badge = show?.badge ? localDigits(show.badge, lang) : null;
  const badgeW = badge ? 14 + [...badge].length * 7 : 0;
  return (
    <g
      data-node={node.id}
      data-role={NODE_ROLE[node.kind]}
      data-state={show ? (state ?? "plain") : "off"}
      className="wk-node"
      style={{
        translate: `${box.x - box.w / 2}px ${box.y - box.h / 2}px`,
        opacity: show ? (state === "dim" ? 0.5 : 1) : 0,
      }}
    >
      {!note && <path className="wk-shadow" d={roundedRectPath(3, 4, box.w, box.h, BOX_R)} />}
      <rect className="wk-box" width={box.w} height={box.h} rx={note ? NOTE_R : BOX_R} />
      {!note && (
        <>
          <circle className="wk-disc" cx={22} cy={box.h / 2} r={14} />
          <g className="wk-icon" transform={`translate(12 ${box.h / 2 - 10})`}>
            <Icon kind={node.kind} />
          </g>
        </>
      )}
      <text className="wk-label" x={textX} y={sub ? 24 : 33}>
        {node.label[lang]}
      </text>
      {sub && (
        <text className="wk-sub" x={textX} y={42}>
          {sub}
        </text>
      )}
      {state === "warn" && !note && (
        <g className="wk-mark" transform="translate(5 1)">
          <circle r={9} />
          <text y={4.5}>!</text>
        </g>
      )}
      {badge && (
        <g className="wk-badge" transform={`translate(${box.w - badgeW + 6} -9)`}>
          <rect width={badgeW} height={18} rx={9} />
          <text x={badgeW / 2} y={12.5} textAnchor="middle">
            {badge}
          </text>
        </g>
      )}
    </g>
  );
}

/**
 * A dot that travels along `path` again and again, from the moment the diagram starts. A dot that
 * goes out is a circle and one that comes back is a square: the shape says it as well as the
 * color, because orange and green are the same lightness. Readers who ask for reduced motion see
 * no dots.
 */
function Dot({ path, ms, delay, back }: { path: string; ms: number; delay: number; back: boolean }) {
  const dur = `${ms / 1000}s`;
  const begin = `${delay / 1000}s`;
  const motion = (
    <>
      <animateMotion dur={dur} begin={begin} repeatCount="indefinite" path={path} />
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.88;1" dur={dur} begin={begin} repeatCount="indefinite" />
    </>
  );
  const half = DOT_R - 0.7;
  return back ? (
    <rect className="wk-dot wk-dot-back motion-reduce:hidden" x={-half} y={-half} width={2 * half} height={2 * half} rx={2.5} opacity={0}>
      {motion}
    </rect>
  ) : (
    <circle className="wk-dot motion-reduce:hidden" r={DOT_R} opacity={0}>
      {motion}
    </circle>
  );
}

/**
 * The text on a line, on a pill. The pill is sized from the text, so it is measured once the text is
 * drawn and again when its size changes (the web fonts arrive; a hidden player is shown). Where a box
 * stands beside the label the pill gives way, so it never touches a box. The text never moves.
 */
function LineLabel({ text, x, y, obstacles }: { text: string; x: number; y: number; obstacles: Box[] }) {
  const textRef = useRef<SVGTextElement>(null);
  const pillRef = useRef<SVGRectElement>(null);
  const shadowRef = useRef<SVGRectElement>(null);
  useLayoutEffect(() => {
    const label = textRef.current;
    const pill = pillRef.current;
    const shadow = shadowRef.current;
    if (!label || !pill || !shadow) return;
    const fit = () => {
      let b: DOMRect;
      try {
        b = label.getBBox();
      } catch {
        return; // not rendered yet (Firefox throws for a hidden element); the observer calls this again
      }
      const { left, right } = labelPads({ x: b.x, y: b.y, w: b.width, h: b.height }, obstacles);
      const h = b.height + 2;
      for (const [el, dx, dy] of [[pill, 0, 0], [shadow, 1.5, 2]] as const) {
        el.setAttribute("x", String(b.x - left + dx));
        el.setAttribute("y", String(b.y - 1 + dy));
        el.setAttribute("width", String(b.width + left + right));
        el.setAttribute("height", String(h));
        el.setAttribute("rx", String(h / 2));
      }
    };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(fit);
    observer.observe(label);
    return () => observer.disconnect();
  }, [text, x, y, obstacles]);
  return (
    <>
      <rect ref={shadowRef} className="wk-pill-shadow" />
      <rect ref={pillRef} className="wk-pill" />
      <text ref={textRef} className="wk-link-label" x={x} y={y} textAnchor="middle">
        {text}
      </text>
    </>
  );
}

function SceneLink({
  link,
  from,
  to,
  lang,
  markerId,
  obstacles,
}: {
  link: WalkLink;
  from: LinkAnchor;
  to: LinkAnchor;
  lang: Lang;
  markerId: (state: string) => string;
  obstacles: Box[];
}) {
  const { x1, y1, x2, y2 } = anchorEnds(from, to);
  const forward = `M${x1} ${y1} L${x2} ${y2}`;
  const backward = `M${x2} ${y2} L${x1} ${y1}`;
  const state = link.state ?? "plain";
  const ms = (link.ms ?? 1400) * DOT_PACE;
  const flow = link.flow;
  const label = link.label?.[lang];
  return (
    <g data-link={`${link.from}>${link.to}`} data-state={state} className="wk-link">
      <g opacity={state === "dim" ? 0.45 : 1}>
        <path
          className="wk-line"
          d={forward}
          markerEnd={flow === "to" || flow === "both" ? `url(#${markerId(state)})` : undefined}
          markerStart={flow === "back" || flow === "both" ? `url(#${markerId(state)})` : undefined}
        />
        {(flow === "to" || flow === "both") && <Dot path={forward} ms={ms} delay={0} back={false} />}
        {(flow === "back" || flow === "both") && <Dot path={backward} ms={ms} delay={flow === "both" ? ms / 2 : 0} back />}
      </g>
      {label && <LineLabel text={label} x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 8} obstacles={obstacles} />}
    </g>
  );
}

function Scene({
  walk,
  step,
  lang,
  svgRef,
  idBase,
  label,
  look,
}: {
  look?: IsoLayout;
  walk: Walkthrough;
  step: WalkStep;
  lang: Lang;
  svgRef: RefObject<SVGSVGElement | null>;
  idBase: string;
  label: string;
}) {
  const scale = look?.scale ?? 1;
  const stepIndex = walk.steps.indexOf(step);
  const widths = useMemo(() => nodeWidths(walk, lang), [walk, lang]);
  const shown = useMemo(() => new Map(step.show.map((s) => [s.id, s])), [step]);
  const boxes = useMemo(
    () =>
      new Map<string, Box>(
        walk.nodes.map((n) => {
          const s = shown.get(n.id);
          const place = look ? isoAt(look, stepIndex, n.id) : undefined;
          return [n.id, { x: place?.x ?? s?.x ?? n.x, y: place?.y ?? s?.y ?? n.y, w: widths.get(n.id) ?? 112, h: NODE_H }];
        }),
      ),
    [walk, shown, widths, look, stepIndex],
  );
  // The boxes a line label has to keep clear of: the ones this step shows.
  const obstacles = useMemo(
    () =>
      walk.nodes.flatMap((n) => {
        const b = boxes.get(n.id);
        if (!b || !shown.has(n.id)) return [];
        if (!look || n.kind === "note") return [b];
        const texts = [n.label[lang], ...(shown.get(n.id)?.sub ? [shown.get(n.id)!.sub![lang]] : [])];
        return [isoFootprint(b.x, b.y, b.w, n.kind, texts.length > 1 ? [texts[0], texts[1]] : [texts[0]], look.scale, look.block)];
      }),
    [walk, boxes, shown, look, lang],
  );
  const byIdEarly = new Map(walk.nodes.map((n) => [n.id, n]));
  const at = (id: string): Box => boxes.get(id) ?? { x: 0, y: 0, w: 112, h: NODE_H };
  // Where a line meets a box: an isometric object is smaller than its box and not square, so the line runs up to the outline of the object.
  const meet = (id: string): LinkAnchor => {
    const b = at(id);
    const kind = byIdEarly.get(id)?.kind;
    if (look === undefined || kind === undefined || kind === "note") return boxAnchor(b);
    return look.block ? blockAnchor(b.x, b.y, scale) : isoAnchor(b.x, b.y, scale);
  };
  const byId = new Map(walk.nodes.map((n) => [n.id, n]));
  const markerId = (state: string) => `${idBase}-arrow-${state}`;
  return (
    <svg
      ref={svgRef}
      viewBox={`${-DIAGRAM_PAD} 0 ${walk.width + 2 * DIAGRAM_PAD} ${look?.height ?? walk.height}`}
      role="img"
      aria-label={label}
      className="block h-auto w-full min-w-[540px]"
    >
      <defs>
        <pattern id={`${idBase}-lattice`} width="48" height="24" patternUnits="userSpaceOnUse">
          <path className="wk-lattice" d={look !== undefined ? "M0 12 48 0M0 12 48 24M0 0V24" : "M0 0L48 24M0 24L48 0"} />
        </pattern>
        <linearGradient id={`${idBase}-gloss`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.08" />
        </linearGradient>
        {(["plain", "dim", "hot", "warn"] as const).map((state) => (
          <marker
            key={state}
            id={markerId(state)}
            className={`wk-arrow wk-arrow-${state}`}
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="8"
            markerHeight="8"
            orient="auto-start-reverse"
          >
            <path d="M0 1 9 5 0 9z" />
          </marker>
        ))}
      </defs>
      <rect x={-DIAGRAM_PAD} width={walk.width + 2 * DIAGRAM_PAD} height={look?.height ?? walk.height} fill={`url(#${idBase}-lattice)`} />
      {step.links.map((link, i) => {
        if (!byId.has(link.from) || !byId.has(link.to)) return null;
        return <SceneLink key={`${link.from}-${link.to}-${i}`} link={link} from={meet(link.from)} to={meet(link.to)} lang={lang} markerId={markerId} obstacles={obstacles} />;
      })}
      {walk.nodes.map((node) => (
        look !== undefined && node.kind !== "note" ? (
          <IsoNode key={node.id} node={node} show={shown.get(node.id)} box={at(node.id)} lang={lang} scale={scale} block={look.block} glossId={`${idBase}-gloss`} />
        ) : (
          <SceneNode key={node.id} node={node} show={shown.get(node.id)} box={at(node.id)} lang={lang} />
        )
      ))}
    </svg>
  );
}

/**
 * A step-by-step walk-through of a section: readouts, a diagram that changes
 * with each step (dots show requests moving), and the words of the step.
 * Back and Next, the numbered steps, and the Left and Right keys move between
 * steps. Pause stops the dots. Readers who ask for reduced motion get the
 * same steps without dots or sliding boxes.
 */
export function StepPlayer({ walkthrough, sectionId, lang, look }: { walkthrough: Walkthrough; sectionId: string; lang: Lang; look?: IsoLayout }) {
  const ui = UI[lang];
  const steps = walkthrough.steps;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLOListElement>(null);
  const step = steps[index];
  const text = step[lang];
  const changed = changedValues(index > 0 ? steps[index - 1].values : undefined, step.values);
  const uses = useMemo(() => walkUses(walkthrough), [walkthrough]);
  const headingId = `${sectionId}-walk`;
  const bangla = lang === "bn";
  const label = bangla ? "text-[14px] font-semibold" : "font-mono text-xs font-medium";
  const first = index === 0;
  const last = index === steps.length - 1;
  const nextShort = last ? null : steps[index + 1][lang].short;

  const go = (i: number) => setIndex(Math.max(0, Math.min(steps.length - 1, i)));

  // Pause and Play stop and start every dot of the diagram.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || typeof svg.pauseAnimations !== "function") return;
    if (paused) svg.pauseAnimations();
    else svg.unpauseAnimations();
  }, [paused]);

  // Keep the current step visible in the numbered steps, without scrolling the page.
  // On a narrow screen the diagram scrolls sideways too: bring the boxes the
  // step is about into view.
  useEffect(() => {
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    const strip = stripRef.current;
    const current = strip?.querySelector<HTMLElement>('[aria-current="step"]')?.closest("li");
    if (strip && current) {
      const left = current.offsetLeft;
      const right = left + current.offsetWidth;
      if (left < strip.scrollLeft || right > strip.scrollLeft + strip.clientWidth) {
        strip.scrollTo({ left: left - (strip.clientWidth - current.offsetWidth) / 2, behavior });
      }
    }
    const frame = frameRef.current;
    const svg = svgRef.current;
    const x = focusX(walkthrough, steps[index]);
    const focus = (how: ScrollBehavior) => {
      if (frame && svg && x !== null && frame.scrollWidth > frame.clientWidth) {
        const scale = svg.clientWidth / (walkthrough.width + 2 * DIAGRAM_PAD);
        frame.scrollTo({ left: (x + DIAGRAM_PAD) * scale - frame.clientWidth / 2, behavior: how });
      }
    };
    focus(behavior);

    // The topic page shows one section at a time, so this player can mount
    // hidden, with no width, and the scroll above did nothing. Do it once the
    // diagram is shown.
    let observer: ResizeObserver | undefined;
    if (frame && frame.clientWidth === 0 && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => {
        if (frame.clientWidth === 0) return;
        focus("auto");
        observer?.disconnect();
      });
      observer.observe(frame);
    }
    return () => observer?.disconnect();
  }, [index, steps, walkthrough]);

  // Expanded: the card fills the screen so the stage and the explanation stand side by side. Esc closes it; the page does not scroll behind it.
  useEffect(() => {
    if (!expanded) return;
    const close = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setExpanded(false);
    };
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", close);
    return () => {
      document.body.style.overflow = before;
      window.removeEventListener("keydown", close);
    };
  }, [expanded]);

  const replay = () => {
    svgRef.current?.setCurrentTime(0);
    setPaused(false);
  };

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    // A scene that scrolls sideways takes the keyboard focus (see the frame
    // below), and then the left and right arrows must scroll it. The step
    // buttons and the other keys still change the step.
    const frame = frameRef.current;
    const scenePans = frame !== null && event.target === frame && frame.scrollWidth > frame.clientWidth;
    let next: number;
    if (event.key === "ArrowRight" && !scenePans) next = index + 1;
    else if (event.key === "ArrowLeft" && !scenePans) next = index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = steps.length - 1;
    else if (event.key === "r" || event.key === "R") {
      replay();
      return;
    } else if (event.key === " " && !(event.target instanceof HTMLButtonElement) && !(event.target instanceof HTMLInputElement)) {
      event.preventDefault();
      setPaused((p) => !p);
      return;
    } else return;
    event.preventDefault();
    go(next);
  }

  const navButton = "wk-btn inline-flex min-w-0 items-center gap-1.5 px-3 py-1.5 text-[13px]";
  const toolButton = "wk-btn inline-flex items-center gap-1.5 px-2.5 py-1 text-[13px]";

  return (
    <div
      role="group"
      aria-labelledby={headingId}
      onKeyDown={onKeyDown}
      lang={lang}
      data-expanded={expanded ? "" : undefined}
      className={"wk-card rounded-2xl bg-bg-raised px-4 py-4 sm:px-5 sm:py-5 " + (bangla ? "font-bengali" : "")}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-center gap-x-2">
          <h3 id={headingId} className={`${label} text-accent`}>
            {ui.walkTitle}
          </h3>
          <span className={`wk-stepchip ${label}`}>{ui.walkStepOf(index + 1, steps.length)}</span>
        </div>
        <div className="flex gap-1.5">
          <button type="button" onClick={() => setExpanded((e) => !e)} aria-pressed={expanded} className={toolButton}>
            <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              {expanded ? <path d="M8 3v5H3M12 17v-5h5" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M3 8V3h5M17 12v5h-5" strokeLinecap="round" strokeLinejoin="round" />}
            </svg>
            {expanded ? ui.walkCollapse : ui.walkExpand}
          </button>
          <button type="button" onClick={replay} className={toolButton + " motion-reduce:hidden"}>
            <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="M4 10a6 6 0 1 0 2-4.5M4 3.5V6h2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {ui.walkReplay}
          </button>
          <button type="button" onClick={() => setPaused((p) => !p)} aria-pressed={paused} className={toolButton + " motion-reduce:hidden"}>
            <svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor" aria-hidden>
              {paused ? <path d="M6 4.5v11l9-5.5z" /> : <path d="M5.5 4.5h3v11h-3zM11.5 4.5h3v11h-3z" />}
            </svg>
            {paused ? ui.walkPlay : ui.walkPause}
          </button>
        </div>
      </div>

      <div className="wk-split">
      <div className="wk-stage min-w-0">
      {walkthrough.metrics.length > 0 && (
        <dl className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] gap-2">
          {walkthrough.metrics.map((metric, i) => {
            const value = valueText(step.values?.[i], lang);
            const fresh = changed[i] && value !== null;
            return (
              <div key={i} className="wk-metric min-w-0 px-3 py-2" data-fresh={fresh ? "" : undefined}>
                <dt className="truncate text-[12px] text-text-faint">{metric[lang]}</dt>
                <dd className={"m-0 font-mono text-[16px] font-bold tabular-nums " + (fresh ? "text-accent" : value ? "text-text" : "text-text-faint")}>
                  {value ?? "—"}
                </dd>
              </div>
            );
          })}
        </dl>
      )}
      {walkthrough.caption && <p className="mt-1.5 text-[12px] text-text-faint">{walkthrough.caption[lang]}</p>}

      <div
        ref={frameRef}
        // The scene scrolls sideways on a narrow screen, so it takes the
        // keyboard focus (WCAG 2.1.1). A focusable box needs a role and a name.
        role="region"
        tabIndex={0}
        aria-label={ui.walkDiagram(text.title)}
        className="wk-frame mt-3 overflow-x-auto rounded-lg"
      >
        <Scene look={look} walk={walkthrough} step={step} lang={lang} svgRef={svgRef} idBase={headingId} label={ui.walkDiagram(text.title)} />
      </div>
      <p className="wk-key mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-text-dim">
        <span>
          <i aria-hidden className="wk-key-focus" />
          {ui.walkKeyFocus}
        </span>
        <span>
          <i aria-hidden className="wk-key-plain" />
          {ui.walkKeyOther}
        </span>
        {uses.warn && (
          <span>
            <i aria-hidden className="wk-key-red" />
            {ui.walkKeyBad}
          </span>
        )}
        {uses.out && (
          <span>
            <i aria-hidden className="wk-key-out" />
            {ui.walkKeyOut}
          </span>
        )}
        {uses.back && (
          <span>
            <i aria-hidden className="wk-key-back" />
            {ui.walkKeyBack}
          </span>
        )}
      </p>

      </div>
      <div className="wk-side min-w-0">
      <p aria-live="polite" className="sr-only">
        {ui.walkStepOf(index + 1, steps.length)}: {text.title}
      </p>
      <div key={index} className="voice-fade wk-panel mt-4">
        <p aria-hidden className={`${label} wk-kicker`}>
          {ui.walkStepOf(index + 1, steps.length)}
        </p>
        <h4 className="mt-1 font-display text-[20px] font-semibold leading-snug text-text">{text.title}</h4>
        {text.body.map((html, i) => (
          <Inline key={i} as="p" html={html} className="mt-2 text-[16px] leading-[1.75] text-pretty text-text-dim" />
        ))}
        {text.points && (
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[16px] leading-relaxed text-text marker:text-accent">
            {text.points.map((html, i) => (
              <Inline key={i} as="li" html={html} />
            ))}
          </ul>
        )}
        {text.note && (
          <div className="wk-note mt-4 text-[15px] leading-relaxed" data-kind={text.note.kind}>
            <span className="wk-note-icon">
              <NoteIcon kind={text.note.kind} />
            </span>
            <div>
              <b className="wk-note-tag">{ui.walkNote[text.note.kind]}</b> <Inline html={text.note.html} />
            </div>
          </div>
        )}
        {text.changes && (
          <div className="mt-4">
            <p className={`${label} text-text-faint`}>{ui.walkChanges}</p>
            <ul className="mt-1.5 space-y-1 text-[15px] leading-relaxed text-text-dim">
              {text.changes.map((change, i) => (
                <li key={i} className="wk-change flex gap-2.5" data-sign={change.sign}>
                  <span aria-hidden className="wk-sign">
                    {SIGN[change.sign]}
                  </span>
                  <Inline html={change.html} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      </div>
      </div>

      <div className="wk-nav mt-5 pt-4">
        <ol ref={stripRef} aria-label={ui.walkSteps} className="wk-track">
          {steps.map((s, i) => (
            <li key={i} className="wk-tk" data-state={i === index ? "on" : i < index ? "done" : "todo"}>
              <button type="button" onClick={() => go(i)} aria-current={i === index ? "step" : undefined} title={s[lang].title}>
                <span className="wk-tkc">{localDigits(String(i + 1), lang)}</span>
                <span className="wk-tkl">{s[lang].short}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="mt-3.5 flex items-center justify-between gap-2">
          <button type="button" onClick={() => go(index - 1)} aria-disabled={first} className={navButton}>
            <span aria-hidden>←</span>
            <span className="truncate">{ui.walkBack}</span>
          </button>
          <button type="button" onClick={() => go(index + 1)} aria-disabled={last} className={navButton + " wk-next"}>
            <span className="truncate">{nextShort ? `${ui.walkNext}: ${nextShort}` : ui.walkNext}</span>
            <span aria-hidden>→</span>
          </button>
        </div>
      </div>
      <p className="mt-2 hidden text-[12px] text-text-faint sm:block">{ui.walkKeys}</p>
    </div>
  );
}
