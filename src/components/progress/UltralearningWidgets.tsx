"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { RuntimeUltraTopic } from "@/lib/ultralearning-runtime";
import { TIER_META, ULTRA_TOPICS } from "@/data/ultralearning";
import type { Tier } from "@/data/ultralearning";
import { masteryStatus, scoreRatio, isWeakScore, MASTERY_THRESHOLD } from "@/lib/mastery";
import type { MasteryStatus } from "@/lib/mastery";
import { overdueDays, isDue } from "@/lib/spaced-repetition";
import { UI, fmtNum } from "@/lib/i18n";
import { formatDuration, lessonHref } from "@/lib/roadmap-schema";
import { topicPriority, recommendNext } from "@/lib/priority";
import { LEARNING_GUIDES } from "@/data/ultralearning-guides";
import type { LearningGuide } from "@/data/ultralearning-guides";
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
 * The current time, kept fresh without calling `Date.now()` during render
 * (react-hooks/purity forbids that). It updates right away when the
 * spaced-repetition schedule or a quiz score changes — e.g. right after
 * mastering a topic, so the due-for-review list never needs a reload — and
 * on a slow poll as a safety net for days passing while the tab stays open.
 */
function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const tick = () => setNow(Date.now());
    window.addEventListener("spaced-repetition-change", tick);
    window.addEventListener("quiz-scores-change", tick);
    const id = setInterval(tick, 60_000);
    return () => {
      window.removeEventListener("spaced-repetition-change", tick);
      window.removeEventListener("quiz-scores-change", tick);
      clearInterval(id);
    };
  }, []);
  return now;
}

/** "Tier 2" in English, "টায়ার ২" in Bangla. */
function tierWord(lang: Lang, tier: number): string {
  return lang === "bn" ? `টায়ার ${fmtNum(lang, tier)}` : `Tier ${tier}`;
}

