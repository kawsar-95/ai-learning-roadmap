# Implementation and regression report: the 80/20 learning system

Snapshot of 2026-12-02. Both repos have a branch `feat/ultralearning-system`. Nothing is pushed.

- Testing guide: `/ultralearning/`. Source: `lib/ultralearning/`, `components/ultralearning/`. Branch base: `fix/iso-links-and-reference-look`.
- Roadmap: `/dashboard/learning/`, `/bn/dashboard/learning/` and a path switch on `/roadmap/`. Source: `src/data/ultralearning*.ts`, `src/lib/{priority,spaced-repetition,mastery,core-path}.ts`. Branch base: `main`.
- Plans for each app: `docs/ultralearning-roadmap.md` (in git). Audits, the overlap report and this report: `docs/learning-system/` (in git).

## 1. What each app has now

| Need | Testing guide | Roadmap |
|---|---|---|
| Topics and tiers 1 to 4 | 23 topics: 5 / 7 / 8 / 3 | 38 topics: 7 / 12 / 12 / 7 |
| Study effort by tier (hours) | 98 / 81 / 88 / 55 (total 322) | 56 / 100 / 120 / 73 (total 349) |
| Priority score, with a written reason for each rating | Yes. Relevance 30%, frequency 20%, impact 30%, dependency 20% | Same formula |
| Difficulty kept out of the score | Yes. It has its own rating | Yes |
| Dependency order and a "Start here" list | Yes. Prerequisites decide what is ready | Yes |
| Nine-step guide, with drills at 3 levels | 5 Tier 1 topics | 7 Tier 1 topics |
| Active-recall questions in each guide | 5 for each topic. Answers stay hidden | Same |
| Mastery quiz, with a reason and a source file for each question | 12 topics, 65 questions | 19 topics, 89 questions |
| Mastery bar | 80%, enforced by the engine | 80% |
| Spaced review | Same day, 1, 3, 7, 30 days. An early pass changes nothing | Same, through `applyReviewAttempt` |
| Weak areas, due list, analytics | Yes | Yes |
| Where to start inside a topic | "Pages to read first" on each of the 12 essential topics: 96 of 329 pages, about 14.9 h of 51.3 h of reading | "Essential lessons" on each of the 20 phases. The 9 essential phases have 259 lessons: 82 are essential (88.7 h of 305.3 h), 137 are put off by name with a reason (175.7 h), and 40 are extra depth (40.9 h) |
| English and Bangla, offline, themes, saved progress | Kept | Kept |

Nothing is deleted in either app. A page or lesson that is not on the path keeps its link.

## 2. Problems found by testing, and the fixes

| Problem | Before | After |
|---|---|---|
| A learner could master a quiz with no knowledge: "pick the longest option" | 18 of 19 roadmap quizzes and 10 of 12 guide quizzes mastered in the real UI | 0 of 19 and 0 of 12 mastered. Best scores: 50% (roadmap) and 40% (guide) |
| The correct option was the longest | 92% of guide questions in the first version, then 23 of 65 after the first rewrite | 11 of 65. The longest-option strategy scores 20% |
| Correct answers sat in one position | 82% were option B in the guide | A / B / C / D: 16 / 16 / 17 / 16 |
| Cramming moved the review ladder | 10 quick passes reached the 30-day stage | 6 passes in a row reach stage 1 only (next review in 1 day), in all 19 roadmap and 12 guide topics |
| The cards said 80% but the guide engine passed at 70% | Mismatch | One constant, 80, in the engine |
| The roadmap listed 542 lessons with equal weight | No lesson-level guidance | Each phase lists its essential lessons, its put-off groups and its extra-depth lessons. The three groups add up to the whole phase |
| Learner text said "the mission" | Present | Now names the target skills |

Four acceptance tests in each repo hold these fixes: `quiz-integrity`, `spaced-repetition-gating`, `priority-score`, `learning-guide`. The roadmap also has `core-path` and `ultralearning-inventory`. The guide also has `core-pages` and `ultralearning-inventory`.

## 3. Duplicate and unneeded content (links kept, nothing deleted)

The full tables are in `overlap-report.md` and in sections 3 and 4 of each audit. The main points:

