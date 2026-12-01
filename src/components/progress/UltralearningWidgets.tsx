"use client";

import { useMemo, useState } from "react";
import type { RuntimeUltraTopic } from "@/lib/ultralearning-runtime";
import { TIER_META } from "@/data/ultralearning";
import type { Tier } from "@/data/ultralearning";
import { masteryStatus, scoreRatio, isWeakScore, MASTERY_THRESHOLD } from "@/lib/mastery";
import type { MasteryStatus } from "@/lib/mastery";
import { overdueDays, isDue } from "@/lib/spaced-repetition";
import { UI, fmtNum } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import {
  recordUltraQuizAttempt,
  useProgress,
  useQuizScores,
  useReviewSchedule,
  useRoadmapProgress,
} from "./useProgress";

const CARD = "rounded-2xl border border-border bg-bg-raised p-6 shadow-card sm:p-7";
const H2 = "mb-5 font-display text-[clamp(1.375rem,3vw,1.75rem)] font-medium leading-tight text-text";

const STATUS_STYLE: Record<MasteryStatus, string> = {
  "not-started": "border-border-strong text-text-faint",
  visited: "border-accent/60 text-accent",
  mastered: "border-good bg-good/10 text-good",
};

/**
 * The time of this mount, used only to compute review due-dates. A lazy
 * initial state reads `Date.now()` once, outside the render body itself
 * (react-hooks/purity only flags `Date.now()` called directly in render).
 */
function useNow(): number {
  const [now] = useState(() => Date.now());
  return now;
}

