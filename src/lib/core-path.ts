// The lesson-level 80/20 path: joins the picks in src/data/ultralearning-core.ts to the real lessons in
// src/data/roadmap-lessons.json. Pure TypeScript, no React and no server imports, so client components
// and `node --test` can use it.
//
// A pick or a skip range that points at a lesson which does not exist throws. That way `next build`
// fails, as it does for a bad roadmap file, instead of the dashboard showing a dead link.

import { PHASE_PATHS } from "../data/ultralearning-core.ts";
import type { PhasePath } from "../data/ultralearning-core.ts";

export type PathLesson = { n: number; dir: string; title: string; minutes: number };
export type PathPhase = { folder: string; lessons: readonly PathLesson[] };

/** `essential` for Tier 1 and 2 (read these first); `starter` for Tier 3 and 4 (begin here if a task needs the topic). */
export type PathRole = "essential" | "starter";

export type ResolvedPick = PathLesson & { why: string };
export type ResolvedSkip = { from: number; to: number; count: number; minutes: number; reason: string };

export type ResolvedPath = {
  role: PathRole;
  picks: ResolvedPick[];
  pickMinutes: number;
  skips: ResolvedSkip[];
  skipMinutes: number;
  skipLessonCount: number;
  /** Lessons that are neither a pick nor in a put-off range: extra depth for a Tier 1 or Tier 2 phase. */
  restLessonCount: number;
  restMinutes: number;
  totalLessons: number;
  totalMinutes: number;
};

export function pathRole(tier: 1 | 2 | 3 | 4): PathRole {
  return tier <= 2 ? "essential" : "starter";
}

/** The path data of a phase folder, or undefined when the phase has none. */
export function getPhasePath(folder: string): PhasePath | undefined {
  return PHASE_PATHS[folder];
}

/**
 * The path of one phase with titles and minutes filled in from its lessons. Returns null when the phase has
 * no picks. Throws on a lesson number that does not exist, a repeated pick, or a skip range that holds no
 * lesson or overlaps a pick.
 */
export function resolvePhasePath(phase: PathPhase, tier: 1 | 2 | 3 | 4): ResolvedPath | null {
  const data = PHASE_PATHS[phase.folder];
  if (!data) return null;
  const byN = new Map(phase.lessons.map((lesson) => [lesson.n, lesson]));

  const seen = new Set<number>();
  const picks: ResolvedPick[] = data.core.map((pick) => {
    const lesson = byN.get(pick.n);
    if (!lesson) throw new Error(`ultralearning-core: ${phase.folder} has no lesson ${pick.n}`);
    if (seen.has(pick.n)) throw new Error(`ultralearning-core: ${phase.folder} picks lesson ${pick.n} twice`);
    seen.add(pick.n);
    return { ...lesson, why: pick.why };
  });

  const skips: ResolvedSkip[] = data.skip.map((group) => {
    if (group.from > group.to) throw new Error(`ultralearning-core: ${phase.folder} skip ${group.from}-${group.to} is backwards`);
    const inside = phase.lessons.filter((lesson) => lesson.n >= group.from && lesson.n <= group.to);
    if (inside.length === 0) throw new Error(`ultralearning-core: ${phase.folder} skip ${group.from}-${group.to} holds no lesson`);
    const clash = inside.find((lesson) => seen.has(lesson.n));
    if (clash) throw new Error(`ultralearning-core: ${phase.folder} lesson ${clash.n} is both a pick and in a skip range`);
    return {
      from: group.from,
      to: group.to,
      count: inside.length,
      minutes: inside.reduce((sum, lesson) => sum + lesson.minutes, 0),
      reason: group.reason,
    };
  });

  // Two skip ranges must not share a lesson either.
  const claimed = new Set<number>();
  for (const group of data.skip) {
    for (const lesson of phase.lessons) {
      if (lesson.n < group.from || lesson.n > group.to) continue;
      if (claimed.has(lesson.n)) throw new Error(`ultralearning-core: ${phase.folder} lesson ${lesson.n} is in two skip ranges`);
      claimed.add(lesson.n);
    }
  }

  const rest = phase.lessons.filter((lesson) => !seen.has(lesson.n) && !claimed.has(lesson.n));

  return {
    role: pathRole(tier),
    picks: picks.sort((a, b) => a.n - b.n),
    pickMinutes: picks.reduce((sum, pick) => sum + pick.minutes, 0),
    skips: skips.sort((a, b) => a.from - b.from),
    skipMinutes: skips.reduce((sum, group) => sum + group.minutes, 0),
    skipLessonCount: skips.reduce((sum, group) => sum + group.count, 0),
    restLessonCount: rest.length,
    restMinutes: rest.reduce((sum, lesson) => sum + lesson.minutes, 0),
    totalLessons: phase.lessons.length,
    totalMinutes: phase.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0),
  };
}

/** What one lesson is on the path: a pick, put off, or neither. */
export type LessonRole = "core" | "skip" | null;

export function lessonRole(folder: string, n: number): LessonRole {
  const data = PHASE_PATHS[folder];
  if (!data) return null;
  if (data.core.some((pick) => pick.n === n)) return "core";
  if (data.skip.some((group) => n >= group.from && n <= group.to)) return "skip";
  return null;
}