/** A share such as "~20%", with the digits of `lang`. */
function tierShare(lang: Lang, share: string): string {
  return lang === "bn" ? share.replace(/\d+/g, (digits) => fmtNum(lang, Number(digits))) : share;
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

/** The nine-step guide of a Tier 1 topic. Recall answers stay hidden until the learner opens them. */
function GuidePanel({ topicId, guide, lang }: { topicId: string; guide: LearningGuide; lang: Lang }) {
  const ui = UI[lang];
  const H = "m-0 mt-3 font-mono text-[12px] uppercase tracking-[0.06em] text-text-faint";
  const P = "m-0 mt-1 text-[13px] leading-relaxed text-text-dim";
  const levels = [
    ["basic", ui.drillBasic],
    ["intermediate", ui.drillIntermediate],
    ["advanced", ui.drillAdvanced],
  ] as const;
  return (
    <details className="mt-2" data-guide={topicId}>
      <summary className="cursor-pointer text-[13px] font-medium text-text">{ui.guideLabel}</summary>
      <p className={H}>{ui.guideStep1}</p>
      <p className={P}>{guide.whatIsIt}</p>
      <p className={H}>{ui.guideStep2}</p>
      <p className={P}>{guide.whyQaCares}</p>
      <p className={H}>{ui.guideAnalogy}</p>
      <p className={P}>{guide.analogy}</p>
      <p className={H}>{ui.guideStep3}</p>
      <ul className="m-0 mt-1 list-disc pl-4 text-[13px] leading-relaxed text-text-dim">
        {guide.twentyPercent.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className={H}>{ui.guideStep4}</p>
      <p className={P}>{guide.technical.explanation}</p>
      <pre tabIndex={0} className="mt-2 overflow-x-auto rounded-lg border border-border bg-bg-raised p-3 text-[12px] leading-snug text-text-dim">{guide.technical.diagram}</pre>
      <p className="m-0 mt-2 font-mono text-[12px] text-text-faint">{guide.technical.code.language}</p>
      <pre tabIndex={0} className="mt-1 overflow-x-auto rounded-lg border border-border bg-bg-raised p-3 text-[12px] leading-snug text-text-dim"><code>{guide.technical.code.code}</code></pre>
      {guide.technical.code.note && <p className={P}>{guide.technical.code.note}</p>}
      <p className={H}>{ui.guideStep5}</p>
      <p className={P}>{guide.directApplication}</p>
      <p className={H}>{ui.guideStep6}</p>
      <ol className="m-0 mt-1 list-decimal pl-4 text-[13px] leading-relaxed text-text-dim">
        {levels.map(([key, label]) => (
          <li key={key}>
            <strong>{label}:</strong> {guide.drills[key].task}{" "}
            <span className="text-text-faint">{ui.doneWhenLabel}: {guide.drills[key].successCheck}</span>
          </li>
        ))}
      </ol>
      <p className={H}>{ui.guideStep7}</p>
      <ol className="m-0 mt-1 list-decimal pl-4 text-[13px] leading-relaxed text-text-dim">
        {guide.recall.map((r) => (
          <li key={r.q}>
            {r.q}
            <details className="mt-0.5">
              <summary className="cursor-pointer text-[12px] text-accent">{ui.guideShowAnswer}</summary>
              <span className="text-text-faint">{r.a}</span>
            </details>
          </li>
        ))}
      </ol>
      <p className={H}>{ui.guideStep8}</p>
      <p className={P}>{guide.masteryTest.problem}</p>
      <ul className="m-0 mt-1 list-disc pl-4 text-[13px] leading-relaxed text-text-dim">
        {guide.masteryTest.passCriteria.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <p className={H}>{ui.guideStep9}</p>
      <p className={P}>{guide.realWorld}</p>
      <p className={H}>{ui.guideSources}</p>
      <ul className="m-0 mt-1 list-disc pl-4 text-[13px] leading-relaxed text-text-dim">
        {guide.sources.map((src) => (
          <li key={src.url}>
            <a href={src.url} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-2">{src.title}</a>
            <span className="text-text-faint"> — {src.claim}</span>
          </li>
        ))}
      </ul>
      <p className="m-0 mt-2 text-[12px] text-text-faint">{ui.guideVerifiedOn} {guide.verifiedOn}. {ui.guideEnglishOnly}</p>
    </details>
  );
}

/**
 * The lesson-level 80/20 path of a lesson-phase topic: the lessons to read first (Tier 1 and 2) or to begin
 * with when a task needs the topic (Tier 3 and 4), and the groups of lessons to put off, with the hours saved.
 * Lessons keep their pages; the links go to them.
 */
function PathPanel({ topic, lang }: { topic: RuntimeUltraTopic; lang: Lang }) {
  const ui = UI[lang];
  const path = topic.path;
  if (!path) return null;
  const fmt = (n: number) => fmtNum(lang, n);
  const phase = { folder: topic.id };
  const title =
    path.role === "essential" ? ui.pathEssentialTitle : topic.tier === 3 ? ui.pathStarterTitle3 : ui.pathStarterTitle4;
  return (
    <details className="mt-3" data-path={topic.id}>
      <summary className="cursor-pointer text-[13px] font-medium text-text">
        {title}:{" "}
        {ui.pathSummary(
          path.picks.length,
          path.totalLessons,
          formatDuration(path.pickMinutes, lang, fmt),
          formatDuration(path.totalMinutes, lang, fmt),
        )}
      </summary>
      <ol className="m-0 mt-2 list-none space-y-2 p-0">
        {path.picks.map((pick) => (
          <li key={pick.n} className="text-[13px] leading-relaxed text-text-dim">
            <span className="mr-2 font-mono text-[12px] text-text-faint">{String(pick.n).padStart(2, "0")}</span>
            <Link
              href={lessonHref(phase, pick, lang)}
              prefetch={false}
              className="font-medium text-accent no-underline hover:underline"
            >
              {pick.title}
            </Link>
            <span className="text-text-faint"> · {formatDuration(pick.minutes, lang, fmt)}</span>
            <span className="block text-text-faint">{pick.why}</span>
          </li>
        ))}
      </ol>
      {path.role === "essential" && path.restLessonCount > 0 && (
        <p className="m-0 mt-3 text-[13px] leading-relaxed text-text-dim" data-path-optional={topic.id}>
          {ui.pathOptional(path.restLessonCount, formatDuration(path.restMinutes, lang, fmt))}
        </p>
      )}
      {path.skips.length > 0 && (
        <>
          <p className="m-0 mt-3 font-mono text-[12px] uppercase tracking-[0.06em] text-text-faint">{ui.pathSkipTitle}</p>
          <ul className="m-0 mt-1 list-disc pl-4 text-[13px] leading-relaxed text-text-dim">
            {path.skips.map((group) => (
              <li key={group.from}>
                <strong className="text-text">
                  {ui.pathSkipItem(group.from, group.to, group.count, formatDuration(group.minutes, lang, fmt))}
                </strong>{" "}
                {group.reason}
              </li>
            ))}
          </ul>
          <p className="m-0 mt-1 text-[12px] text-text-faint">{ui.pathNothingDeleted}</p>
        </>
      )}
    </details>
  );
}

function TopicCard({
  topic,
  status,
  masteredIds,
  topicsById,
  lang,
}: {
  topic: RuntimeUltraTopic;
  status: MasteryStatus;
  masteredIds: ReadonlySet<string>;
  topicsById: ReadonlyMap<string, RuntimeUltraTopic>;
  lang: Lang;
}) {
  const ui = UI[lang];
  const missingPrereqs = topic.prerequisites.filter((id) => !masteredIds.has(id));
  // The link is at least 24 px tall (WCAG 2.5.8). These links sit in rows of
  // small text, so the padding is on the link, not on the row.
  const prereqLink = (id: string) => (
    <a key={id} href={`#topic-${id}`} className="inline-block py-1 text-accent no-underline hover:underline">
      {topicsById.get(id)?.title ?? id}
    </a>
  );
  return (
    <div id={`topic-${topic.id}`} className="scroll-mt-20 rounded-2xl border border-border bg-bg p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="m-0 font-mono text-[12px] uppercase tracking-[0.06em] text-text-faint">{topic.location}</p>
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
          <dd className="m-0 flex flex-wrap gap-x-1.5">
            {topic.prerequisites.length === 0
              ? ui.prerequisitesNone
              : topic.prerequisites.map((id, i) => (
                  <span key={id}>
                    {prereqLink(id)}
                    {i < topic.prerequisites.length - 1 ? "," : ""}
                  </span>
                ))}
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
        <p className="mt-2 flex flex-wrap gap-x-1.5 text-[12px] text-danger">
          <span>{ui.prerequisitesMissing}</span>
          {missingPrereqs.map((id, i) => (
            <span key={id}>
              {prereqLink(id)}
              {i < missingPrereqs.length - 1 ? "," : ""}
            </span>
          ))}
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
      <PathPanel topic={topic} lang={lang} />
      {(() => {
        const p = topicPriority(topic, ULTRA_TOPICS);
        const pr = topic.priority;
        const guide = LEARNING_GUIDES[topic.id];
        return (
          <>
            <div className="mt-3 text-[12px] leading-relaxed text-text-faint" data-priority={Math.round(p.score)}>
              <p className="m-0">
                <strong className="text-text-dim">{ui.priorityLabel}:</strong> {fmtNum(lang, Math.round(p.score))} {ui.priorityOutOf} ·{" "}
                {fmtNum(lang, Math.round(p.learningEfficiency * 10) / 10)} {ui.perHourLabel}
              </p>
              <details className="mt-1" data-priority-details={topic.id}>
                <summary className="cursor-pointer text-[13px] font-medium text-text">{ui.priorityDetailsLabel}</summary>
                <table className="mt-2 w-full border-collapse text-left">
                  <thead>
                    <tr className="text-text-dim">
                      <th className="py-1 pr-2 font-semibold">{ui.priorityFactorCol}</th>
                      <th className="py-1 pr-2 font-semibold">{ui.priorityRatingCol}</th>
                      <th className="py-1 pr-2 font-semibold">{ui.priorityWeightCol}</th>
                      <th className="py-1 font-semibold">{ui.priorityPointsCol}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.breakdown.map((b) => (
                      <tr key={b.factor} className="align-top">
                        <td className="py-1 pr-2">{ui.priorityFactorNames[b.factor]}</td>
                        <td className="py-1 pr-2">{fmtNum(lang, b.rating)}</td>
                        <td className="py-1 pr-2">{fmtNum(lang, Math.round(b.weight * 100))}%</td>
                        <td className="py-1">{fmtNum(lang, Math.round(b.points * 10) / 10)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <ul className="m-0 mt-2 list-disc pl-4">
                  {(["relevance", "frequency", "impact"] as const).map((k) => (
                    <li key={k}>
                      <strong className="text-text-dim">{ui.priorityFactorNames[k]}:</strong> {pr.rationale[k]}
                    </li>
                  ))}
                  <li>
                    <strong className="text-text-dim">{ui.priorityFactorNames.dependency}:</strong> {ui.priorityDependencyHint}
                  </li>
                  <li>
                    <strong className="text-text-dim">{ui.difficultyLabel}:</strong> {fmtNum(lang, pr.difficulty)}/{fmtNum(lang, 5)}.{" "}
                    {pr.rationale.difficulty}
                  </li>
                  {topic.tierNote && (
                    <li>
                      <strong className="text-text-dim">{ui.tierNoteLabel}:</strong> {topic.tierNote}
                    </li>
                  )}
                </ul>
              </details>
              <p className="m-0 mt-1">{ui.priorityNote}</p>
            </div>
            {guide && <GuidePanel topicId={topic.id} guide={guide} lang={lang} />}
          </>
        );
      })()}
      <QuizPanel topic={topic} lang={lang} />
    </div>
  );
}

type SortKey = "priority" | "tier" | "effort" | "efficiency";

const SORT_COMPARATORS: Record<SortKey, (a: RuntimeUltraTopic, b: RuntimeUltraTopic) => number> = {
  priority: (a, b) => topicPriority(b, ULTRA_TOPICS).score - topicPriority(a, ULTRA_TOPICS).score,
  tier: (a, b) => a.tier - b.tier || topicPriority(b, ULTRA_TOPICS).score - topicPriority(a, ULTRA_TOPICS).score,
  effort: (a, b) => a.effortHours - b.effortHours,
  efficiency: (a, b) => topicPriority(b, ULTRA_TOPICS).learningEfficiency - topicPriority(a, ULTRA_TOPICS).learningEfficiency,
};

/** The whole Learning Dashboard: tier overview, topic lists, review queue, weak areas, analytics. */
export function UltralearningDashboard({ topics, lang }: { topics: RuntimeUltraTopic[]; lang: Lang }) {
  const ui = UI[lang];
  const progress = useProgress();
  const roadmapProgress = useRoadmapProgress();
  const scores = useQuizScores();
  const schedule = useReviewSchedule();
  const now = useNow();
  const [sort, setSort] = useState<SortKey>("priority");

  const topicsById = useMemo(() => new Map(topics.map((t) => [t.id, t])), [topics]);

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

  const startHere = useMemo(() => recommendNext(topics, masteredIds, 3), [topics, masteredIds]);

  const anyStarted = topics.some((t) => statuses[t.id] !== "not-started");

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

  const byTier = (tier: Tier) => topics.filter((t) => t.tier === tier).sort(SORT_COMPARATORS[sort]);

  return (
    <div className="space-y-14">
      <section aria-labelledby="start-here-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <h2 id="start-here-heading" className={H2 + " mb-0"}>
            {ui.startHereTitle}
          </h2>
          <label className="flex items-center gap-2 text-[13px] text-text-dim">
            {ui.sortLabel}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="rounded-lg border border-border-strong bg-bg-raised px-2.5 py-1.5 text-[13px] text-text"
            >
              <option value="priority">{ui.sortPriority}</option>
              <option value="tier">{ui.sortTier}</option>
              <option value="effort">{ui.sortEffort}</option>
              <option value="efficiency">{ui.sortEfficiency}</option>
            </select>
          </label>
        </div>
        <p className="mb-4 mt-0 text-[14px] text-text-dim">{ui.startHereIntro}</p>
        {startHere.length === 0 ? (
          <p className="m-0 text-[15px] text-text-dim">{ui.startHereEmpty}</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {startHere.map((topic) => {
              const metPrereqs = topic.prerequisites.map((id) => topicsById.get(id)?.title ?? id);
              const reason = metPrereqs.length === 0 ? ui.startHereReasonRoot : ui.startHereReasonUnlocked(metPrereqs.join(", "));
              return (
                <a
                  key={topic.id}
                  href={`#topic-${topic.id}`}
                  className={CARD + " block no-underline transition-colors hover:border-accent"}
                >
                  <p className="m-0 font-mono text-[12px] uppercase tracking-[0.06em] text-text-faint">{tierWord(lang, topic.tier)}</p>
                  <p className="m-0 mt-1 text-[15px] font-medium text-text">{topic.title}</p>
                  <p className="m-0 mt-2 text-[12px] leading-relaxed text-text-dim">{reason}</p>
                  <p className="m-0 mt-3 text-[12px] font-semibold text-accent">{ui.startHereGoTo}</p>
                </a>
              );
            })}
          </div>
        )}
      </section>

      <section aria-labelledby="tier-overview-heading">
        <h2 id="tier-overview-heading" className={H2}>
          {ui.tierOverviewTitle}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {([1, 2, 3, 4] as Tier[]).map((tier) => {
            const list = byTier(tier);
            const mastered = list.filter((t) => statuses[t.id] === "mastered").length;
            const hours = list.reduce((sum, t) => sum + t.effortHours, 0);
            const meta = TIER_META[tier];
            return (
              <div key={tier} className={CARD}>
                <p className="m-0 font-mono text-[12px] text-text-faint">
                  {tierWord(lang, tier)} · {tierShare(lang, meta.share)}
                </p>
                <p className="mt-1 mb-0 text-[17px] font-semibold text-text">
                  {ui.tierNames[tier]}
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
              const days = overdueDays(state, now);
              return (
                <li key={id} className="flex items-center justify-between gap-4 py-3 text-[14px] text-text">
                  <a href={`#topic-${topic.id}`} className="text-text no-underline hover:text-accent">
                    {topic.title}
                  </a>
                  <span className="font-mono text-[12px] text-text-faint">
                    {days === 0 ? ui.dueTodayLabel : ui.dueOverdueLabel(days)}
                  </span>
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
          <p className="m-0 text-[15px] text-text-dim">{anyStarted ? ui.weakAreasEmpty : ui.weakAreasNotStarted}</p>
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
          <p className="mt-1 mb-0 text-[12px] text-text-faint">{ui.analyticsTimeInvestedNote}</p>
        </div>
      </section>

      {([1, 2, 3, 4] as Tier[]).map((tier) => (
        <section key={tier} aria-labelledby={`tier-${tier}-heading`}>
          <h2 id={`tier-${tier}-heading`} className={H2}>
            {tierWord(lang, tier)}: {ui.tierNames[tier]} ({tierShare(lang, TIER_META[tier].share)})
          </h2>
          <div className="space-y-4">
            {byTier(tier).map((topic) => (
              <TopicCard
                key={topic.id}
                topic={topic}
                status={statuses[topic.id]}
                masteredIds={masteredIds}
                topicsById={topicsById}
                lang={lang}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
