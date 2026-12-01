// Server-only: builds the Ultralearning topic list with real visit-tracking
// keys attached, by joining ULTRA_TOPICS (src/data/ultralearning.ts) with the
// existing content models (TOPICS for Parts, PHASES for lesson phases). Never
// import this from a "use client" file; pass the result down as props.

import { ULTRA_TOPICS } from "@/data/ultralearning";
import type { UltraTopic } from "@/data/ultralearning";
import { TOPICS } from "@/lib/topics";
import { PHASES } from "@/lib/roadmap";
import { progressKey } from "@/lib/progress";
import { lessonKey } from "@/lib/roadmap-schema";
import { resolvePhasePath } from "@/lib/core-path";
import type { ResolvedPath } from "@/lib/core-path";

/**
 * An Ultralearning topic plus the progress keys that mark it "visited" in the existing stores, and (for a
 * lesson phase) the lesson-level 80/20 path: the essential lessons and what to put off.
 */
export type RuntimeUltraTopic = UltraTopic & { visitKeys: string[]; path: ResolvedPath | null };

export function buildRuntimeUltraTopics(): RuntimeUltraTopic[] {
  return ULTRA_TOPICS.map((topic) => {
    if (topic.kind === "part") {
      const part = TOPICS.find((t) => t.slug === topic.id);
      const visitKeys = part ? part.sections.map((s) => progressKey(part.slug, s.id)) : [];
      return { ...topic, visitKeys, path: null };
    }
    const phase = PHASES.find((p) => p.folder === topic.id);
    const visitKeys = phase ? phase.lessons.map((lesson) => lessonKey(phase.phase, lesson.n)) : [];
    return { ...topic, visitKeys, path: phase ? resolvePhasePath(phase, topic.tier) : null };
  });
}
