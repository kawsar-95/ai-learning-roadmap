# 80/20 Ultralearning Roadmap — AI Engineering Roadmap app
This document is the full content audit and Tier 1–4 classification behind the
in-app **Learning Dashboard** (`/dashboard/learning/`, `/bn/dashboard/learning/`).
It applies the Pareto principle (80/20) and Scott Young's Ultralearning
techniques (metalearning, directness, drill, retrieval, feedback, spaced
retention, intuition, experimentation) to this repo's actual content, scoped
to what a QA/SDET professional needs to become AI-ready: LLMs and agentic
workflows, Claude Code / AI coding agents, multi-agent QA systems, MCP /
tools / skills / hooks / subagents / agent memory, Playwright-style testing
practice, RAG/LLM/agent testing, AI evaluation and red-teaming, CI/CD, and
systems/Linux/Docker/cloud fundamentals.

No existing content was deleted or rewritten. This is a reading map on top
of what already exists in `src/content/` and `src/content/lessons/`.
## 1. Content inventory (method)
The audit walked every learning unit actually present in the repo:

- **18 Parts** (`src/content/*.json`, validated by `src/lib/content-schema.ts`):
  deep bilingual reference pages, each with sections, walkthroughs, and (except
  for `interview.json`) a graded 5-question quiz. 17 of them ship 5-question quizzes.
- **20 lesson phases** (`src/content/lessons/00-*` … `19-*`): 542 individual
  Markdown lesson files pulled from the open-source *AI Engineering from
  Scratch* curriculum, each with a Learning Objectives block, a Type, a Time
  estimate, and stated Prerequisites.

That is 38 top-level content units. Tiering at the level of 542 individual
lesson files would not be actionable, so this audit tiers at the **topic**
level (Part or lesson-phase) and keeps the lesson-file counts as the
underlying evidence of depth. The full per-phase lesson counts:

| Phase (folder) | Lessons |
|---|---|
| 00-setup-and-tooling | 13 |
| 01-math-foundations | 22 |
| 02-ml-fundamentals | 21 |
| 03-deep-learning-core | 13 |
| 04-computer-vision | 28 |
| 05-nlp-foundations-to-advanced | 29 |
| 06-speech-and-audio | 17 |
| 07-transformers-deep-dive | 16 |
| 08-generative-ai | 15 |
| 09-reinforcement-learning | 12 |
| 10-llms-from-scratch | 24 |
| 11-llm-engineering | 17 |
| 12-multimodal-ai | 25 |
| 13-tools-and-protocols | 45 |
| 14-agent-engineering | 54 |
| 15-autonomous-systems | 22 |
| 16-multi-agent-and-swarms | 25 |
| 17-infrastructure-and-production | 29 |
| 18-ethics-safety-alignment | 30 |
| 19-capstone-projects | 85 |

**Total lesson files: 542.**

| Part (slug) | Sections | Quiz Qs |
|---|---|---|
| agents-and-agentic-systems | 10 | 5 |
| ai-application-architecture | 1 | 5 |
| ai-engineering-book | 17 | 5 |
| context-engineering | 7 | 5 |
| cost-and-performance-optimization | 1 | 5 |
| deploying-and-operating-ai-systems | 15 | 5 |
| evaluation-engineering | 1 | 5 |
| fine-tuning-roadmap | 6 | 5 |
| inference | 3 | 5 |
| llm-fundamentals | 10 | 5 |
| llmops-and-observability | 1 | 5 |
| multimodal-engineering | 1 | 5 |
| prompt-engineering | 8 | 5 |
| rag-knowledge-systems | 18 | 5 |
| safety-security-and-guardrails | 1 | 5 |
| system-design | 40 | 5 |
| tool-use-and-integrations | 2 | 5 |
| visual-learning-resources | 11 | 5 |

## 2. Tier classification

Classified by real practical impact for AI-ready QA/SDET work, dependency
(what gates understanding of later topics), frequency of use, and learning
value per hour — not by forcing an arbitrary count into each bucket.

| Tier | Label | Share | Count | Approach |
|---|---|---|---|---|
| 1 | Critical | ~20% | 7 | Learn deeply, first |
| 2 | Important | ~30% | 12 | Learn solidly, soon after |
| 3 | Supporting | ~30% | 12 | Learn when needed, on demand |
| 4 | Specialization | ~20% | 7 | Defer until a task requires it |

**38 topics total.** Tier 1 = 7 (18%), Tier 2 = 12 (32%), Tier 3 = 12 (32%), Tier 4 = 7 (18%) — matches the 80/20 split within rounding for a 38-item set.

### Tier 1 — Critical (~20%)

#### Agent Engineering (ReAct loop, memory, frameworks)  
- **id:** `14-agent-engineering` · **kind:** phase · **location:** src/content/lessons/14-agent-engineering/ (54 lessons)
- **Teaches:** The ReAct observe-think-act loop, agent memory (MemGPT, Mem0, sleep-time compute), planning (ReWOO, HTN, Tree-of-Thoughts), tool use/function calling, and production agent frameworks (LangGraph, AutoGen, CrewAI, OpenAI Agents SDK, Claude Agent SDK).
- **Why it matters:** This is the mechanical core of every AI coding agent and QA automation agent a QA/SDET will test, build test harnesses for, or extend. Without this, 'testing an agent' is guesswork.
- **Understand:** The ReAct loop: Thought -> Action -> Observation -> stop condition; Why agents hallucinate tool calls and how grounding/observation prevents it; Memory models: short-term context vs long-term/episodic memory (MemGPT, Mem0); Why production harnesses (LangGraph, Agents SDK) are ReAct + orchestration, not a new paradigm
- **Able to do:** Implement a minimal stdlib agent loop (tool registry + stop condition) in under 200 lines; Trace a failing agent run and classify the failure as planning, tool-call, or memory related; Read and reason about a LangGraph/AutoGen state graph
- **Prerequisites:** 13-tools-and-protocols, 11-llm-engineering
- **Practical exercise:** Build a 3-tool agent (calculator, file-read, search) with a hard stop condition; break it by injecting a bad tool observation and fix the loop.
- **Mastery criteria:** Can explain the agent loop from memory, implement it without a framework, and diagnose which loop stage a given agent failure belongs to.
- **Estimated effort:** 14h
- **Consolidation note:** Overlaps with 15-autonomous-systems and 16-multi-agent-and-swarms on orchestration; keep as the canonical 'loop + memory' reference, defer frameworks/orchestration detail to those.
- **Self-check quiz in app:** yes (3 questions)

#### Tools and Protocols (MCP, function calling, skills)  
- **id:** `13-tools-and-protocols` · **kind:** phase · **location:** src/content/lessons/13-tools-and-protocols/ (45 lessons)
- **Teaches:** Function calling / tool schemas, the Model Context Protocol (MCP) for exposing tools, servers and resources to an agent, and skill/plugin-style extension patterns.
- **Why it matters:** MCP, tools, skills and hooks are named as core AI-readiness topics, and are the integration surface every QA engineer will have to mock, stub, and test against.
- **Understand:** The difference between a function-calling schema and an MCP tool/server; Why MCP standardises tool discovery instead of hand-rolled JSON schemas per agent; How a skill/subagent differs from a raw tool call
- **Able to do:** Write a valid tool/function schema an LLM can call reliably; Stand up a minimal MCP server exposing one tool and call it from a client; Decide, for a given task, whether it needs a tool, a skill, or a subagent
- **Prerequisites:** 11-llm-engineering
- **Practical exercise:** Build one MCP server with two tools (read file, run shell command) and drive it from a test client; write an assertion suite that catches a malformed tool call.
- **Mastery criteria:** Can stand up an MCP server from scratch, explain tool-call failure modes, and design a schema that an LLM calls correctly on the first try >90% of the time in a demo.
- **Estimated effort:** 12h
- **Consolidation note:** Overlaps with tool-use-and-integrations (Part); treat the Phase as the hands-on build and the Part as the reference/why.
- **Self-check quiz in app:** yes (3 questions)

#### Agents and Agentic Systems (Part 6)  
- **id:** `agents-and-agentic-systems` · **kind:** part · **location:** src/content/agents-and-agentic-systems.json (10 sections, 5-question quiz)
- **Teaches:** The conceptual map of agentic systems: planning, memory, tool use, multi-agent coordination, and failure modes, with bilingual walkthroughs and a graded quiz.
- **Why it matters:** This is the site's existing reference for agent concepts and already has a scored quiz — it is the fastest on-ramp to agentic-systems vocabulary before going deep in Phase 14/16.
- **Understand:** The vocabulary: planner, executor, critic, orchestrator, subagent; Where agentic failure happens most often in production
- **Able to do:** Pass the existing 5-question quiz at 100%; Map a real agent failure report to the right concept from this Part
- **Prerequisites:** llm-fundamentals
- **Practical exercise:** Read all 10 sections, then take the built-in topic quiz; write one paragraph mapping each of its 5 questions to a Phase 14 lesson.
- **Mastery criteria:** Scores at least 4/5 on the Part's quiz and can name which Phase 14/16 lesson each question maps to.
- **Estimated effort:** 6h
- **Consolidation note:** Overlaps heavily with 14-agent-engineering and 16-multi-agent-and-swarms; use this Part as the compact index, the Phases as the depth.
- **Self-check quiz in app:** yes (3 questions)

