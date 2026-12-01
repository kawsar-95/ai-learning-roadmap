// A transparent priority score for every Ultralearning topic. Pure TypeScript.
//
// score = 100 * (sum of weight * rating - 1) / 4, over four factors rated 1-5:
//   relevance  how close the topic is to the target learner's work (an AI-ready QA/SDET)
//   frequency  how often that learner will use it
//   impact     how much it improves the learner's results
//   dependency COMPUTED from the prerequisite graph: how many topics need this one, directly or not
//
// Difficulty is NOT a factor. A hard topic is not a more important topic. Difficulty only
// shows how much effort a topic costs. `learningEfficiency` is score per study hour.

import type { UltraTopic } from "../data/ultralearning.ts";

export type PriorityFactor = "relevance" | "frequency" | "impact" | "dependency";

export const PRIORITY_WEIGHTS: Record<PriorityFactor, number> = {
  relevance: 0.3,
  frequency: 0.2,
  impact: 0.3,
  dependency: 0.2,
};

const FACTORS = Object.keys(PRIORITY_WEIGHTS) as PriorityFactor[];

export type PriorityFactors = Record<PriorityFactor, number> & { difficulty?: number };

export type PriorityBreakdown = { factor: PriorityFactor; rating: number; weight: number; points: number };

export type TopicPriorityResult = {
  score: number;
  dependency: number;
  breakdown: PriorityBreakdown[];
  learningEfficiency: number;
};

type Node = Pick<UltraTopic, "id" | "prerequisites">;

/** 0-100 from 1-5 ratings. Ignores difficulty. */
export function priorityScore(f: PriorityFactors): number {
  let sum = 0;
  for (const k of FACTORS) sum += PRIORITY_WEIGHTS[k] * f[k];
  return ((sum - 1) / 4) * 100;
}

/** Ids of all topics that need `id`, directly or through other prerequisites. */
export function transitiveDependents(id: string, topics: readonly Node[]): string[] {
  const found = new Set<string>();
  const queue = [id];
  while (queue.length) {
    const cur = queue.pop()!;
    for (const t of topics) {
      if (t.id !== id && t.prerequisites.includes(cur) && !found.has(t.id)) {
        found.add(t.id);
        queue.push(t.id);
      }
    }
  }
  return [...found];
}

/** 1-5 from the number of transitive dependents: 0 -> 1, 1-2 -> 2, 3-5 -> 3, 6-10 -> 4, 11+ -> 5. */
export function dependencyRating(id: string, topics: readonly Node[]): number {
  const n = transitiveDependents(id, topics).length;
  if (n === 0) return 1;
  if (n <= 2) return 2;
  if (n <= 5) return 3;
  if (n <= 10) return 4;
  return 5;
}

export function topicPriority(topic: UltraTopic, all: readonly UltraTopic[]): TopicPriorityResult {
  const p = topic.priority;
  const dependency = dependencyRating(topic.id, all);
  const ratings: Record<PriorityFactor, number> = {
    relevance: p.relevance,
    frequency: p.frequency,
    impact: p.impact,
    dependency,
  };
  const score = priorityScore(ratings);
  const breakdown = FACTORS.map((factor) => ({
    factor,
    rating: ratings[factor],
    weight: PRIORITY_WEIGHTS[factor],
    points: (PRIORITY_WEIGHTS[factor] * (ratings[factor] - 1) * 100) / 4,
  }));
  return { score, dependency, breakdown, learningEfficiency: score / topic.effortHours };
}

/** Topics to study next: not mastered, all prerequisites mastered, best score first. */
export function recommendNext(topics: readonly UltraTopic[], masteredIds: ReadonlySet<string>, limit = 3): UltraTopic[] {
  return topics
    .filter((t) => !masteredIds.has(t.id) && t.prerequisites.every((p) => masteredIds.has(p)))
    .map((t) => ({ t, s: topicPriority(t, topics).score }))
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.t);
}