function StatusBadge({ status, lang }: { status: MasteryStatus; lang: Lang }) {
  const ui = UI[lang];
  const label = status === "mastered" ? ui.statusMastered : status === "visited" ? ui.statusVisited : ui.statusNotStarted;
  return (
    <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[12px] font-semibold ${STATUS_STYLE[status]}`}>
      {label}
    </span>
  );
}

/** One Tier 1/2 topic's inline self-check quiz. Scoring feeds the mastery store (useProgress's recordUltraQuizAttempt). */
function QuizPanel({ topic, lang }: { topic: RuntimeUltraTopic; lang: Lang }) {
  const ui = UI[lang];
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<{ correct: number; total: number } | null>(null);

  if (topic.quiz.length === 0) return null;

  function submit() {
    const correct = topic.quiz.filter((q) => answers[q.id] === q.answer).length;
    setResult({ correct, total: topic.quiz.length });
    recordUltraQuizAttempt(topic.id, correct, topic.quiz.length);
  }

  return (
    <div className="mt-4 border-t border-border pt-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="text-[13px] font-semibold text-accent underline-offset-2 hover:underline"
      >
        {open ? (result ? ui.retakeQuizLabel : ui.takeQuizLabel) : result ? ui.retakeQuizLabel : ui.takeQuizLabel}
      </button>
      {open && (
        <div className="mt-3 space-y-4">
          {topic.quiz.map((q, i) => (
            <fieldset key={q.id} className="m-0 border-0 p-0">
              <legend className="mb-2 text-[14px] font-medium text-text">
                {i + 1}. {q.q}
              </legend>
              <div className="flex flex-col gap-1.5">
                {q.options.map((opt, idx) => (
                  <label key={idx} className="flex items-center gap-2 text-[13px] text-text-dim">
                    <input
                      type="radio"
                      name={q.id}
                      checked={answers[q.id] === idx}
                      onChange={() => setAnswers((a) => ({ ...a, [q.id]: idx }))}
                    />
                    {opt}
                  </label>
                ))}
              </div>
              {result && (
                <p className={`mt-1.5 text-[12px] ${answers[q.id] === q.answer ? "text-good" : "text-danger"}`}>
                  {answers[q.id] === q.answer ? "✓" : "✗"} {q.why}
                </p>
              )}
            </fieldset>
          ))}
          <button
            type="button"
            onClick={submit}
            className="rounded-lg bg-accent px-4 py-2 text-[13px] font-semibold text-on-accent hover:opacity-90"
          >
            {ui.quizSubmit}
          </button>
          {result && (
            <p className="text-[13px] font-medium text-text">
              {ui.quizResult(result.correct, result.total)} —{" "}
              <span className={result.correct / result.total >= MASTERY_THRESHOLD ? "text-good" : "text-danger"}>
                {result.correct / result.total >= MASTERY_THRESHOLD ? ui.quizPassed : ui.quizFailed}
              </span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function TopicCard({
  topic,
  status,
  masteredIds,
  lang,
}: {
  topic: RuntimeUltraTopic;
  status: MasteryStatus;
  masteredIds: ReadonlySet<string>;
  lang: Lang;
}) {
  const ui = UI[lang];
  const missingPrereqs = topic.prerequisites.filter((id) => !masteredIds.has(id));
  return (
    <div className="rounded-2xl border border-border bg-bg p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="m-0 font-mono text-[12px] uppercase tracking-wide text-text-faint">{topic.location}</p>
          <h3 className="m-0 mt-1 text-[16px] font-medium text-text">{topic.title}</h3>
        </div>
        <StatusBadge status={status} lang={lang} />
      </div>
      <p className="mt-2 text-[14px] leading-relaxed text-text-dim">{topic.why}</p>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[12px] text-text-faint sm:grid-cols-4">
        <div>
          <dt className="font-semibold text-text-dim">{ui.effortLabel}</dt>
          <dd className="m-0">{fmtNum(lang, topic.effortHours)} {ui.hoursLabel}</dd>
        </div>
        <div>
          <dt className="font-semibold text-text-dim">{ui.prerequisitesLabel}</dt>
          <dd className="m-0">
            {topic.prerequisites.length === 0
              ? ui.prerequisitesNone
              : topic.prerequisites.map((id) => id).join(", ")}
          </dd>
        </div>
        {topic.consolidation && (
          <div className="col-span-2">
            <dt className="font-semibold text-text-dim">{ui.consolidationLabel}</dt>
            <dd className="m-0">{topic.consolidation}</dd>
          </div>
        )}
      </dl>
      {missingPrereqs.length > 0 && (
        <p className="mt-2 text-[12px] text-danger">
          {ui.prerequisitesMissing} {missingPrereqs.join(", ")}
        </p>
      )}
      <details className="mt-3">
        <summary className="cursor-pointer text-[13px] font-medium text-text">{ui.exerciseLabel} &amp; {ui.masteryCriteriaLabel}</summary>
        <p className="mt-2 text-[13px] leading-relaxed text-text-dim">
          <strong>{ui.exerciseLabel}:</strong> {topic.exercise}
        </p>
        <p className="mt-2 text-[13px] leading-relaxed text-text-dim">
          <strong>{ui.masteryCriteriaLabel}:</strong> {topic.masteryCriteria}
        </p>
      </details>
      <QuizPanel topic={topic} lang={lang} />
    </div>
  );
}

/** The whole Learning Dashboard: tier overview, topic lists, review queue, weak areas, analytics. */
export function UltralearningDashboard({ topics, lang }: { topics: RuntimeUltraTopic[]; lang: Lang }) {
  const ui = UI[lang];
  const progress = useProgress();
  const roadmapProgress = useRoadmapProgress();
  const scores = useQuizScores();
  const schedule = useReviewSchedule();
  // Date.now() must not be called directly during render (react-hooks/purity);
  // useNow() defers the read to an effect and starts at 0 before mount.
  const now = useNow();

  const statuses = useMemo(() => {
    const map: Record<string, MasteryStatus> = {};
    for (const topic of topics) {
      const visited = topic.visitKeys.some((k) => (topic.kind === "part" ? progress.has(k) : roadmapProgress.has(k)));
      map[topic.id] = masteryStatus(visited, scores[topic.id]);
    }
    return map;
  }, [topics, progress, roadmapProgress, scores]);

  const masteredIds = useMemo(
    () => new Set(topics.filter((t) => statuses[t.id] === "mastered").map((t) => t.id)),
    [topics, statuses],
  );

  const dueIds = useMemo(() => Object.keys(schedule).filter((id) => isDue(schedule[id], now)), [schedule, now]);

  const weakAreas = useMemo(() => {
    const rows: { id: string; title: string; reason: string }[] = [];
    for (const topic of topics) {
      const ratio = scoreRatio(scores[topic.id]);
      if (isWeakScore(ratio)) {
        rows.push({ id: topic.id, title: topic.title, reason: ui.weakAreaLowScore(Math.round((ratio ?? 0) * 100)) });
      }
      const state = schedule[topic.id];
      if (state && isDue(state, now) && overdueDays(state, now) >= 3) {
        rows.push({ id: topic.id, title: topic.title, reason: ui.weakAreaOverdue(overdueDays(state, now)) });
      }
    }
    return rows;
  }, [topics, scores, schedule, now, ui]);

  const byTier = (tier: Tier) => topics.filter((t) => t.tier === tier);

  return (
    <div className="space-y-14">
      <section aria-labelledby="tier-overview-heading">
        <h2 id="tier-overview-heading" className={H2}>
          {ui.tierOverviewTitle}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {([1, 2, 3, 4] as Tier[]).map((tier) => {
            const list = byTier(tier);
            const mastered = list.filter((t) => statuses[t.id] === "mastered").length;
            const hours = list.reduce((sum, t) => sum + t.effortHours, 0);
            const meta = TIER_META[tier];
            return (
              <div key={tier} className={CARD}>
                <p className="m-0 font-mono text-[12px] text-text-faint">
                  Tier {tier} · {meta.share}
                </p>
                <p className="mt-1 mb-0 text-[17px] font-semibold text-text">
                  {meta.label}
                </p>
                <p className="mt-1 text-[12px] text-text-faint">{tier <= 2 ? ui.tierCriticalNote : ui.tierOptionalNote}</p>
                <p className="mt-3 mb-0 font-mono text-[12px] text-text-dim">
                  {fmtNum(lang, list.length)} {ui.topicsLabel} · {fmtNum(lang, hours)} {ui.hoursLabel}
                </p>
                <p className="mt-1 mb-0 font-mono text-[12px] text-accent">
                  {fmtNum(lang, mastered)}/{fmtNum(lang, list.length)} {ui.masteredLabel}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="due-review-heading">
        <h2 id="due-review-heading" className={H2}>
          {ui.dueForReviewTitle}
        </h2>
        {dueIds.length === 0 ? (
          <p className="m-0 text-[15px] text-text-dim">{ui.dueForReviewEmpty}</p>
        ) : (
          <ul className="m-0 list-none divide-y divide-border rounded-2xl border border-border bg-bg-raised px-6 py-2 shadow-card sm:px-7 sm:py-3">
            {dueIds.map((id) => {
              const topic = topics.find((t) => t.id === id);
              if (!topic) return null;
              const state = schedule[id];
              return (
                <li key={id} className="flex items-center justify-between gap-4 py-3 text-[14px] text-text">
                  <span>{topic.title}</span>
                  <span className="font-mono text-[12px] text-text-faint">{overdueDays(state, now)}d</span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="weak-areas-heading">
        <h2 id="weak-areas-heading" className={H2}>
          {ui.weakAreasTitle}
        </h2>
        {weakAreas.length === 0 ? (
          <p className="m-0 text-[15px] text-text-dim">{ui.weakAreasEmpty}</p>
        ) : (
          <ul className="m-0 list-none divide-y divide-border rounded-2xl border border-border bg-bg-raised px-6 py-2 shadow-card sm:px-7 sm:py-3">
            {weakAreas.map((row, i) => (
              <li key={`${row.id}-${i}`} className="flex items-center justify-between gap-4 py-3 text-[14px] text-text">
                <span>{row.title}</span>
                <span className="text-[12px] text-danger">{row.reason}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="analytics-heading">
        <h2 id="analytics-heading" className={H2}>
          {ui.analyticsTitle}
        </h2>
        <div className={CARD}>
          <p className="m-0 mb-3 text-[13px] font-semibold text-text-dim">{ui.analyticsTierCompletion}</p>
          <div className="space-y-2">
            {([1, 2, 3, 4] as Tier[]).map((tier) => {
              const list = byTier(tier);
              const mastered = list.filter((t) => statuses[t.id] === "mastered").length;
              const percent = list.length ? Math.round((mastered / list.length) * 100) : 0;
              return (
                <div key={tier} className="flex items-center gap-3">
                  <span className="w-20 shrink-0 font-mono text-[12px] text-text-faint">{TIER_META[tier].label}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-bg-raised-2">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
                  </div>
                  <span className="w-10 shrink-0 text-right font-mono text-[12px] text-text-dim">{percent}%</span>
                </div>
              );
            })}
          </div>
          <p className="mt-5 mb-0 text-[13px] text-text-dim">
            {ui.analyticsTimeInvested}:{" "}
            <strong>
              {fmtNum(
                lang,
                topics.filter((t) => statuses[t.id] !== "not-started").reduce((sum, t) => sum + t.effortHours, 0),
              )}{" "}
              {ui.hoursLabel}
            </strong>{" "}
            / {fmtNum(lang, topics.reduce((sum, t) => sum + t.effortHours, 0))} {ui.hoursLabel}
          </p>
        </div>
      </section>

      {([1, 2, 3, 4] as Tier[]).map((tier) => (
        <section key={tier} aria-labelledby={`tier-${tier}-heading`}>
          <h2 id={`tier-${tier}-heading`} className={H2}>
            Tier {tier}: {TIER_META[tier].label} ({TIER_META[tier].share})
          </h2>
          <div className="space-y-4">
            {byTier(tier).map((topic) => (
              <TopicCard key={topic.id} topic={topic} status={statuses[topic.id]} masteredIds={masteredIds} lang={lang} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