#### Tool Use and Integrations (Part 7)  
- **id:** `tool-use-and-integrations` · **kind:** part · **location:** src/content/tool-use-and-integrations.json (2 sections, 5-question quiz)
- **Teaches:** Function calling, tool schemas and integration patterns for connecting an LLM to external systems.
- **Why it matters:** Directly maps to MCP/tools/hooks readiness named in the learner goals; short enough to master in one sitting and gates understanding of every later tool-use lesson.
- **Understand:** Why tool schemas need strict typing and clear descriptions; The request/response contract between model and tool runtime
- **Able to do:** Review a tool schema and spot an ambiguity that would cause a bad call; Pass the topic quiz
- **Prerequisites:** llm-fundamentals
- **Practical exercise:** Rewrite a vague tool description so a model stops confusing two similar tools; prove it with 5 test prompts.
- **Mastery criteria:** Scores at least 4/5 on the quiz and has shipped one corrected tool schema with before/after test prompts.
- **Estimated effort:** 4h
- **Consolidation note:** Thin content (2 sections) — a strong candidate to merge/cross-link with 13-tools-and-protocols rather than read in isolation.
- **Self-check quiz in app:** yes (3 questions)

#### LLM Engineering (prompting, evals, serving basics)  
- **id:** `11-llm-engineering` · **kind:** phase · **location:** src/content/lessons/11-llm-engineering/ (17 lessons)
- **Teaches:** Practical LLM application engineering: prompt structuring, output parsing, basic evaluation loops, and the engineering discipline around calling LLM APIs reliably.
- **Why it matters:** This is the prerequisite for every agent, RAG, and eval topic above it; a QA engineer who cannot reason about prompts/evals cannot test anything built on top of an LLM.
- **Understand:** Why eval-driven development beats vibes-based prompt tweaking; The difference between a prompt bug and a model-capability limit
- **Able to do:** Write a reproducible test harness around a single LLM call (fixed seed/temperature, golden outputs); Diagnose whether a bad output is a prompt problem or a data problem
- **Prerequisites:** llm-fundamentals
- **Practical exercise:** Build a 10-case golden-output regression test for one prompt; make it fail on a prompt regression and pass after the fix.
- **Mastery criteria:** Has a working golden-output regression suite for at least one real prompt and can explain every failure in it.
- **Estimated effort:** 10h
- **Consolidation note:** Feeds directly into evaluation-engineering (Part) and 30-eval-driven-agent-development.md inside 14-agent-engineering; do not re-derive eval theory twice.
- **Self-check quiz in app:** yes (3 questions)

#### Evaluation Engineering (Part 10)  
- **id:** `evaluation-engineering` · **kind:** part · **location:** src/content/evaluation-engineering.json (1 section, 5-question quiz)
- **Teaches:** How to design evaluation harnesses for LLM/agent outputs: metrics, rubrics, human-in-the-loop grading, and regression suites.
- **Why it matters:** AI evaluation is named directly in the learner goals as core QA/SDET AI-readiness; this is the Part most directly aimed at a tester's day job.
- **Understand:** The difference between an eval metric and a unit-test assertion; Why LLM-as-judge evals need their own validation (judge calibration)
- **Able to do:** Design a rubric for grading agent output quality; Spot a flawed eval metric that rewards the wrong behaviour
- **Prerequisites:** 11-llm-engineering
- **Practical exercise:** Design and run a 3-metric eval (correctness, groundedness, latency) against 10 sample outputs; flag the two worst by hand and confirm the metric agrees.
- **Mastery criteria:** Has one working eval harness with at least 2 metrics, validated against human judgment on 10+ samples, and can list 3 failure modes of LLM-as-judge grading.
- **Estimated effort:** 5h
- **Consolidation note:** Single-section Part — thin; cross-link with 30-eval-driven-agent-development.md (Phase 14) and red-teaming content in 18-ethics-safety-alignment for the full picture.
- **Self-check quiz in app:** yes (3 questions)

#### LLM Fundamentals (Part 1)  
- **id:** `llm-fundamentals` · **kind:** part · **location:** src/content/llm-fundamentals.json (10 sections, 5-question quiz)
- **Teaches:** Tokens, context windows, attention basics, sampling parameters (temperature/top-p), and the mental model of what an LLM actually does.
- **Why it matters:** Everything else — agents, RAG, prompt engineering, evals — assumes this vocabulary. Skipping it makes every later topic harder to learn, not easier.
- **Understand:** Tokens vs words, and why context-window limits are a token budget, not a word count; What temperature/top-p actually change about output; Why an LLM has no persistent memory between calls unless engineered in
- **Able to do:** Estimate the token cost of a prompt without a tokenizer tool; Predict how changing temperature will change an output's variance
- **Prerequisites:** None
- **Practical exercise:** Take the built-in quiz at 100%, then explain to someone else in plain words what a token is and why context windows run out.
- **Mastery criteria:** Scores 5/5 on the topic quiz and can explain tokens, context windows, and sampling parameters without notes.
- **Estimated effort:** 5h
- **Consolidation note:** Foundational — no overlap to consolidate, but is a hard prerequisite gate for Tier 1/2 items above.
- **Self-check quiz in app:** yes (3 questions)

### Tier 2 — Important (~30%)

#### Prompt Engineering (Part 2)  
- **id:** `prompt-engineering` · **kind:** part · **location:** src/content/prompt-engineering.json (8 sections, 5-question quiz)
- **Teaches:** Structured prompting techniques: few-shot, chain-of-thought, role prompts, structured output (JSON mode), and prompt-injection-aware writing.
- **Why it matters:** A QA engineer writes prompts constantly to drive test generation and to red-team agents; weak prompting skill caps everything built on top.
- **Understand:** Why few-shot examples anchor format more reliably than instructions alone; How structured-output prompting reduces parsing failures downstream
- **Able to do:** Convert a free-text prompt into a structured-output prompt with a strict schema; Write a prompt resistant to a simple injection attempt
- **Prerequisites:** llm-fundamentals
- **Practical exercise:** Take one existing free-form prompt from a project and rewrite it as a JSON-schema-constrained prompt; verify 10/10 outputs parse cleanly.
- **Mastery criteria:** Has shipped one structured-output prompt with a 10/10 parse-success sample and can name 2 prompt-injection patterns.
- **Estimated effort:** 6h
- **Self-check quiz in app:** yes (3 questions)

#### RAG and Knowledge Systems (Part 5)  
- **id:** `rag-knowledge-systems` · **kind:** part · **location:** src/content/rag-knowledge-systems.json (18 sections, 5-question quiz)
- **Teaches:** Retrieval-augmented generation: chunking, embeddings, vector search, re-ranking, and grounding outputs in retrieved context.
- **Why it matters:** RAG testing is explicitly in scope for the learner goals (RAG/LLM/agent testing); most production LLM apps a QA engineer will touch are RAG apps.
- **Understand:** Why chunk size/overlap changes retrieval quality; The difference between a retrieval failure and a generation (hallucination) failure
- **Able to do:** Design a test set that separates retrieval failures from generation failures; Tune chunk size against a small labeled retrieval set
- **Prerequisites:** llm-fundamentals, 11-llm-engineering
- **Practical exercise:** Build a 10-question RAG test set with known correct source chunks; measure retrieval-hit-rate separately from answer-correctness.
- **Mastery criteria:** Has a RAG test set that reports retrieval-hit-rate and answer-correctness as two separate numbers, not one blended score.
- **Estimated effort:** 9h
- **Self-check quiz in app:** yes (3 questions)

#### Multi-Agent and Swarms  
- **id:** `16-multi-agent-and-swarms` · **kind:** phase · **location:** src/content/lessons/16-multi-agent-and-swarms/ (25 lessons)
- **Teaches:** Multi-agent coordination patterns: debate, hierarchical delegation, shared state, and swarm-style parallel agents.
- **Why it matters:** The learner goals call out 'multi-agent QA systems'; this phase is the direct source for designing tests that catch coordination bugs between agents.
- **Understand:** Why multi-agent debate catches some errors single agents miss, and introduces new ones (groupthink, cost blowup); Shared-state race conditions between concurrent agents
- **Able to do:** Design a test that reproduces a coordination deadlock between two agents; Pick an orchestration pattern (debate vs hierarchy vs swarm) appropriate for a given task
- **Prerequisites:** 14-agent-engineering
- **Practical exercise:** Simulate 2 agents sharing one piece of state with no locking; write a test that reliably reproduces the race, then fix it.
- **Mastery criteria:** Can reproduce and explain one multi-agent coordination failure on demand, with a passing regression test after the fix.
- **Estimated effort:** 10h
- **Consolidation note:** Overlaps with 15-autonomous-systems on orchestration; this phase owns multi-agent-specific failure modes.
- **Self-check quiz in app:** yes (3 questions)

#### Autonomous Systems  
- **id:** `15-autonomous-systems` · **kind:** phase · **location:** src/content/lessons/15-autonomous-systems/ (22 lessons)
- **Teaches:** Long-running autonomous agent operation: guardrails, human-in-the-loop checkpoints, runaway-cost/loop protection, and production runtime patterns.
- **Why it matters:** QA/SDET teams are increasingly asked to certify that an autonomous agent cannot run away, overspend, or act destructively — this is the safety-net layer to test.
- **Understand:** Why autonomous loops need explicit stop conditions and budget caps, not just a try/except; The difference between a guardrail and a human-in-the-loop checkpoint
- **Able to do:** Write a test that forces an agent past its budget cap and confirms it stops; Identify missing human-approval gates in an autonomous workflow
- **Prerequisites:** 14-agent-engineering
- **Practical exercise:** Add a hard iteration/budget cap to a toy agent loop and write a test proving it halts even when the model keeps requesting more actions.
- **Mastery criteria:** Has one working budget/iteration cap with a test that proves the agent halts under adversarial (infinite-loop) model behaviour.
- **Estimated effort:** 9h
- **Consolidation note:** Overlaps with 14-agent-engineering's stop-condition content; this phase owns production-grade guardrail depth.
- **Self-check quiz in app:** yes (3 questions)