- **Measured overlap.** 855 documents (542 roadmap lessons and 313 guide pages) were compared. 601 pairs score 0.30 or more. 123 score 0.40 or more. 36 of those change your study path, because at least one page is core.
- **Testing guide.** Several AI modules explain the agent loop, guardrails, observability and evals more than once. Playwright appears on five core pages, and two pairs of them repeat each other (overlap 0.68 and 0.42). The report says which page to read first and which to skim.
- **Roadmap.** MCP is taught in `11-llm-engineering` #14 and again in `13-tools-and-protocols`. The path keeps the Tools and Protocols lessons. OpenTelemetry GenAI, A2A and speculative decoding are each taught in two places or more.
- **Same title, different text.** Pairs such as "Context Engineering" and "Structured Outputs" appear in both apps. Most score below 0.30, so they are not duplicates.
- **Far from your goals.** Binary reverse engineering (32.4 h), product discovery (9.2 h), self-improving agent research (7.0 h) and the full capstone phase (627.0 h, Tier 3). The path puts them off and says when to come back.

## 4. Gaps, and how the two apps fit together

- The roadmap has no Playwright, no API test tooling, no Agent Skills and no Claude Code hooks. The testing guide covers these (`automate`, `extend`, `agentic-qa`, `sdet`).
- The audit found nine content gaps in the testing guide. Nine new Agentic QA lessons close them (the audit's gap 10, quizzes, is closed by the quiz system itself). Commit `fb07c1b`: API and contract testing, accessibility and visual testing, flaky tests and suite health, testing your own Claude setup, securing a coding agent. Commit `1c9a5a3`: debugging an agent with traces, mobile app testing (Maestro first, Appium second), testing agent memory, and a map from testing job to tool. The guide has 43 tutorial pages and 329 content pages now.
- Suggested order: testing guide Tier 1 (`foundations` → `extend` → `agentic-qa` → `automate` → `harness` → `ai-ml-testing`), with roadmap Tier 1 (`llm-fundamentals` → `11-llm-engineering` → `13-tools-and-protocols` → `evaluation-engineering`) as the theory behind it. The prerequisite list of each topic gives the exact order.

## 5. Evidence

All commands ran on Node 24, the version of the CI workflow.

| Check | Roadmap | Testing guide |
|---|---|---|
| `npm test` | 322 of 322 pass (before: 274) | 3182 of 3182 pass (before: 3135; the count includes the tests for the nine new lessons) |
| `npx tsc --noEmit` | Exit 0, no output | Exit 0, no output |
| `npm run lint` | Exit 0, no warning | The repo has no lint script |
| `npm run build` | Exit 0 | Exit 0 |
| Build with the GitHub Pages base path | Exit 0. 0 of 1692 internal links on 4 pages lack the prefix | Exit 0. 139 of 139 path links carry the prefix |
| Clean `npm ci --no-audit` of the final commit, then test, lint, build | Next 16.4.3 (the lockfile). Tests 322 of 322. Lint exit 0. When an AI agent runs the build, the first run stops with a Next.js advisory notice (exit 1) and the second run passes. The GitHub Actions build of `main` passed on 16.4.3 (see section 6) | Next 16.4.6. Tests 3182 of 3182. Build exit 0 |
| Package files compared with the base branch | No change | No change |
| Pushed to a remote | No | No |

Real-browser checks (Chrome, fresh profile, the static `out/` served from localhost, no console error on any page):

| Check | Roadmap | Testing guide |
|---|---|---|
| Page structure | 38 topic cards, 20 path panels, 7 guides | 23 topic cards, 12 "pages to read first" cards, 5 guides, 12 quizzes |
| Zero-knowledge exploit: pick the longest option in every quiz | Best score 50%. No topic mastered. No review scheduled | Best score 40%. No topic mastered |
| Answer key in every quiz | 89 of 89 questions right. 19 of 19 topics mastered. "7/7 mastered" in Tier 1 after a reload | 12 of 12 quizzes at 100%. 12 of 23 topics show mastered after a reload |
| Cramming: 6 passes in a row | All topics at stage 1. Next review in exactly 1 day | All topics at stage 1. Next review in 1 day |
| Links in the new path blocks | 169 of 169 lesson links resolve, in English and in Bangla. The "extra depth" line shows on the 6 phases that have such lessons, in both languages | 139 of 139 page links resolve |
| Path switch | "Show my 80/20 path only": phases 20 to 9, lessons 542 to 82. Switching it off restores all | The cards are always visible |
| Bangla | New labels, tier names and summaries show in Bangla | New labels show in Bangla |
| Phone width (390 px) and dark theme | No sideways scroll. Text is readable | No sideways scroll |

New or extended tests:

- Priority score: weights sum to 1, difficulty is ignored, dependency comes from the graph, each topic has its own written reasons, tier means fall from tier to tier.
- Guides: every Tier 1 topic has nine steps, official https sources and a check date.
- Quiz integrity: position spread, length bias, know-nothing strategies, a real source file for each question.
- Spaced repetition: no gaming by cramming, one stage for each pass, the full ladder.
- Path tests: every lesson or page that a quiz cites is on the path. The picks add up to about the effort of the topic (roadmap). Every pick exists and keeps its order. In the roadmap, picks, put-off lessons and extra-depth lessons add up to the whole phase.
- Inventory tests: every lesson, section and page is listed once, in order, with the role that the path data gives it.

## 6. Limits you should know

1. **Roadmap and Next.js.** The roadmap pinned Next 16.4.3 when I wrote this report. Next.js shows its advisory notice to AI agents only. A build that an agent runs stops once (exit 1) and passes on the second run. The GitHub Actions build of the roadmap `main` passed on 16.4.3 (run 47024400128), so CI was never stopped. The guide is on Next 16.4.6 (commit `0710a0c`). The roadmap upgrade to 16.4.6 is a separate change (roadmap PR #95).
2. **Code samples.** The 12 samples in the nine-step guides (13 to 32 lines each) were run on 2026-12-07 with Node 24.23.0 and Python 3.14.4: 7 in the roadmap and 5 in the guide. Each ran as written, and with the change that its note describes. 11 notes match the real output. The Playwright sample passed 10 of 10 runs (Playwright 1.65.2). One roadmap note was wrong: it said to change the bug report, but the fake model returns a fixed draft. Roadmap PR #96 fixes it. Other snippets in the guide text (for example `claude -p` and GitHub Action examples) were checked against the docs but not run.
3. **The quiz banks are small and fixed.** Each topic has 4 to 6 questions. After a wrong answer the app shows the right answer and the reason. A learner can then pass the same quiz from memory. The review a day later asks the same questions again. A larger bank with random choice is the next step.
4. **The same-day review is due at once.** An immediate second pass moves a topic to the 1-day stage one time. After that, every step waits for its date. A test fixes this as the intended behaviour.
5. **Bangla covers the interface, not the lesson text.** Guides, lesson titles, page titles and the short reasons on the path come from English sources.
6. **Mastery is a quiz score of 80% or more.** The exercise and project steps are not checked by the app. The learner checks them with a "done when" line.
7. **The nine new lessons** (`fb07c1b`, `1c9a5a3`) were written by workers. Each page passes the structure, voice, citation and search tests, and each code sample was run offline (see each page for what ran). Not run: `claude -p`, Claude Code hooks in a live session, Langfuse and LangSmith calls (no account or key), and any Android emulator, iOS simulator or device (none was started). The pages say so. Each Technical voice is 1,765 to 2,700 words, longer than the 900 to 1,600 target for the first five. A person has not read the prose.
8. **Tier 3 and Tier 4 topics have no picks in the guide.** They are put off as a whole. The roadmap gives them a short starter list.
9. **Effort hours and ratings are estimates.** They come from the audit and the written reasons, not from timing real learners. Facts in the guides were checked against official docs on 2026-12-01.
10. **Overlap scores are a flag for a person.** They compare word use. They do not prove a copy.
11. **Progress is stored in the browser** (`localStorage`). There is no server and no sync between devices.

## 7. Where things are

| What | Path |
|---|---|
| Content audits | `docs/learning-system/audit-ai-learning-roadmap.md` (roadmap repo), `docs/learning-system/audit-ai-testing-guide.md` (guide repo) |
| Overlap and duplicate report, with the scripts that make it | `docs/learning-system/overlap-report.md` in both repos. Scripts: `docs/learning-system/tools/` in the roadmap repo |
| Topic records, tiers, priority score, techniques, dependency order, mastery model, path tables | `docs/ultralearning-roadmap.md` in both repos |
| Master inventory: every lesson (542), Part section (153) and page (329) with its tier, time and role on the path | `docs/ultralearning-inventory.md` in each repo, from `node scripts/ultralearning-inventory.mjs` (add `--check` to test that the file is current) |
| Tables generated from live data | `node scripts/generate-priority-table.mjs` and `node scripts/generate-core-path-table.mjs` (roadmap). `node scripts/generate-priority-table.mjs` and `node scripts/generate-core-pages-table.mjs` (guide) |
| Bangla review sheets for the new screens | `docs/bangla-review-ultralearning.md` in each repo (roadmap PR #97, guide PR #423) |
| Commits | Roadmap: 10 commits, 32 files, +6643 and -28 lines. Guide: see `git log` (the figures here were counted before the last two commits), +8166 and -23 lines (2398 of those lines are the five lessons) |
