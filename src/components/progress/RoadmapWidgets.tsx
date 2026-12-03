"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { firstUndone, summarize } from "@/lib/progress";
import { formatDuration } from "@/lib/roadmap-schema";
import { UI, fmtNum } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { resetRoadmap, setLessons, toggleLesson, useRoadmapProgress } from "./useProgress";
import { BUTTON as FLAT_BUTTON, BUTTON_IDLE as FLAT_BUTTON_IDLE } from "./ProgressWidgets";

/** A lesson as the widgets need it: progress key, lesson page on this site, and minutes. */
export type LessonLink = { key: string; href: string; minutes: number };

/** The thin bar and "done / total" count of one phase. */
export function RoadmapPhaseProgress({ keys, lang }: { keys: string[]; lang: Lang }) {
  const { done, total, percent } = summarize(useRoadmapProgress(), keys);
  return (
    <div className="flex items-center gap-3" aria-label={`${UI[lang].roadmapLessonsDone}: ${done} / ${total}`}>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-bg-raised-2">
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="font-mono text-[12px] tabular-nums text-text-faint">
        {fmtNum(lang, done)}/{fmtNum(lang, total)}
      </span>
    </div>
  );
}

/** The round toggle at the start of a lesson row. */
export function LessonCheck({ lessonKey, title, lang }: { lessonKey: string; title: string; lang: Lang }) {
  const ui = UI[lang];
  const done = useRoadmapProgress().has(lessonKey);
  return (
    <button
      type="button"
      aria-pressed={done}
      aria-label={done ? ui.roadmapUnmarkLesson(title) : ui.roadmapMarkLesson(title)}
      onClick={() => toggleLesson(lessonKey)}
      className={
        // On touch screens the 24 px circle keeps its look and gets a 44 px hit area.
        "relative grid size-6 shrink-0 place-items-center rounded-full border text-[12px] transition-colors pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 pointer-coarse:after:content-[''] " +
        (done
          ? "border-accent bg-accent text-on-accent"
          : "border-border-strong text-transparent hover:border-accent hover:text-accent")
      }
    >
      <span aria-hidden="true">✓</span>
    </button>
  );
}

/** The lesson page's own toggle: the same check, with a visible label (the round check alone says nothing). */
export function LessonDoneButton({ lessonKey, lang }: { lessonKey: string; lang: Lang }) {
  const ui = UI[lang];
  const done = useRoadmapProgress().has(lessonKey);
  return (
    <button
      type="button"
      aria-pressed={done}
      onClick={() => toggleLesson(lessonKey)}
      className={`${FLAT_BUTTON} pointer-coarse:min-h-11 ${done ? "border-accent text-accent hover:opacity-90" : FLAT_BUTTON_IDLE}`}
    >
      <span aria-hidden="true">✓</span>
      {done ? ui.markedRead : ui.markRead}
    </button>
  );
}

/** Marks every lesson of a phase done, or clears them. It looks like the topic page's "Mark as read". */
export function PhaseDoneButton({ keys, lang }: { keys: string[]; lang: Lang }) {
  const ui = UI[lang];
  const progress = useRoadmapProgress();
  const allDone = keys.every((key) => progress.has(key));
  return (
    <button
      type="button"
      aria-pressed={allDone}
      onClick={() => setLessons(keys, !allDone)}
      className={`${FLAT_BUTTON} ${allDone ? "border-accent text-accent hover:opacity-90" : FLAT_BUTTON_IDLE}`}
    >
      <span aria-hidden="true">✓</span>
      {allDone ? ui.markedRead : ui.markRead}
    </button>
  );
}