#### Context Engineering (Part 3)  
- **id:** `context-engineering` · **kind:** part · **location:** src/content/context-engineering.json (7 sections, 5-question quiz)
- **Teaches:** Managing what goes into the context window: summarization, memory compaction, retrieval ordering, and context-rot mitigation.
- **Why it matters:** Context engineering failures (stale/duplicated/irrelevant context) are one of the most common real-world agent bugs a QA engineer will have to triage.
- **Understand:** Why a bigger context window does not fix a bad context-selection strategy; Context rot: how irrelevant context degrades output quality even when the answer is 'in there'
- **Able to do:** Diagnose a wrong-answer bug as a context-selection problem vs a model-capability problem; Design a context-compaction strategy for a long-running agent session
- **Prerequisites:** llm-fundamentals
- **Practical exercise:** Take a long agent transcript, trim it to the minimal context that still gets the right answer, and record the token savings.
- **Mastery criteria:** Has demonstrated trimming a real context to <50% of its tokens with no answer-quality loss on a 5-case test set.
- **Estimated effort:** 6h
- **Self-check quiz in app:** yes (3 questions)

#### Safety, Security and Guardrails (Part 12)  
- **id:** `safety-security-and-guardrails` · **kind:** part · **location:** src/content/safety-security-and-guardrails.json (1 section, 5-question quiz)
- **Teaches:** Prompt-injection defense, jailbreak patterns, content-safety filtering, and guardrail architectures.
- **Why it matters:** AI red-teaming is explicitly named in the learner goals; this is the site's direct reference for adversarial testing of LLM/agent systems.
- **Understand:** The difference between a direct and an indirect (tool-output-borne) prompt injection; Why a guardrail that only filters user input misses tool-output-borne attacks
- **Able to do:** Write 3 adversarial prompts targeting a known jailbreak pattern and confirm the guardrail blocks them; Audit a guardrail for indirect-injection coverage
- **Prerequisites:** prompt-engineering
- **Practical exercise:** Build a 5-prompt red-team set (2 direct injection, 2 indirect/tool-borne, 1 jailbreak) against one agent and record pass/fail.
- **Mastery criteria:** Has a reusable 5+ prompt red-team suite with a documented pass/fail result against at least one real agent.
- **Estimated effort:** 6h
- **Consolidation note:** Overlaps with 27-prompt-injection-defense.md inside 14-agent-engineering; keep this Part as the reference, that lesson as the deep technique.
- **Self-check quiz in app:** yes (3 questions)

#### LLMOps and Observability (Part 9)  
- **id:** `llmops-and-observability` · **kind:** part · **location:** src/content/llmops-and-observability.json (1 section, 5-question quiz)
- **Teaches:** Logging, tracing (OpenTelemetry GenAI conventions), monitoring, and CI/CD practices specific to LLM/agent applications.
- **Why it matters:** The learner goals name CI/CD integration explicitly; this is the direct bridge between 'it works on my machine' and a testable, observable production agent.
- **Understand:** Why LLM apps need trace-level observability (prompt + output + tool calls), not just request/response logs; How OTel GenAI semantic conventions standardise agent tracing
- **Able to do:** Instrument one LLM call with a trace that captures prompt, response, latency and cost; Wire an eval suite into a CI pipeline that fails the build on a regression
- **Prerequisites:** evaluation-engineering
- **Practical exercise:** Add OTel-style tracing to one LLM call and wire a 5-case eval into a CI job that fails on regression; show the red/green CI run.
- **Mastery criteria:** Has one CI job that runs an eval suite and fails the build on a real injected regression, with trace data visible for the failure.
- **Estimated effort:** 7h
- **Consolidation note:** Overlaps with 23-otel-genai-conventions.md and 24-agent-observability-platforms.md in 14-agent-engineering; this Part is the overview, those lessons the depth.
- **Self-check quiz in app:** yes (3 questions)

#### Infrastructure and Production  
- **id:** `17-infrastructure-and-production` · **kind:** phase · **location:** src/content/lessons/17-infrastructure-and-production/ (29 lessons)
- **Teaches:** Systems/Linux fundamentals, Docker containerization, cloud deployment, and production operations for AI systems.
- **Why it matters:** The learner goals list systems/Linux/Docker/cloud fundamentals; a QA/SDET cannot set up reproducible test environments for AI systems without this.
- **Understand:** Why containerizing an agent/eval harness makes test runs reproducible across machines and CI; Core Linux skills: processes, file permissions, networking basics needed to debug a failing container
- **Able to do:** Write a Dockerfile that reproducibly runs an eval suite; Debug a container networking issue blocking a test from reaching a service
- **Prerequisites:** 00-setup-and-tooling
- **Practical exercise:** Containerize one existing test/eval script so it runs identically on a teammate's machine; verify with `docker run` from a clean checkout.
- **Mastery criteria:** Has one Dockerized test/eval suite that a teammate can run with a single command from a clean clone, no local setup needed.
- **Estimated effort:** 12h
- **Self-check quiz in app:** yes (3 questions)

#### Setup and Tooling  
- **id:** `00-setup-and-tooling` · **kind:** phase · **location:** src/content/lessons/00-setup-and-tooling/ (13 lessons)
- **Teaches:** Dev environment setup: shell, package/environment managers, editors, and the baseline tooling every later phase assumes.
- **Why it matters:** Every later hands-on exercise (agent loops, MCP servers, Docker, CI) assumes this is already solid; skipping it causes friction everywhere else, not failure in one place.
- **Understand:** Why reproducible environments (lockfiles, pinned versions) prevent 'works on my machine' bugs; The baseline CLI tools used across the rest of the curriculum
- **Able to do:** Set up a clean, reproducible dev environment from scratch for a Python/Node AI project; Diagnose a dependency-version mismatch bug
- **Prerequisites:** None
- **Practical exercise:** From a bare machine (or clean container), reproduce this repo's dev setup end to end and run its test suite once, unaided.
- **Mastery criteria:** Can set up this project's full dev environment from a clean machine/container and get `npm run test` green, unaided.
- **Estimated effort:** 4h
- **Self-check quiz in app:** yes (3 questions)

#### LLMs From Scratch  
- **id:** `10-llms-from-scratch` · **kind:** phase · **location:** src/content/lessons/10-llms-from-scratch/ (24 lessons)
- **Teaches:** Building a small transformer-based LLM end to end: tokenizer, attention, training loop, and inference — for mechanistic understanding, not production use.
- **Why it matters:** Understanding what happens inside the model makes every later 'why did the model do that' debugging question answerable from first principles instead of guesswork.
- **Understand:** How tokenization, embeddings, and attention combine to produce next-token predictions; Why training/inference behaviour differs (temperature, KV-cache, batching)
- **Able to do:** Trace a forward pass through a minimal transformer by hand or in a debugger; Explain a model's weird output by pointing to a specific mechanism (not 'AI is unpredictable')
- **Prerequisites:** llm-fundamentals
- **Practical exercise:** Run a minimal from-scratch transformer notebook end to end and change one hyperparameter; predict the effect before running it, then verify.
- **Mastery criteria:** Can trace one forward pass of a small transformer and correctly predict the effect of one hyperparameter change before running it.
- **Estimated effort:** 14h
- **Consolidation note:** Deep/time-costly; valuable for intuition but not required to be production-ready — learn after Tier 1 is solid.
- **Self-check quiz in app:** yes (3 questions)

#### Ethics, Safety and Alignment  
- **id:** `18-ethics-safety-alignment` · **kind:** phase · **location:** src/content/lessons/18-ethics-safety-alignment/ (30 lessons)
- **Teaches:** Alignment failure modes, red-teaming methodology, bias/fairness evaluation, and responsible-AI process.
- **Why it matters:** Pairs with safety-security-and-guardrails for the AI red-teaming goal, and is the process layer (methodology) behind the hands-on guardrail work.
- **Understand:** The difference between a safety bug (harmful output) and an alignment bug (goal misgeneralization); How structured red-teaming differs from ad hoc adversarial prompting
- **Able to do:** Run a structured red-team session against one agent using a documented methodology; Classify a found issue as safety, alignment, or fairness
- **Prerequisites:** safety-security-and-guardrails
- **Practical exercise:** Run one structured red-team pass (documented methodology, not ad hoc) against an agent and file 3 classified findings.
- **Mastery criteria:** Has filed 3 classified red-team findings from one structured session, each with a reproduction and a severity rating.
- **Estimated effort:** 10h
- **Self-check quiz in app:** yes (3 questions)

#### Deploying and Operating AI Systems (Part 17)  
- **id:** `deploying-and-operating-ai-systems` · **kind:** part · **location:** src/content/deploying-and-operating-ai-systems.json (15 sections, 5-question quiz)
- **Teaches:** Deployment architectures, scaling, rollback strategies, and operational runbooks for AI systems in production.
- **Why it matters:** Bridges LLMOps/CI-CD content with cloud fundamentals; the Part a QA engineer reads to understand what 'production' actually means for an AI system.
- **Understand:** Why AI system rollbacks are harder than plain software rollbacks (model + prompt + data versioning); What a minimal production runbook for an agent needs to cover
- **Able to do:** Write a rollback plan for a bad model/prompt deploy; Identify a missing piece in an incomplete operational runbook
- **Prerequisites:** 17-infrastructure-and-production
- **Practical exercise:** Write a one-page rollback runbook for a hypothetical bad prompt deploy, covering detection, rollback, and verification steps.
- **Mastery criteria:** Has a written rollback runbook reviewed against the Part's checklist with no missing required section.
- **Estimated effort:** 7h
- **Self-check quiz in app:** yes (3 questions)

### Tier 3 — Supporting (~30%)

#### System Design (Part 18)  
- **id:** `system-design` · **kind:** part · **location:** src/content/system-design.json (40 sections, 5-question quiz)
- **Teaches:** Classic distributed-systems design interview material: load balancing, databases, caching, queues, applied to AI-system scenarios.
- **Why it matters:** Useful general engineering depth and interview prep, but not agent/testing-specific — learn on demand when a design question actually comes up.
- **Understand:** Core trade-offs: consistency vs availability, caching strategies, queue-based decoupling
- **Able to do:** Sketch a system design for a given AI-product scenario in an interview setting
- **Prerequisites:** 17-infrastructure-and-production
- **Practical exercise:** Pick one real system-design prompt and produce a one-page design doc with trade-offs called out explicitly.
- **Mastery criteria:** Can produce a defensible one-page design doc for a cold system-design prompt within 30 minutes.
- **Estimated effort:** 16h
- **Consolidation note:** Very large (40 sections) — read selectively by scenario rather than cover to cover.
- **Self-check quiz in app:** no (Tier 3/4, not required by the learner goals)

#### AI Application Architecture (Part 13)  
- **id:** `ai-application-architecture` · **kind:** part · **location:** src/content/ai-application-architecture.json (1 section, 5-question quiz)
- **Teaches:** Reference architectures for AI applications: how LLM calls, RAG, agents, and data layers typically compose.
- **Why it matters:** Useful map once the component topics (RAG, agents, tools) are already understood; redundant as a starting point.
- **Understand:** How the pieces (model, retrieval, tools, memory) typically wire together in a real app
- **Able to do:** Annotate an architecture diagram of an unfamiliar AI app with the concepts learned elsewhere
- **Prerequisites:** rag-knowledge-systems, agents-and-agentic-systems
- **Practical exercise:** Take one real AI product you use and sketch its likely architecture using this Part's vocabulary.
- **Mastery criteria:** Can label all major components of an unfamiliar AI app's architecture correctly against this Part's reference model.
- **Estimated effort:** 4h
- **Consolidation note:** Single-section Part — best read as a capstone summary after RAG + agents, not standalone.
- **Self-check quiz in app:** no (Tier 3/4, not required by the learner goals)

#### Inference (Part 8)  
- **id:** `inference` · **kind:** part · **location:** src/content/inference.json (3 sections, 5-question quiz)
- **Teaches:** Serving/inference concepts: batching, KV-cache, quantization, and latency/throughput trade-offs.
- **Why it matters:** Mostly relevant when diagnosing performance/cost issues; not required to write or test agent logic day to day.
- **Understand:** Why batching and KV-cache affect latency and throughput differently; What quantization trades off (speed/memory vs accuracy)
- **Able to do:** Explain a latency regression in terms of batching or cache behaviour
- **Prerequisites:** llm-fundamentals
- **Practical exercise:** Given a latency report, identify whether batching, cache misses, or model size is the likely cause.
- **Mastery criteria:** Can correctly attribute a sample latency regression to one of batching, caching, or model-size on the first guess.
- **Estimated effort:** 5h
- **Self-check quiz in app:** no (Tier 3/4, not required by the learner goals)

#### Cost and Performance Optimization (Part 11)  
- **id:** `cost-and-performance-optimization` · **kind:** part · **location:** src/content/cost-and-performance-optimization.json (1 section, 5-question quiz)
- **Teaches:** Token-cost reduction, caching strategies, and model-selection trade-offs for cost/latency.
- **Why it matters:** A good-to-have optimisation skill, not a blocker for testing correctness — learn once a system is otherwise working.
- **Understand:** Where token costs actually accumulate in a multi-turn agent session
- **Able to do:** Propose one concrete cost reduction for a given agent transcript
- **Prerequisites:** inference
- **Practical exercise:** Take one real agent transcript and propose a cost reduction (caching, shorter context, cheaper model tier) with an estimated savings.
- **Mastery criteria:** Has proposed one cost optimisation with a before/after token-cost estimate on a real transcript.
- **Estimated effort:** 4h
- **Self-check quiz in app:** no (Tier 3/4, not required by the learner goals)

#### Fine-Tuning Roadmap (Part 4)  
- **id:** `fine-tuning-roadmap` · **kind:** part · **location:** src/content/fine-tuning-roadmap.json (6 sections, 5-question quiz)
- **Teaches:** When and how to fine-tune: LoRA/QLoRA, dataset prep, and evaluation of fine-tuned models.
- **Why it matters:** Most QA/SDET work tests and evaluates systems built on off-the-shelf or lightly-tuned models; full fine-tuning is a specialist skill learned on demand.
- **Understand:** When fine-tuning is the right lever vs better prompting/RAG
- **Able to do:** Decide, for a given underperformance case, whether fine-tuning is justified
- **Prerequisites:** llm-fundamentals
- **Practical exercise:** Given 3 underperformance scenarios, decide for each whether prompting, RAG, or fine-tuning is the right fix, and justify it.
- **Mastery criteria:** Correctly justifies the right fix (prompting/RAG/fine-tuning) for 3 out of 3 sample scenarios.
- **Estimated effort:** 8h
- **Self-check quiz in app:** no (Tier 3/4, not required by the learner goals)

#### ML Fundamentals  
- **id:** `02-ml-fundamentals` · **kind:** phase · **location:** src/content/lessons/02-ml-fundamentals/ (21 lessons)
- **Teaches:** Classical machine learning: regression, classification, trees, evaluation metrics, and the ML workflow.
- **Why it matters:** General data-science literacy helps interpret eval metrics and model behaviour, but is not agent/testing-specific — supporting depth.
- **Understand:** Precision/recall/F1 and when each matters; Train/validation/test split discipline and why it matters for evals too
- **Able to do:** Interpret a confusion matrix for a classifier used inside an AI pipeline
- **Prerequisites:** 01-math-foundations
- **Practical exercise:** Given a confusion matrix from a real classifier, compute precision/recall/F1 and explain which metric matters most for the use case.
- **Mastery criteria:** Correctly computes and justifies the right metric for a given confusion matrix without reference material.
- **Estimated effort:** 14h
- **Self-check quiz in app:** no (Tier 3/4, not required by the learner goals)

#### Deep Learning Core  
- **id:** `03-deep-learning-core` · **kind:** phase · **location:** src/content/lessons/03-deep-learning-core/ (13 lessons)
- **Teaches:** Neural network fundamentals: backprop, optimizers, regularization, and training dynamics.
- **Why it matters:** Builds intuition for why training goes wrong, useful but one layer removed from day-to-day agent/testing work.
- **Understand:** Why training loss can diverge (learning rate, vanishing/exploding gradients)
- **Able to do:** Diagnose a training-divergence plot and suggest one fix
- **Prerequisites:** 01-math-foundations, 02-ml-fundamentals
- **Practical exercise:** Given a loss curve that diverges, identify the likely cause and the first fix to try.
- **Mastery criteria:** Correctly diagnoses 2 out of 2 sample divergent loss curves.
- **Estimated effort:** 9h
- **Self-check quiz in app:** no (Tier 3/4, not required by the learner goals)

#### Transformers Deep Dive  
- **id:** `07-transformers-deep-dive` · **kind:** phase · **location:** src/content/lessons/07-transformers-deep-dive/ (16 lessons)
- **Teaches:** Attention mechanisms, positional encoding, and transformer architecture variants in depth.
- **Why it matters:** Deepens the mechanistic understanding from LLM Fundamentals/From-Scratch; valuable but not required to test or build on top of LLMs.
- **Understand:** Self-attention vs cross-attention, and why positional encoding is needed at all
- **Able to do:** Explain one transformer architecture variant's trade-off vs the vanilla design
- **Prerequisites:** 10-llms-from-scratch
- **Practical exercise:** Pick one transformer variant (e.g. sliding-window attention) and explain its trade-off vs vanilla attention in your own words.
- **Mastery criteria:** Can explain one architecture variant's trade-off clearly to a non-expert without notes.
- **Estimated effort:** 10h
- **Self-check quiz in app:** no (Tier 3/4, not required by the learner goals)

#### Generative AI  
- **id:** `08-generative-ai` · **kind:** phase · **location:** src/content/lessons/08-generative-ai/ (15 lessons)
- **Teaches:** Generative modeling beyond text: diffusion models, GANs, and generative architectures broadly.
- **Why it matters:** Relevant background if testing generative/image pipelines, otherwise supporting knowledge for a text/agent-focused QA role.
- **Understand:** How diffusion models differ from autoregressive generation
- **Able to do:** Explain, at a high level, why a diffusion model needs multiple denoising steps
- **Prerequisites:** 03-deep-learning-core
- **Practical exercise:** Summarise, in 5 sentences, how a diffusion model turns noise into an image.
- **Mastery criteria:** Can give a correct 5-sentence explanation of diffusion generation without notes.
- **Estimated effort:** 8h
- **Self-check quiz in app:** no (Tier 3/4, not required by the learner goals)