/** The counters at the top of the roadmap page: done, total, time left, continue link, and reset. */
export function RoadmapSummary({ lessons, lang }: { lessons: LessonLink[]; lang: Lang }) {
  const ui = UI[lang];
  const doneSet = useRoadmapProgress();
  const keys = lessons.map((lesson) => lesson.key);
  const { done, total, percent } = summarize(doneSet, keys);
  const next = firstUndone(doneSet, keys);
  const nextHref = lessons.find((lesson) => lesson.key === next)?.href;
  const minutesLeft = lessons.reduce((sum, lesson) => sum + (doneSet.has(lesson.key) ? 0 : lesson.minutes), 0);
  const fmt = (n: number) => fmtNum(lang, n);

  const stats: [string, string][] = [
    [fmt(done), ui.roadmapLessonsDone],
    [fmt(total), ui.roadmapLessonsTotal],
    [formatDuration(minutesLeft, lang, fmt), ui.roadmapTimeLeft],
  ];

  // The same card as the contents page's ProgressSummary (ProgressWidgets), with a time-left count.
  return (
    <div className="rounded-2xl border border-border bg-bg-raised p-5 sm:p-6">
      <dl className="m-0 grid grid-cols-3 gap-4">
        {stats.map(([value, label]) => (
          <div key={label} className="flex flex-col-reverse border-l-2 border-accent pl-3 sm:pl-4">
            <dt className="mt-1.5 text-[13px] leading-snug text-text-faint">{label}</dt>
            <dd className="m-0 font-display text-[clamp(1.5rem,4.5vw,2.25rem)] font-medium leading-none text-text">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label={ui.percentLabel}
        className="mt-5 h-1.5 overflow-hidden rounded-full bg-bg-raised-2"
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {nextHref ? (
          <Link
            href={nextHref}
            className="rounded-lg bg-accent px-5 py-2.5 text-[15px] font-semibold text-on-accent no-underline transition-opacity hover:opacity-90"
          >
            {ui.continueReading}
          </Link>
        ) : (
          <p className="m-0 text-[15px] font-medium text-good">{ui.allDone}</p>
        )}
        <button
          type="button"
          disabled={done === 0}
          onClick={() => {
            if (window.confirm(ui.roadmapResetConfirm)) resetRoadmap();
          }}
          className="rounded-lg border border-border-strong px-5 py-2.5 text-[15px] font-medium text-text-dim transition-colors hover:border-danger hover:text-danger disabled:pointer-events-none disabled:opacity-40"
        >
          {ui.startOver}
        </button>
      </div>
    </div>
  );
}

/**
 * The two path switches. "Suggested path only" is the course's own: a phase marked data-core="false" is
 * hidden while it is on. "My 80/20 path only" is the learner's: only the essential lessons of the Tier 1 and
 * Tier 2 phases stay (data-essential="false" is hidden), and the lesson lists open so they can be seen.
 * The phases stay server-rendered; both switches only set a data attribute that the classes read.
 */
export function CoreFilter({ lang, children }: { lang: Lang; children: ReactNode }) {
  const ui = UI[lang];
  const [coreOnly, setCoreOnly] = useState(false);
  const [pathOnly, setPathOnly] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const opened = useRef<Set<HTMLDetailsElement>>(new Set());

  function changePathOnly(on: boolean) {
    setPathOnly(on);
    const lists = root.current?.querySelectorAll<HTMLDetailsElement>("details[data-lessons]") ?? [];
    if (on) {
      for (const list of lists) {
        if (!list.open) {
          list.open = true;
          opened.current.add(list);
        }
      }
    } else {
      // Close only the lists this switch opened, so a list the reader opened by hand stays open.
      for (const list of opened.current) list.open = false;
      opened.current.clear();
    }
  }

  return (
    <div ref={root} data-core-only={coreOnly} data-path-only={pathOnly} className="group/filter">
      <label className="mt-8 flex cursor-pointer items-start gap-3 text-[15px] text-text-dim">
        <input
          type="checkbox"
          checked={coreOnly}
          onChange={(event) => setCoreOnly(event.target.checked)}
          className="mt-1 size-4 accent-accent"
        />
        <span>
          <span className="font-medium text-text">{ui.roadmapCoreOnly}</span>
          <span className="mt-0.5 block text-[13px] text-text-faint">{ui.roadmapCoreNote}</span>
        </span>
      </label>
      <label className="mt-4 flex cursor-pointer items-start gap-3 text-[15px] text-text-dim">
        <input
          type="checkbox"
          checked={pathOnly}
          onChange={(event) => changePathOnly(event.target.checked)}
          className="mt-1 size-4 accent-accent"
        />
        <span>
          <span className="font-medium text-text">{ui.roadmapPathOnly}</span>
          <span className="mt-0.5 block text-[13px] text-text-faint">{ui.roadmapPathNote}</span>
        </span>
      </label>
      {children}
    </div>
  );
}