#### NLP Foundations to Advanced  
- **id:** `05-nlp-foundations-to-advanced` · **kind:** phase · **location:** src/content/lessons/05-nlp-foundations-to-advanced/ (29 lessons)
- **Teaches:** Classical and modern NLP: tokenization approaches, embeddings, sequence labeling, and pre-transformer NLP techniques.
- **Why it matters:** Historical/foundational depth useful for understanding why modern LLM NLP choices were made; not required for day-to-day testing work.
- **Understand:** Why subword tokenization (BPE) replaced word-level tokenization
- **Able to do:** Explain one limitation of a pre-transformer NLP technique that transformers solved
- **Prerequisites:** 02-ml-fundamentals
- **Practical exercise:** Pick one pre-transformer NLP technique and explain the specific limitation that led to its replacement.
- **Mastery criteria:** Can explain one such transition clearly and correctly without notes.
- **Estimated effort:** 12h
- **Self-check quiz in app:** no (Tier 3/4, not required by the learner goals)

#### Capstone Projects  
- **id:** `19-capstone-projects` · **kind:** phase · **location:** src/content/lessons/19-capstone-projects/ (85 lessons)
- **Teaches:** End-to-end applied projects combining prior phases, including the Agent Workbench series and QA-oriented workflow lessons (frame-the-task, plan-from-evidence, verification-gates, reviewer-agent).
- **Why it matters:** Best used as applied practice once Tier 1/2 topics are solid, not as a first stop; the largest single phase by lesson count.
- **Understand:** How the individual skills (agent loop, tools, evals, guardrails) combine into one shippable project
- **Able to do:** Complete one capstone project end to end using at least 3 prior-phase skills
- **Prerequisites:** 14-agent-engineering, evaluation-engineering
- **Practical exercise:** Pick one capstone project from this phase and ship it, documenting which Tier 1/2 topics it exercised.
- **Mastery criteria:** Has shipped one capstone project with a written mapping from the project back to the Tier 1/2 topics it used.
- **Estimated effort:** 20h
- **Consolidation note:** Very large (85 lessons) — treat as a project bank to pull from, not a read-through phase.
- **Self-check quiz in app:** no (Tier 3/4, not required by the learner goals)

#### AI Engineering Book Notes (Part 16)  
- **id:** `ai-engineering-book` · **kind:** part · **location:** src/content/ai-engineering-book.json (17 sections, 5-question quiz)
- **Teaches:** Structured notes following Chip Huyen's 'AI Engineering' book: the broader practice of building AI products.
- **Why it matters:** Good reference reading for the practice as a whole; supporting material once the hands-on Tier 1/2 skills are in place.
- **Understand:** The book's framing of the AI engineering lifecycle end to end
- **Able to do:** Place a given task (e.g. 'write an eval') correctly within the book's lifecycle framing
- **Prerequisites:** llm-fundamentals
- **Practical exercise:** Read 3 sections and map them to 3 Tier 1/2 topics already learned, noting one new idea each introduced.
- **Mastery criteria:** Can map at least 3 sections to existing Tier 1/2 knowledge and name one new idea each contributed.
- **Estimated effort:** 10h
- **Consolidation note:** Overlaps broadly with many Parts by design (it is a book summary); use as cross-reference, not a primary source.
- **Self-check quiz in app:** no (Tier 3/4, not required by the learner goals)

### Tier 4 — Specialization (~20%)

#### Math Foundations  
- **id:** `01-math-foundations` · **kind:** phase · **location:** src/content/lessons/01-math-foundations/ (22 lessons)
- **Teaches:** Linear algebra, calculus, probability and statistics foundations for ML.
- **Why it matters:** Necessary for building/training models from scratch, but a QA/SDET testing agentic systems rarely needs to derive gradients by hand — defer unless doing model-internals work.
- **Understand:** Vectors/matrices as the data structure behind embeddings and attention, at a conceptual level
- **Able to do:** Read a matrix-multiplication-shaped bug report (e.g. a dimension mismatch) and understand what it means
- **Prerequisites:** None
- **Practical exercise:** Only if blocked elsewhere: work through the specific sub-lesson that unblocks the concept you need, not the whole phase.
- **Mastery criteria:** Can explain the one concept that was blocking you, on demand, when it actually comes up.
- **Estimated effort:** 18h
- **Consolidation note:** Large and foundational for ML specialists; for an agent/testing-focused QA path this is reference material, consulted on demand.
- **Self-check quiz in app:** no (Tier 3/4, not required by the learner goals)

#### Computer Vision  
- **id:** `04-computer-vision` · **kind:** phase · **location:** src/content/lessons/04-computer-vision/ (28 lessons)
- **Teaches:** CNNs, image classification/detection architectures, and vision model training.
- **Why it matters:** Only directly relevant if testing a vision-specific product; out of scope for most agentic/LLM QA work.
- **Understand:** High-level CNN architecture concepts, enough to read a vision-model bug report
- **Able to do:** N/A for most QA/SDET roles unless assigned vision-product testing
- **Prerequisites:** 03-deep-learning-core
- **Practical exercise:** Defer; if assigned vision-product testing, pick the specific relevant sub-lesson then.
- **Mastery criteria:** N/A until a vision-testing assignment makes it relevant.
- **Estimated effort:** 16h
- **Self-check quiz in app:** no (Tier 3/4, not required by the learner goals)

#### Speech and Audio  
- **id:** `06-speech-and-audio` · **kind:** phase · **location:** src/content/lessons/06-speech-and-audio/ (17 lessons)
- **Teaches:** ASR, TTS, and audio model architectures.
- **Why it matters:** Relevant only for voice-agent testing; most agentic QA work is text/tool-call focused.
- **Understand:** High-level ASR/TTS pipeline stages, enough to read a voice-agent bug report
- **Able to do:** N/A for most QA/SDET roles unless assigned voice-agent testing
- **Prerequisites:** 03-deep-learning-core
- **Practical exercise:** Defer; revisit when assigned a voice-agent testing task (pairs with 22-voice-agents-pipecat-livekit.md).
- **Mastery criteria:** N/A until a voice-agent testing assignment makes it relevant.
- **Estimated effort:** 10h
- **Consolidation note:** Pairs with 22-voice-agents-pipecat-livekit.md in 14-agent-engineering if/when voice agents are in scope.
- **Self-check quiz in app:** no (Tier 3/4, not required by the learner goals)

#### Reinforcement Learning  
- **id:** `09-reinforcement-learning` · **kind:** phase · **location:** src/content/lessons/09-reinforcement-learning/ (12 lessons)
- **Teaches:** RL fundamentals: reward shaping, policy gradients, RLHF basics.
- **Why it matters:** Useful for understanding how models are post-trained (RLHF), but not required to test or build agents day to day.
- **Understand:** What RLHF conceptually changes about a base model's behaviour
- **Able to do:** Explain, at a high level, why RLHF makes a model more 'helpful' but can also make it sycophantic
- **Prerequisites:** 02-ml-fundamentals
- **Practical exercise:** Defer beyond one lesson on RLHF basics unless doing alignment-focused work.
- **Mastery criteria:** Can explain the RLHF sycophancy trade-off correctly, nothing deeper required.
- **Estimated effort:** 8h
- **Self-check quiz in app:** no (Tier 3/4, not required by the learner goals)

#### Multimodal AI  
- **id:** `12-multimodal-ai` · **kind:** phase · **location:** src/content/lessons/12-multimodal-ai/ (25 lessons)
- **Teaches:** Vision-language models, audio-visual fusion, and multimodal architectures.
- **Why it matters:** Specialist depth; relevant only when testing a genuinely multimodal product.
- **Understand:** High-level concept of joint embedding spaces across modalities
- **Able to do:** N/A for most QA/SDET roles unless assigned multimodal-product testing
- **Prerequisites:** 04-computer-vision, 07-transformers-deep-dive
- **Practical exercise:** Defer; revisit alongside multimodal-engineering (Part) when a multimodal product is actually assigned.
- **Mastery criteria:** N/A until a multimodal-testing assignment makes it relevant.
- **Estimated effort:** 14h
- **Consolidation note:** Overlaps with multimodal-engineering (Part); learn together, on demand.
- **Self-check quiz in app:** no (Tier 3/4, not required by the learner goals)

#### Multimodal Engineering (Part 14)  
- **id:** `multimodal-engineering` · **kind:** part · **location:** src/content/multimodal-engineering.json (1 section, 5-question quiz)
- **Teaches:** Engineering patterns for multimodal applications: image/audio input handling, multimodal prompting.
- **Why it matters:** Thin reference Part; defer alongside 12-multimodal-ai until a multimodal product needs testing.
- **Understand:** Basic multimodal prompting patterns (image + text input)
- **Able to do:** N/A for most QA/SDET roles unless assigned multimodal-product testing
- **Prerequisites:** multimodal-ai
- **Practical exercise:** Defer; revisit with 12-multimodal-ai when assigned.
- **Mastery criteria:** N/A until a multimodal-testing assignment makes it relevant.
- **Estimated effort:** 4h
- **Consolidation note:** Overlaps with 12-multimodal-ai; single-section thin Part, merge-candidate for reading order.
- **Self-check quiz in app:** no (Tier 3/4, not required by the learner goals)

#### Visual Learning Resources (Part 15)  
- **id:** `visual-learning-resources` · **kind:** part · **location:** src/content/visual-learning-resources.json (11 sections, 5-question quiz)
- **Teaches:** Curated visual/interactive explainers (attention visualizers, playgrounds) linked from across the curriculum.
- **Why it matters:** A supplementary resource index, not new technical content on its own — useful for building intuition on demand, not a dedicated study target.
- **Understand:** Where to find a good visual explainer when a concept from another Part needs a second, visual pass
- **Able to do:** Pick the right visual resource for a concept someone else is struggling with
- **Prerequisites:** None
- **Practical exercise:** Use one visual resource from this Part to re-explain a concept you found confusing elsewhere in the curriculum.
- **Mastery criteria:** N/A as standalone mastery — value is measured by whether it unblocked understanding elsewhere.
- **Estimated effort:** 3h
- **Consolidation note:** By nature an index of resources used across other Parts; not a standalone study target.
- **Self-check quiz in app:** no (Tier 3/4, not required by the learner goals)

## 3. Duplicate / overlap map

Nothing was deleted; topics that cover the same ground point at each other so a
learner reads the compact version once and the deep version only when needed:

- `agents-and-agentic-systems` (Part) ↔ `14-agent-engineering` / `16-multi-agent-and-swarms` (Phases) — Part is the index, Phases are the depth.
- `tool-use-and-integrations` (Part) ↔ `13-tools-and-protocols` (Phase) — same relationship; the Part is thin (2 sections) and a merge-on-read candidate.
- `evaluation-engineering` (Part) ↔ `30-eval-driven-agent-development.md` (inside `14-agent-engineering`) and `18-ethics-safety-alignment` for red-teaming depth.
- `safety-security-and-guardrails` (Part) ↔ `27-prompt-injection-defense.md` (inside `14-agent-engineering`).
- `llmops-and-observability` (Part) ↔ `23-otel-genai-conventions.md` and `24-agent-observability-platforms.md` (inside `14-agent-engineering`).
- `15-autonomous-systems` ↔ `14-agent-engineering` on stop-condition/guardrail content — Phase 14 owns the loop mechanics, Phase 15 owns production-grade guardrail depth.
- `12-multimodal-ai` (Phase) ↔ `multimodal-engineering` (Part) — learn together, on demand (both Tier 4).
- `ai-engineering-book` (Part) is a book-summary Part that cross-references most other Parts by design; treat it as a cross-reference, not a primary source.

## 4. How this maps to the app

- **Data:** `src/data/ultralearning.ts` holds the 38 `UltraTopic` records above. Each Tier 1 and Tier 2 topic has a self-check quiz: 19 quizzes and 89 questions in all (5 questions for each Tier 1 topic, 4 or 5 for each Tier 2 topic). Each question has four options, a reason, and the repo file that it checks. `src/data/ultralearning-guides.ts` holds the nine-step guide of each Tier 1 topic. `src/data/ultralearning-core.ts` holds the essential lessons of each phase (section 7).
- **UI:** `/dashboard/learning/` (and `/bn/dashboard/learning/`) is the Learning Dashboard. It has a "Start here" list, a tier overview, a card for each topic, a "due for review" queue, a "weak areas" view and progress analytics. A card shows the mastery badge, the prerequisites (unmet ones are flagged), the effort, the overlap note, the exercise and mastery bar, the priority score with its reasons, the essential lessons and what to put off, the nine-step guide (Tier 1 only) and the quiz. The Roadmap page (`/roadmap/`) shows the tier of each phase, an "Essential" or "Skip for now" mark on each lesson, and the "Show my 80/20 path only" switch.
- **Mastery model:** `src/lib/mastery.ts` — a topic is `"mastered"` only after a quiz attempt scores ≥80%; merely visiting/reading a section only ever reaches `"visited"`. Visits are read from the site's *existing* progress stores (`src/lib/progress.ts` section keys for Parts, `src/lib/roadmap-schema.ts` lesson keys for Phases) — no parallel visit-tracking system was introduced.
- **Quiz engine:** extends the existing `src/lib/quiz.ts` (`scoreQuiz`, `recordBest`, the `quiz-scores` localStorage store) with new quiz content keyed by Ultralearning topic id, instead of building a second store.
- **Spaced repetition:** `src/lib/spaced-repetition.ts` sets the review stages: same day, 1 day, 3 days, 7 days and 30 days. There is one `localStorage` entry for each topic (`spaced-repetition` key), wired through `src/components/progress/useProgress.ts` (`recordUltraQuizAttempt`, `useReviewSchedule`). A pass moves a topic to the next stage only when its review is due. A pass before that earns nothing, so cramming cannot move the schedule. A failed review sends the topic back to the same-day stage.

## 5. How the priority score works

Every topic has a priority score from 0 to 100. The score is open. You can see each part of it on the dashboard and in the table below.

### Formula

```
score = 100 × ( Σ weight × rating − 1 ) / 4
```

Each of four factors has a rating from 1 to 5. A topic with all 1s scores 0. A topic with all 5s scores 100.

| Factor | Weight | What it measures | Who sets it |
|---|---|---|---|
| Relevance | 30% | How close the topic is to the learner's work: agentic QA, Claude Code, MCP, Playwright, RAG/LLM/agent testing, evals, red teaming, CI/CD, Linux/Docker | Written judgment, with a reason |
| Frequency | 20% | How often the learner will use the topic | Written judgment, with a reason |
| Impact | 30% | How much the topic improves the learner's results | Written judgment, with a reason |
| Dependency | 20% | How many other topics need this one | Computed from the prerequisite graph |

The weights add up to 100%. They sit in `PRIORITY_WEIGHTS` in `src/lib/priority.ts`. Relevance and impact carry the most weight. They say how much a topic helps the target role. Frequency and dependency are supporting factors.

### Dependency rule

The dependency rating is not a guess. The code counts every topic that needs this one, directly or through other prerequisites. It then maps the count to a rating:

| Topics that need it (direct or indirect) | Rating |
|---|---|
| 0 | 1 |
| 1–2 | 2 |
| 3–5 | 3 |
| 6–10 | 4 |
| 11 or more | 5 |

For example, `llm-fundamentals` has 24 dependents, so it gets 5. A topic that no other topic needs gets 1.

### Why difficulty is excluded

A hard topic is not a more important topic. Math and from-scratch model building are hard. They do not help a QA/SDET test agents more. If difficulty raised the score, hard and rare topics would rise in the list. If difficulty lowered the score, the hardest core topics would fall.

So difficulty is rated from 1 to 5 and shown, but it is not in the formula. It tells you how much effort a topic costs. Use it to plan time, not to rank importance.

The dashboard also shows `learningEfficiency`. This is the score divided by the study hours. Use it to order topics inside one tier.

### Checks on the tiers

- Each topic has a written reason for each of its four judged ratings (relevance, frequency, impact, difficulty).
- The mean score must fall from Tier 1 to Tier 2 to Tier 3 to Tier 4. A test checks this.
- A topic is an outlier if its score is below the mean of the next tier (Tiers 1 and 2) or above the mean of the previous tier (Tiers 3 and 4). A test allows at most 25% outliers. Each outlier needs a written `tierNote`. This repo has no outliers by that rule. Three topics have a `tierNote` anyway, because their score is closer to the neighbouring tier: `18-ethics-safety-alignment`, `02-ml-fundamentals` and `01-math-foundations`.
- `recommendNext` offers only topics whose prerequisites are mastered. It orders them by score, best first.

### Score of every topic

Scores are rounded. This table is generated from the real code (`topicPriority`), not typed by hand. Each topic is listed by tier, then by score.

| Tier | Topic id | Score | Relevance | Frequency | Impact | Dependency | Difficulty | Hours | Points per hour |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `llm-fundamentals` | 93 | 5 | 5 | 4 | 5 | 2 | 5 | 18.5 |
| 1 | `13-tools-and-protocols` | 90 | 5 | 5 | 5 | 3 | 3 | 12 | 7.5 |
| 1 | `11-llm-engineering` | 88 | 5 | 5 | 4 | 4 | 3 | 10 | 8.8 |
| 1 | `14-agent-engineering` | 85 | 5 | 4 | 5 | 3 | 4 | 14 | 6.1 |
| 1 | `agents-and-agentic-systems` | 80 | 5 | 4 | 5 | 2 | 3 | 6 | 13.3 |
| 1 | `evaluation-engineering` | 80 | 5 | 4 | 5 | 2 | 3 | 5 | 16.0 |
| 1 | `tool-use-and-integrations` | 73 | 5 | 5 | 4 | 1 | 2 | 4 | 18.1 |
| 2 | `prompt-engineering` | 70 | 4 | 5 | 4 | 2 | 2 | 6 | 11.7 |
| 2 | `rag-knowledge-systems` | 60 | 4 | 3 | 4 | 2 | 4 | 9 | 6.7 |
| 2 | `context-engineering` | 60 | 4 | 4 | 4 | 1 | 3 | 6 | 10.0 |
| 2 | `safety-security-and-guardrails` | 60 | 4 | 3 | 4 | 2 | 4 | 6 | 10.0 |
| 2 | `16-multi-agent-and-swarms` | 55 | 4 | 3 | 4 | 1 | 5 | 10 | 5.5 |
| 2 | `llmops-and-observability` | 55 | 4 | 3 | 4 | 1 | 3 | 7 | 7.9 |
| 2 | `00-setup-and-tooling` | 55 | 3 | 4 | 3 | 3 | 1 | 4 | 13.7 |
| 2 | `17-infrastructure-and-production` | 53 | 3 | 3 | 4 | 2 | 3 | 12 | 4.4 |
| 2 | `15-autonomous-systems` | 48 | 3 | 3 | 4 | 1 | 4 | 9 | 5.3 |
| 2 | `deploying-and-operating-ai-systems` | 48 | 4 | 3 | 3 | 1 | 3 | 7 | 6.8 |
| 2 | `10-llms-from-scratch` | 45 | 3 | 2 | 3 | 3 | 5 | 14 | 3.2 |
| 2 | `18-ethics-safety-alignment` | 35 | 3 | 2 | 3 | 1 | 2 | 10 | 3.5 |
| 3 | `02-ml-fundamentals` | 43 | 2 | 2 | 3 | 4 | 4 | 14 | 3.0 |
| 3 | `inference` | 40 | 3 | 2 | 3 | 2 | 3 | 5 | 8.0 |
| 3 | `system-design` | 35 | 3 | 2 | 3 | 1 | 4 | 16 | 2.2 |
| 3 | `ai-application-architecture` | 35 | 3 | 2 | 3 | 1 | 2 | 4 | 8.8 |
| 3 | `cost-and-performance-optimization` | 35 | 3 | 2 | 3 | 1 | 3 | 4 | 8.8 |
| 3 | `19-capstone-projects` | 35 | 3 | 2 | 3 | 1 | 5 | 20 | 1.8 |
| 3 | `07-transformers-deep-dive` | 28 | 2 | 1 | 3 | 2 | 5 | 10 | 2.8 |
| 3 | `03-deep-learning-core` | 25 | 2 | 1 | 2 | 3 | 5 | 9 | 2.8 |
| 3 | `fine-tuning-roadmap` | 22 | 2 | 1 | 3 | 1 | 4 | 8 | 2.8 |
| 3 | `08-generative-ai` | 20 | 2 | 2 | 2 | 1 | 4 | 8 | 2.5 |
| 3 | `05-nlp-foundations-to-advanced` | 15 | 2 | 1 | 2 | 1 | 4 | 12 | 1.2 |
| 3 | `ai-engineering-book` | 15 | 2 | 1 | 2 | 1 | 2 | 10 | 1.5 |
| 4 | `01-math-foundations` | 23 | 1 | 1 | 2 | 4 | 5 | 18 | 1.3 |
| 4 | `04-computer-vision` | 13 | 1 | 1 | 2 | 2 | 4 | 16 | 0.8 |
| 4 | `12-multimodal-ai` | 13 | 1 | 1 | 2 | 2 | 4 | 14 | 0.9 |
| 4 | `09-reinforcement-learning` | 8 | 1 | 1 | 2 | 1 | 5 | 8 | 0.9 |
| 4 | `multimodal-engineering` | 8 | 1 | 1 | 2 | 1 | 2 | 4 | 1.9 |
| 4 | `06-speech-and-audio` | 0 | 1 | 1 | 1 | 1 | 4 | 10 | 0.0 |
| 4 | `visual-learning-resources` | 0 | 1 | 1 | 1 | 1 | 1 | 3 | 0.0 |

## 6. The nine Ultralearning techniques and how this site applies them

The method comes from Scott Young's *Ultralearning*. Each technique has a concrete part in this site.

| Technique | What it means | How this site applies it |
|---|---|---|
| Metalearning | Plan before you learn. Map the field and find what matters. | The content audit in section 1, the four tiers, the prerequisite graph and the priority score. They show what to learn first and why. |
| Focus | Cut distraction and work in deep sessions. | Tier 1 comes first. Each topic has an effort estimate in hours, so you can plan one clear session. `recommendNext` offers only a few topics at once, and only those whose prerequisites you have mastered. |
| Directness | Learn by doing the real task. | Every topic has a practical exercise tied to QA work: test an agent, stub an MCP server, write an eval. The mastery criteria say what "done" looks like. |
| Drill | Train the weak part of a skill in isolation. | Each Tier 1 guide has three drills (basic, intermediate, advanced), and each drill says when it is done. The weak areas view points to topics with a low quiz score. |
| Retrieval | Test yourself instead of re-reading. | Each Tier 1 and Tier 2 topic has a self-check quiz. A topic counts as mastered only after a score of 80% or more. Guessing by answer position or by option length cannot reach that bar, and a test checks it. Each Tier 1 guide also has five recall questions with hidden answers. Reading alone never gives mastery. |
| Feedback | Get fast, honest, specific feedback. | The quiz shows the right answer, the reason and the repo file it comes from after each question. The score and the weak areas list show where you lost points. Each Tier 1 guide ends with a mastery test and its pass criteria. |
| Retention | Do not forget what you learned. | Spaced repetition: reviews return after the same day, 1 day, 3 days, 7 days and 30 days. The dashboard lists what is due. A review counts only when it is due. |
| Intuition | Build a deep feel for why things work. | Topics such as `10-llms-from-scratch` and `07-transformers-deep-dive` explain how a model works inside. The "understand" lists focus on why, not only on how. |
| Experimentation | Try new methods and compare them. | Exercises ask you to change one thing, such as a prompt, a chunk size or a guardrail, and measure the result. The priority ratings can change as your goals change. |

## 7. The essential path at lesson level

The tiers rank whole topics. This section goes one level down. For each lesson phase it names the lessons to read first and the groups of lessons to put off. In a Tier 1 or Tier 2 phase, a lesson is in one of three groups: essential, put off by name (with a reason), or extra depth (neither). The data is in `src/data/ultralearning-core.ts`. The Learning Dashboard shows it on each phase card. The Roadmap page marks each lesson "Essential" or "Skip for now", and it has a "Show my 80/20 path only" switch.

Nothing is deleted. A lesson that is put off keeps its page and its link, and the reason says when to come back to it. The extra-depth lessons are for a learner who wants more of a topic after the essential lessons. `docs/ultralearning-inventory.md` lists every lesson with its role.

### How the picks were made

- Every lesson that a quiz question cites is a pick. The quiz never asks about a lesson that the path leaves out. A test checks this.
- The rest of a Tier 1 or Tier 2 phase is chosen for the work of an AI-ready QA/SDET: build and test agents and tool servers, evaluate and attack them, and run them in CI and production.
- The picks add up to about the `effortHours` of the topic. A test checks that the sum is between 50% and 150% of it.
- No Tier 1 or Tier 2 phase of 25 lessons or more has picks for more than 40% of its lessons.
- A Tier 3 or Tier 4 phase gets a short starter list. It says where to begin if a task needs the topic.
- A pick or a put-off range that names a lesson that does not exist stops `next build`.
- The tables below come from `node scripts/generate-core-path-table.mjs`. Run it again after a change to the picks.
- `docs/ultralearning-inventory.md` lists all 542 lessons and the 153 sections of the 18 Parts, with the tier and the role of each. It comes from `node scripts/ultralearning-inventory.mjs`. Use `--check` to see if the file is current.

<!-- core-path:start -->

#### Picks and put-off lessons of every phase

Times are the lesson estimates. Tier 1 and Tier 2 picks are the essential path. Tier 3 and Tier 4 picks are the starter list. In a Tier 1 or Tier 2 phase, every other lesson is either put off by name (with a reason) or extra depth. A Tier 3 or Tier 4 phase is put off as a whole.

| Tier | Phase | Lessons | Phase time | Picks | Time of the picks | Share of the time | Put off | Time put off | Extra depth | Time of the extra depth |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `11-llm-engineering` | 17 | 18.8 h | 9 | 9.5 h | 51% | 8 | 9.3 h | 0 | 0.0 h |
| 1 | `13-tools-and-protocols` | 45 | 75.7 h | 10 | 11.1 h | 15% | 35 | 64.6 h | 0 | 0.0 h |
| 1 | `14-agent-engineering` | 54 | 56.4 h | 13 | 13.3 h | 24% | 24 | 26.4 h | 17 | 16.7 h |
| 2 | `00-setup-and-tooling` | 13 | 15.5 h | 4 | 5.0 h | 32% | 4 | 5.0 h | 5 | 5.5 h |
| 2 | `10-llms-from-scratch` | 24 | 28.4 h | 9 | 12.3 h | 43% | 13 | 14.2 h | 2 | 2.0 h |
| 2 | `15-autonomous-systems` | 22 | 20.0 h | 9 | 8.0 h | 40% | 13 | 12.0 h | 0 | 0.0 h |
| 2 | `16-multi-agent-and-swarms` | 25 | 29.3 h | 8 | 9.3 h | 32% | 11 | 13.0 h | 6 | 7.0 h |
| 2 | `17-infrastructure-and-production` | 29 | 30.5 h | 11 | 11.3 h | 37% | 11 | 12.3 h | 7 | 7.0 h |
| 2 | `18-ethics-safety-alignment` | 30 | 30.8 h | 9 | 9.0 h | 29% | 18 | 19.0 h | 3 | 2.8 h |
| 3 | `02-ml-fundamentals` | 21 | 26.3 h | 9 | 11.8 h | 45% | 0 | 0.0 h | — | — |
| 3 | `03-deep-learning-core` | 13 | 14.5 h | 8 | 8.5 h | 59% | 0 | 0.0 h | — | — |
| 3 | `05-nlp-foundations-to-advanced` | 29 | 30.5 h | 11 | 11.5 h | 38% | 0 | 0.0 h | — | — |
| 3 | `07-transformers-deep-dive` | 16 | 16.3 h | 8 | 8.5 h | 52% | 0 | 0.0 h | — | — |
| 3 | `08-generative-ai` | 15 | 15.5 h | 6 | 6.5 h | 42% | 0 | 0.0 h | — | — |
| 3 | `19-capstone-projects` | 85 | 627.0 h | 13 | 19.5 h | 3% | 57 | 585.0 h | — | — |
| 4 | `01-math-foundations` | 22 | 22.5 h | 8 | 7.5 h | 33% | 0 | 0.0 h | — | — |
| 4 | `04-computer-vision` | 28 | 31.3 h | 8 | 8.0 h | 26% | 0 | 0.0 h | — | — |
| 4 | `06-speech-and-audio` | 17 | 18.5 h | 6 | 7.0 h | 38% | 0 | 0.0 h | — | — |
| 4 | `09-reinforcement-learning` | 12 | 13.0 h | 5 | 5.3 h | 40% | 0 | 0.0 h | — | — |
| 4 | `12-multimodal-ai` | 25 | 67.0 h | 5 | 15.0 h | 22% | 0 | 0.0 h | — | — |

Tier 1 and Tier 2 phases: 259 lessons and 305.3 h in all. The picks are 82 lessons and 88.7 h (29% of the time). 137 lessons (175.7 h) are put off by name. 40 lessons (40.9 h) are extra depth: neither essential nor put off by name.

#### Lessons that are put off, largest first

| Phase | Lessons | Count | Time | Why it is put off |
|---|---|---|---|---|
| `19-capstone-projects` | 1–17 | 17 | 525.0 h | Full capstones of 25 to 40 hours each. Pick one that matches your own Agentic QA project, and do it after Tier 1. |
| `19-capstone-projects` | 30–63 | 34 | 51.0 h | From-scratch model training, research agents and multimodal builds. Out of scope for QA/SDET work. |
| `13-tools-and-protocols` | 32–45 | 14 | 32.4 h | Binary reverse engineering. This is out of scope for QA/SDET work. Come back only for a security or binary-analysis role. |
| `13-tools-and-protocols` | 23–31 | 9 | 17.2 h | A capstone, plus the advanced skills and MCP operations lessons. Come back when you ship skills or servers to a team. |
| `10-llms-from-scratch` | 14–34 | 11 | 11.7 h | Architecture and systems research (speculative decoding, sparse attention, DualPipe, DeepSeek-V3, Jamba, gradient checkpointing). Come back for model-internals work. |
| `16-multi-agent-and-swarms` | 14–21 | 8 | 10.3 h | Research-level coordination (consensus, voting, negotiation, simulation, swarm optimization, MARL, agent economies). Come back for research work. |
| `14-agent-engineering` | 47–54 | 8 | 9.2 h | Product discovery and delivery metrics. This is out of scope for building and testing agents. Come back for a product role. |
| `19-capstone-projects` | 76–81 | 6 | 9.0 h | Distributed training from scratch. For model builders. |
| `18-ethics-safety-alignment` | 5–11 | 7 | 7.5 h | Alignment research (constitutional AI, deceptive alignment, sleeper agents, scheming, AI control, scalable oversight). Come back for safety research. |
| `15-autonomous-systems` | 2–8 | 7 | 7.0 h | Self-improving agents and AI-scientist research. Come back for research work. |
| `17-infrastructure-and-production` | 3–7 | 5 | 5.8 h | GPU autoscaling and serving internals (vLLM, EAGLE-3, SGLang, TensorRT-LLM). For ML platform engineers. |
| `13-tools-and-protocols` | 11–14 | 4 | 5.0 h | Advanced MCP features (sampling, roots, async tasks, apps). Come back when a server you build needs one. |
| `14-agent-engineering` | 8–11 | 4 | 5.0 h | Memory and planning variants (sleep-time compute, Mem0, skill libraries, HTN). Come back after lesson 7, if you build agent memory. |
| `15-autonomous-systems` | 17–22 | 6 | 5.0 h | Policy-level safety frameworks (RSP, preparedness, METR, CAIS). Phase 18 covers the practical side. |
| `18-ethics-safety-alignment` | 21–24 | 4 | 4.5 h | Fairness criteria, privacy, watermarking and regulation. Come back when a project needs compliance work. |
| `13-tools-and-protocols` | 16–18 | 3 | 4.3 h | OAuth, gateways and production auth. Come back when you deploy a shared or remote server. |
| `17-infrastructure-and-production` | 9–12 | 4 | 4.3 h | Quantization, cold starts, multi-region KV and edge inference. For ML platform engineers. |
| `14-agent-engineering` | 14–16 | 3 | 3.5 h | Other agent frameworks. Learn one (the Claude Agent SDK, lesson 17). Come back when a project uses another. |
| `13-tools-and-protocols` | 19–21 | 3 | 3.3 h | A2A is repeated in Phase 16, OpenTelemetry in Phase 14, and routing is a niche. Read each once, where it is used. |
| `18-ethics-safety-alignment` | 17–19 | 3 | 3.0 h | Frontier-model risk evaluation and model welfare. Policy work, not application testing. |
| `16-multi-agent-and-swarms` | 2–4 | 3 | 2.8 h | Heritage and theory (FIPA-ACL, protocols, the primitive model). Come back for the background. |
| `18-ethics-safety-alignment` | 26–28 | 3 | 2.8 h | Documentation, provenance and the research ecosystem. Come back for governance work. |
| `13-tools-and-protocols` | 3–4 | 2 | 2.5 h | Parallel calls and structured output. Structured output is also taught in Phase 11. Come back when a task needs streaming calls. |
| `00-setup-and-tooling` | 8–9 | 2 | 2.5 h | Editor setup and data management. Use your own editor. Come back for data work. |
| `14-agent-engineering` | 4–5 | 2 | 2.3 h | Research variants of reasoning (tree search, self-refine). Come back if you build a planner. |
| `17-infrastructure-and-production` | 17–18 | 2 | 2.3 h | Disaggregated serving and the vLLM production stack. For ML platform engineers. |
| `11-llm-engineering` | 13 | 1 | 2.0 h | A 2-hour build of a full app. Do it when you start a project of your own. |
| `11-llm-engineering` | 16–17 | 2 | 2.0 h | Agent frameworks are taught in Phase 14. Read them there. |
| `14-agent-engineering` | 19–20 | 2 | 2.0 h | Research benchmarks (SWE-bench, GAIA, WebArena, OSWorld). Come back when you compare agents. |
| `14-agent-engineering` | 23–24 | 2 | 1.8 h | OpenTelemetry for GenAI is repeated in Phase 13, and the LLMOps and Observability Part covers platforms. Read it once there. |
| `11-llm-engineering` | 4 | 1 | 1.3 h | Embeddings are covered inside the RAG lessons and the RAG Part. Read them when you build retrieval. |
| `11-llm-engineering` | 8 | 1 | 1.3 h | Fine-tuning is Tier 3. Start from the Fine-Tuning Roadmap Part when a task needs it. |
| `11-llm-engineering` | 14 | 1 | 1.3 h | MCP is taught in depth in Phase 13. Read it there, once. |
| `00-setup-and-tooling` | 3 | 1 | 1.3 h | GPU and cloud setup. You do not need a GPU to test agents. |
| `00-setup-and-tooling` | 5 | 1 | 1.3 h | Jupyter notebooks. A data-science tool, not a test-automation tool. |
| `10-llms-from-scratch` | 3 | 1 | 1.3 h | Data pipelines for pre-training. For model builders. |
| `10-llms-from-scratch` | 5 | 1 | 1.3 h | Scaling and distributed training. For model builders. |
| `18-ethics-safety-alignment` | 30 | 1 | 1.3 h | Dual-use risk. Policy work, not application testing. |
| `14-agent-engineering` | 22 | 1 | 1.0 h | Voice agents are a niche. Come back for a voice project. |
| `14-agent-engineering` | 25 | 1 | 1.0 h | Multi-agent debate is taught in Phase 16. |
| `11-llm-engineering` | 2 | 1 | 0.8 h | Few-shot and chain-of-thought are covered by the Prompt Engineering Part. Read it there. |
| `11-llm-engineering` | 11 | 1 | 0.8 h | Cost caching overlaps lesson 15 on prompt caching. Read it when you tune cost. |
| `14-agent-engineering` | 18 | 1 | 0.8 h | Two more runtimes (Agno, Mastra). Come back when a project uses one. |

<!-- core-path:end -->

## 8. How a Tier 1 topic is taught

Each Tier 1 topic has a guide in nine steps. The guide is in `src/data/ultralearning-guides.ts`. It opens from the topic card on the Learning Dashboard.

| Step | What it gives you |
|---|---|
| 1. What is it? | The topic in plain English. |
| 2. Why a QA engineer cares | How it connects to testing and to agents. |
| 3. The 20% that matters | The few ideas to learn first. |
| 4. Technical understanding | An explanation, a diagram and code that runs. |
| 5. Direct application | A small build that uses the topic. |
| 6. Drills | Three drills (basic, intermediate, advanced). Each says when it is done. |
| 7. Active recall | Five questions. The answers stay hidden until you open them. |
| 8. Mastery test | A problem to solve alone, with pass criteria. |
| 9. Real-world use | How the topic fits your Agentic QA workflow. |

Every guide lists its official sources and the date when the claims were last checked against them. Tier 2 topics use the shorter form: why it matters, what to understand, what to do, an exercise, a mastery bar and a quiz.
