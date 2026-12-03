# Overlapping content report

Snapshot of 2026-12-02. It covers both apps: 542 lessons of the AI Engineering Roadmap and 313 pages of the AI Testing Guide that have a text file. The guide's Linux pages are defined in code, so they are not measured.

## How the overlap is measured

- The score is the TF-IDF cosine similarity of the prose of two lessons or pages. Code blocks, front matter and markup are removed first.
- 1.00 means the same words in the same proportions. Pages of one series score high because they share a vocabulary. A high score is a flag for a person to read both pages. It is not proof of a copy.
- 601 pairs score 0.30 or more. 123 score 0.40 or more. 21 score 0.50 or more.
- The tables list pairs of 0.40 or more. A pair inside one module or phase is listed from 0.50, because a series repeats its own words.
- Every label in square brackets comes from the live data of the apps (`lib/ultralearning/core.ts` in the guide, `src/data/ultralearning-core.ts` in the roadmap). "Core" means the page is on the essential path. "Put off" means the module is essential but the page is not. "Put off as a whole" means the topic is Tier 3 or Tier 4.
- Nothing is deleted. The report says what to read, not what to remove.
- To repeat the measurement, run the two scripts in `docs/learning-system/tools/` of the roadmap repo. The first line of each script shows the command.

## 1. Overlaps that change your study path

At least one of the two pages is core. 36 pairs.

| Overlap | First | Second | What to do |
|---|---|---|---|
| 0.68 | guide agentic-qa/playwright-with-claude: Playwright Automation with Claude [Tier 1 · core] | guide sdet/playwright-ui: UI Automation with Playwright [Tier 2 · core] | Both are core. Read `agentic-qa/playwright-with-claude` (Tier 1) first. Skim the repeated parts of the other. |
| 0.58 | guide ai-agents/observability-and-evals: Observability and Evals [Tier 2 · core] | guide ai-concepts/observability: Observability for AI Agents [Tier 3 · put off as a whole] | Read `ai-agents/observability-and-evals` (core). `ai-concepts/observability` is Tier 3 and repeats it. |
| 0.57 | guide ai-agents/agent-basics: What an AI Agent Is [Tier 2 · core] | guide ai-concepts/agentic-loops: Agentic Loops [Tier 3 · put off as a whole] | Read `ai-agents/agent-basics` (core). `ai-concepts/agentic-loops` is Tier 3 and repeats it. |
| 0.56 | roadmap 13-tools-and-protocols #6: MCP Fundamentals: Stateless Requests and JSON-RPC [Tier 1 · core] | roadmap 13-tools-and-protocols #7: Building an MCP Server: Stateless Python and TypeScript [Tier 1 · core] | Same module. Both are core. Read them in order and skim the repeated parts of the second. |
| 0.56 | guide agentic-qa/multi-agent-qa: A Multi-Agent QA System [Tier 1 · core] | guide extend/subagents: Subagents [Tier 1 · core] | Both are core and have the same tier. Skim the repeated parts of the page that you read second. |
| 0.55 | roadmap 05-nlp-foundations-to-advanced #19: Subword Tokenization — BPE, WordPiece, Unigram, SentencePiece [Tier 3 · starter] | roadmap 10-llms-from-scratch #1: Tokenizers — BPE, WordPiece, SentencePiece [Tier 2 · core] | Read `10-llms-from-scratch#1` (core). `05-nlp-foundations-to-advanced#19` is Tier 3 and repeats it. |
| 0.55 | roadmap 11-llm-engineering #14: Model Context Protocol (MCP) [Tier 1 · put off] | roadmap 13-tools-and-protocols #6: MCP Fundamentals: Stateless Requests and JSON-RPC [Tier 1 · core] | Read `13-tools-and-protocols#6` (core). `11-llm-engineering#14` is put off and repeats it. |
| 0.52 | guide case-study/codebase-tour: The dMoney Codebase [Tier 2 · core] | guide case-study/overview: The Practice Project [Tier 2 · core] | Same module. Both are core. Read them in order and skim the repeated parts of the second. |
| 0.52 | guide ai-agents/stop-check: The Stop Check [Tier 2 · core] | guide ai-concepts/agentic-loops: Agentic Loops [Tier 3 · put off as a whole] | Read `ai-agents/stop-check` (core). `ai-concepts/agentic-loops` is Tier 3 and repeats it. |
| 0.50 | guide agentic-qa/claude-for-qa: Claude for Professional QA [Tier 1 · core] | guide foundations/how-claude-code-works: How Claude Code Works [Tier 2 · core] | Both are core. Read `agentic-qa/claude-for-qa` (Tier 1) first. Skim the repeated parts of the other. |
| 0.50 | guide ai-concepts/agentic-loops: Agentic Loops [Tier 3 · put off as a whole] | guide harness/agent-loop: Agent Loop [Tier 1 · core] | Read `harness/agent-loop` (core). `ai-concepts/agentic-loops` is Tier 3 and repeats it. |
| 0.49 | guide foundations/test-design: Test Design with Claude [Tier 2 · core] | guide fundamentals/black-box: Black-Box Techniques [Tier 3 · put off as a whole] | Read `foundations/test-design` (core). `fundamentals/black-box` is Tier 3 and repeats it. |
| 0.48 | guide ai-agents/agent-basics: What an AI Agent Is [Tier 2 · core] | guide harness/agent-loop: Agent Loop [Tier 1 · core] | Both are core. Read `harness/agent-loop` (Tier 1) first. Skim the repeated parts of the other. |
| 0.47 | guide ai-engineering/prompt-engineering: Prompt Engineering [Tier 2 · core] | guide ai-skills/prompting: Prompting [Tier 3 · put off as a whole] | Read `ai-engineering/prompt-engineering` (core). `ai-skills/prompting` is Tier 3 and repeats it. |
| 0.47 | roadmap 11-llm-engineering #14: Model Context Protocol (MCP) [Tier 1 · put off] | roadmap 13-tools-and-protocols #7: Building an MCP Server: Stateless Python and TypeScript [Tier 1 · core] | Read `13-tools-and-protocols#7` (core). `11-llm-engineering#14` is put off and repeats it. |
| 0.47 | guide ai-concepts/evals: Evals [Tier 3 · put off as a whole] | guide ai-engineering/model-evaluation: Model Evaluation [Tier 2 · core] | Read `ai-engineering/model-evaluation` (core). `ai-concepts/evals` is Tier 3 and repeats it. |
| 0.47 | guide ai-agents/build-context: Build Context [Tier 2 · core] | guide harness/context-management: Context Management [Tier 1 · core] | Both are core. Read `harness/context-management` (Tier 1) first. Skim the repeated parts of the other. |
| 0.45 | guide agentic-qa/qa-workspace: QA Workspace & Tooling [Tier 1 · core] | guide extend/plugins: Plugins & Marketplaces [Tier 1 · core] | Both are core and have the same tier. Skim the repeated parts of the page that you read second. |
| 0.45 | roadmap 11-llm-engineering #14: Model Context Protocol (MCP) [Tier 1 · put off] | roadmap 13-tools-and-protocols #9: MCP Transports: stdio and Stateless Streamable HTTP [Tier 1 · core] | Read `13-tools-and-protocols#9` (core). `11-llm-engineering#14` is put off and repeats it. |
| 0.45 | guide ai-agents/guardrails: Guardrails [Tier 2 · core] | guide ai-concepts/guardrails: Guardrails [Tier 3 · put off as a whole] | Read `ai-agents/guardrails` (core). `ai-concepts/guardrails` is Tier 3 and repeats it. |
| 0.44 | guide getting-started/permission-modes: Permission Modes [Tier 2 · core] | guide harness/permissions-and-sandboxing: Permissions and Sandboxing [Tier 1 · core] | Both are core. Read `harness/permissions-and-sandboxing` (Tier 1) first. Skim the repeated parts of the other. |
| 0.44 | guide ai-agents/observability-and-evals: Observability and Evals [Tier 2 · core] | guide ai-concepts/evals: Evals [Tier 3 · put off as a whole] | Read `ai-agents/observability-and-evals` (core). `ai-concepts/evals` is Tier 3 and repeats it. |
| 0.43 | roadmap 11-llm-engineering #14: Model Context Protocol (MCP) [Tier 1 · put off] | roadmap 13-tools-and-protocols #10: MCP Resources and Prompts: Addressable Context for Stateless Servers [Tier 1 · core] | Read `13-tools-and-protocols#10` (core). `11-llm-engineering#14` is put off and repeats it. |
| 0.43 | roadmap 10-llms-from-scratch #8: DPO — Direct Preference Optimization [Tier 2 · core] | roadmap 18-ethics-safety-alignment #3: Direct Preference Optimization Family [Tier 2 · put off] | Read `10-llms-from-scratch#8` (core). `18-ethics-safety-alignment#3` is put off and repeats it. |
| 0.43 | guide ai-agents/guardrails: Guardrails [Tier 2 · core] | guide harness/permissions-and-sandboxing: Permissions and Sandboxing [Tier 1 · core] | Both are core. Read `harness/permissions-and-sandboxing` (Tier 1) first. Skim the repeated parts of the other. |
| 0.43 | guide ai-agents/memory: Memory [Tier 2 · core] | guide harness/context-management: Context Management [Tier 1 · core] | Both are core. Read `harness/context-management` (Tier 1) first. Skim the repeated parts of the other. |
| 0.42 | guide agentic-qa/playwright-framework: Playwright Framework & the Agentic QA Workflow [Tier 1 · core] | guide automate/playwright: Browser Testing with Playwright [Tier 1 · core] | Both are core and have the same tier. Skim the repeated parts of the page that you read second. |
| 0.41 | guide ai-agents/build-context: Build Context [Tier 2 · core] | guide ai-engineering/context-engineering: Context Engineering [Tier 2 · core] | Both are core and have the same tier. Skim the repeated parts of the page that you read second. |
| 0.41 | roadmap 11-llm-engineering #14: Model Context Protocol (MCP) [Tier 1 · put off] | roadmap 13-tools-and-protocols #8: Building an MCP Client: Discovery, Routing, and Dual-Era Fallback [Tier 1 · core] | Read `13-tools-and-protocols#8` (core). `11-llm-engineering#14` is put off and repeats it. |
| 0.41 | guide automate/headless: Headless & CI [Tier 1 · core] | guide getting-started/permission-modes: Permission Modes [Tier 2 · core] | Both are core. Read `automate/headless` (Tier 1) first. Skim the repeated parts of the other. |
| 0.41 | roadmap 05-nlp-foundations-to-advanced #20: Structured Outputs & Constrained Decoding [Tier 3 · starter] | roadmap 11-llm-engineering #3: Structured Outputs [Tier 1 · core] | Read `11-llm-engineering#3` (core). `05-nlp-foundations-to-advanced#20` is Tier 3 and repeats it. |
| 0.41 | guide agentic-qa/qa-workspace: QA Workspace & Tooling [Tier 1 · core] | guide case-study/lessons: What to Fix in the Setup [Tier 2 · core] | Both are core. Read `agentic-qa/qa-workspace` (Tier 1) first. Skim the repeated parts of the other. |
| 0.41 | guide ai-concepts/guardrails: Guardrails [Tier 3 · put off as a whole] | guide harness/permissions-and-sandboxing: Permissions and Sandboxing [Tier 1 · core] | Read `harness/permissions-and-sandboxing` (core). `ai-concepts/guardrails` is Tier 3 and repeats it. |
| 0.41 | roadmap 05-nlp-foundations-to-advanced #14: Information Retrieval & Search [Tier 3 · starter] | roadmap 11-llm-engineering #7: Advanced RAG [Tier 1 · core] | Read `11-llm-engineering#7` (core). `05-nlp-foundations-to-advanced#14` is Tier 3 and repeats it. |
| 0.41 | guide agentic-qa/project-setup: Project, Jira, GitHub & MCP Setup [Tier 1 · core] | guide extend/mcp: MCP Servers [Tier 1 · core] | Both are core and have the same tier. Skim the repeated parts of the page that you read second. |
| 0.40 | guide ai-agents/observability-and-evals: Observability and Evals [Tier 2 · core] | guide ai-engineering/observability: Observability [Tier 2 · put off] | Read `ai-agents/observability-and-evals` (core). `ai-engineering/observability` is put off and repeats it. |

## 2. Overlaps between content that is put off

Neither page is core. 29 pairs across modules or phases, and 5 inside one module or phase. The table lists the 29 pairs with the highest score across modules.

| Overlap | First | Second | What to do |
|---|---|---|---|
| 0.63 | roadmap 07-transformers-deep-dive #16: Speculative Decoding — Draft, Verify, Repeat [Tier 3 · put off as a whole] | roadmap 10-llms-from-scratch #15: Speculative Decoding and EAGLE-3 [Tier 2 · put off] | Neither is core. Read one of the two when you need the topic. |
| 0.52 | roadmap 07-transformers-deep-dive #16: Speculative Decoding — Draft, Verify, Repeat [Tier 3 · put off as a whole] | roadmap 10-llms-from-scratch #25: Speculative Decoding and EAGLE [Tier 2 · put off] | Neither is core. Read one of the two when you need the topic. |
| 0.52 | guide ai-concepts/inference-economics: Inference Economics [Tier 3 · put off as a whole] | guide ai-engineering/cost-optimization: Cost Optimization [Tier 2 · put off] | Neither is core. Read one of the two when you need the topic. |
| 0.52 | roadmap 11-llm-engineering #14: Model Context Protocol (MCP) [Tier 1 · put off] | roadmap 19-capstone-projects #13: Stateless MCP Server with Registry and Governance [Tier 3 · put off as a whole] | Neither is core. Read one of the two when you need the topic. |
| 0.52 | roadmap 01-math-foundations #8: Optimization — Gradient Descent Family [Tier 4 · starter] | roadmap 03-deep-learning-core #6: Optimizers — SGD, Momentum, Adam, AdamW [Tier 3 · starter] | Neither is core. Read one of the two when you need the topic. |
| 0.49 | roadmap 04-computer-vision #10: Image Generation — Diffusion Models [Tier 4 · put off as a whole] | roadmap 08-generative-ai #6: Diffusion Models — DDPM from Scratch [Tier 3 · starter] | Neither is core. Read one of the two when you need the topic. |
| 0.49 | guide ai-concepts/mcp: Model Context Protocol (MCP) [Tier 3 · put off as a whole] | guide ai-skills/mcp-connectors: MCP Connectors [Tier 3 · put off as a whole] | Neither is core. Read one of the two when you need the topic. |
| 0.48 | roadmap 13-tools-and-protocols #20: OpenTelemetry GenAI [Tier 1 · put off] | roadmap 14-agent-engineering #23: OpenTelemetry GenAI Semantic Conventions [Tier 1 · put off] | Neither is core. Read one of the two when you need the topic. |
| 0.48 | roadmap 01-math-foundations #5: Chain Rule & Automatic Differentiation [Tier 4 · starter] | roadmap 03-deep-learning-core #3: Backpropagation from Scratch [Tier 3 · starter] | Neither is core. Read one of the two when you need the topic. |
| 0.48 | roadmap 04-computer-vision #18: Open-Vocabulary Vision — CLIP [Tier 4 · starter] | roadmap 12-multimodal-ai #2: CLIP and Contrastive Vision-Language Pretraining [Tier 4 · starter] | Neither is core. Read one of the two when you need the topic. |
| 0.48 | roadmap 11-llm-engineering #14: Model Context Protocol (MCP) [Tier 1 · put off] | roadmap 13-tools-and-protocols #11: MCP Model Input: Sampling Migration and Stateless MRTR [Tier 1 · put off] | Neither is core. Read one of the two when you need the topic. |
| 0.48 | guide ai-concepts/observability: Observability for AI Agents [Tier 3 · put off as a whole] | guide ai-engineering/observability: Observability [Tier 2 · put off] | Neither is core. Read one of the two when you need the topic. |
| 0.47 | roadmap 04-computer-vision #9: Image Generation — GANs [Tier 4 · put off as a whole] | roadmap 08-generative-ai #3: GANs — Generator vs Discriminator [Tier 3 · starter] | Neither is core. Read one of the two when you need the topic. |
| 0.47 | roadmap 04-computer-vision #14: Vision Transformers (ViT) [Tier 4 · starter] | roadmap 07-transformers-deep-dive #9: Vision Transformers (ViT) [Tier 3 · put off as a whole] | Neither is core. Read one of the two when you need the topic. |
| 0.47 | guide ai-engineering/fine-tuning: Fine-Tuning Models [Tier 2 · put off] | guide ai-skills/fine-tuning: Fine-Tuning [Tier 3 · put off as a whole] | Neither is core. Read one of the two when you need the topic. |
| 0.46 | roadmap 13-tools-and-protocols #17: Stateless MCP Gateways and Registry Admission [Tier 1 · put off] | roadmap 19-capstone-projects #13: Stateless MCP Server with Registry and Governance [Tier 3 · put off as a whole] | Neither is core. Read one of the two when you need the topic. |
| 0.46 | roadmap 09-reinforcement-learning #9: Reward Modeling & RLHF [Tier 4 · starter] | roadmap 18-ethics-safety-alignment #1: Instruction-Following as Alignment Signal [Tier 2 · put off] | Neither is core. Read one of the two when you need the topic. |
| 0.45 | roadmap 09-reinforcement-learning #10: Multi-Agent RL [Tier 4 · put off as a whole] | roadmap 16-multi-agent-and-swarms #20: MARL — MADDPG, QMIX, MAPPO [Tier 2 · put off] | Neither is core. Read one of the two when you need the topic. |
| 0.45 | roadmap 07-transformers-deep-dive #9: Vision Transformers (ViT) [Tier 3 · put off as a whole] | roadmap 12-multimodal-ai #1: Vision Transformers and the Patch-Token Primitive [Tier 4 · starter] | Neither is core. Read one of the two when you need the topic. |
| 0.43 | roadmap 06-speech-and-audio #5: Whisper — Architecture & Fine-Tuning [Tier 4 · starter] | roadmap 07-transformers-deep-dive #10: Audio Transformers — Whisper Architecture [Tier 3 · put off as a whole] | Neither is core. Read one of the two when you need the topic. |
| 0.43 | roadmap 05-nlp-foundations-to-advanced #19: Subword Tokenization — BPE, WordPiece, Unigram, SentencePiece [Tier 3 · starter] | roadmap 10-llms-from-scratch #2: Building a Tokenizer from Scratch [Tier 2 · put off] | Neither is core. Read one of the two when you need the topic. |
| 0.42 | roadmap 04-computer-vision #23: Diffusion Transformers & Rectified Flow [Tier 4 · put off as a whole] | roadmap 08-generative-ai #13: Flow Matching & Rectified Flows [Tier 3 · put off as a whole] | Neither is core. Read one of the two when you need the topic. |
| 0.42 | roadmap 11-llm-engineering #14: Model Context Protocol (MCP) [Tier 1 · put off] | roadmap 13-tools-and-protocols #17: Stateless MCP Gateways and Registry Admission [Tier 1 · put off] | Neither is core. Read one of the two when you need the topic. |
| 0.41 | roadmap 04-computer-vision #23: Diffusion Transformers & Rectified Flow [Tier 4 · put off as a whole] | roadmap 08-generative-ai #7: Latent Diffusion & Stable Diffusion [Tier 3 · starter] | Neither is core. Read one of the two when you need the topic. |
| 0.41 | roadmap 13-tools-and-protocols #31: MCP Conformance Engineering: Versioning, Evidence, and Operations [Tier 1 · put off] | roadmap 19-capstone-projects #13: Stateless MCP Server with Registry and Governance [Tier 3 · put off as a whole] | Neither is core. Read one of the two when you need the topic. |
| 0.41 | roadmap 11-llm-engineering #16: Agent State Machines — Graphs, Nodes, Checkpoints [Tier 1 · put off] | roadmap 14-agent-engineering #13: Stateful Graph Orchestration — Durable Execution and Checkpoints [Tier 1 · put off] | Neither is core. Read one of the two when you need the topic. |
| 0.40 | roadmap 13-tools-and-protocols #19: A2A Protocol [Tier 1 · put off] | roadmap 16-multi-agent-and-swarms #12: A2A — The Agent-to-Agent Protocol [Tier 2 · put off] | Neither is core. Read one of the two when you need the topic. |
| 0.40 | guide ai-concepts/subagents: Subagents and Multi-Agent Systems [Tier 3 · put off as a whole] | guide ai-engineering/agent-orchestration: Agent Orchestration [Tier 2 · put off] | Neither is core. Read one of the two when you need the topic. |
| 0.40 | roadmap 04-computer-vision #11: Stable Diffusion — Architecture & Fine-Tuning [Tier 4 · put off as a whole] | roadmap 08-generative-ai #7: Latent Diffusion & Stable Diffusion [Tier 3 · starter] | Neither is core. Read one of the two when you need the topic. |

## 3. Same title, different content

These pairs share a title but sit in different modules. A pair at 0.40 or more repeats its text, and it also appears in section 1 or 2. A pair below 0.40 shares only the title and teaches different things. Read the page that matches your task.

| Overlap | First | Second |
|---|---|---|
| 0.47 | roadmap 04-computer-vision #14: Vision Transformers (ViT) [Tier 4 · starter] | roadmap 07-transformers-deep-dive #9: Vision Transformers (ViT) [Tier 3 · put off as a whole] |
| 0.45 | guide ai-agents/guardrails: Guardrails [Tier 2 · core] | guide ai-concepts/guardrails: Guardrails [Tier 3 · put off as a whole] |
| 0.37 | guide ai-agents/guardrails: Guardrails [Tier 2 · core] | guide harness/guardrails: Guardrails [Tier 1 · core] |
| 0.31 | guide ai-engineering/tool-calling: Tool Calling [Tier 2 · core] | guide harness/tool-calling: Tool Calling [Tier 1 · core] |
| below 0.30 | roadmap 11-llm-engineering #3: Structured Outputs [Tier 1 · core] | guide ai-engineering/structured-outputs: Structured Outputs [Tier 2 · core] |
| below 0.30 | roadmap 11-llm-engineering #5: Context Engineering [Tier 1 · core] | guide ai-engineering/context-engineering: Context Engineering [Tier 2 · core] |
| below 0.30 | roadmap 11-llm-engineering #5: Context Engineering [Tier 1 · core] | guide ai-skills/context-engineering: Context Engineering [Tier 3 · put off as a whole] |
| below 0.30 | guide ai-engineering/context-engineering: Context Engineering [Tier 2 · core] | guide ai-skills/context-engineering: Context Engineering [Tier 3 · put off as a whole] |
| below 0.30 | roadmap 11-llm-engineering #14: Model Context Protocol (MCP) [Tier 1 · put off] | guide ai-concepts/mcp: Model Context Protocol (MCP) [Tier 3 · put off as a whole] |
| below 0.30 | guide ai-concepts/guardrails: Guardrails [Tier 3 · put off as a whole] | guide harness/guardrails: Guardrails [Tier 1 · core] |
| below 0.30 | guide ai-engineering/ai-agents: AI Agents [Tier 2 · put off] | guide ai-skills/ai-agents: AI Agents [Tier 3 · put off as a whole] |
| below 0.30 | guide architecture/observability: Monitoring and Observability [Tier 4 · put off as a whole] | guide devops/monitoring-observability: Monitoring and Observability [Tier 3 · put off as a whole] |

## 4. Content that does not fit your goals

These lessons and pages are not duplicates. They sit far from the goals of an AI-ready QA/SDET. The core path puts them off.

### Roadmap: the largest groups put off inside the essential phases

| Where | Lessons | Time | Why it is put off |
|---|---|---|---|
| roadmap 13-tools-and-protocols | 32 to 45 (14 lessons) | 32.4 h | Binary reverse engineering. This is out of scope for QA/SDET work. Come back only for a security or binary-analysis role. |
| roadmap 13-tools-and-protocols | 23 to 31 (9 lessons) | 17.2 h | A capstone, plus the advanced skills and MCP operations lessons. Come back when you ship skills or servers to a team. |
| roadmap 10-llms-from-scratch | 14 to 34 (11 lessons) | 11.7 h | Architecture and systems research (speculative decoding, sparse attention, DualPipe, DeepSeek-V3, Jamba, gradient checkpointing). Come back for model-internals work. |
| roadmap 16-multi-agent-and-swarms | 14 to 21 (8 lessons) | 10.3 h | Research-level coordination (consensus, voting, negotiation, simulation, swarm optimization, MARL, agent economies). Come back for research work. |
| roadmap 14-agent-engineering | 47 to 54 (8 lessons) | 9.2 h | Product discovery and delivery metrics. This is out of scope for building and testing agents. Come back for a product role. |
| roadmap 18-ethics-safety-alignment | 5 to 11 (7 lessons) | 7.5 h | Alignment research (constitutional AI, deceptive alignment, sleeper agents, scheming, AI control, scalable oversight). Come back for safety research. |
| roadmap 15-autonomous-systems | 2 to 8 (7 lessons) | 7.0 h | Self-improving agents and AI-scientist research. Come back for research work. |
| roadmap 17-infrastructure-and-production | 3 to 7 (5 lessons) | 5.8 h | GPU autoscaling and serving internals (vLLM, EAGLE-3, SGLang, TensorRT-LLM). For ML platform engineers. |
| roadmap 13-tools-and-protocols | 11 to 14 (4 lessons) | 5.0 h | Advanced MCP features (sampling, roots, async tasks, apps). Come back when a server you build needs one. |
| roadmap 14-agent-engineering | 8 to 11 (4 lessons) | 5.0 h | Memory and planning variants (sleep-time compute, Mem0, skill libraries, HTN). Come back after lesson 7, if you build agent memory. |
| roadmap 15-autonomous-systems | 17 to 22 (6 lessons) | 5.0 h | Policy-level safety frameworks (RSP, preparedness, METR, CAIS). Phase 18 covers the practical side. |
| roadmap 18-ethics-safety-alignment | 21 to 24 (4 lessons) | 4.5 h | Fairness criteria, privacy, watermarking and regulation. Come back when a project needs compliance work. |

### Roadmap: Tier 3 and Tier 4 phases (put off as a whole, each has a short starter list)

| Phase | Tier | Lessons | Time |
|---|---|---|---|
| roadmap 19-capstone-projects | 3 | 85 | 627.0 h |
| roadmap 12-multimodal-ai | 4 | 25 | 67.0 h |
| roadmap 04-computer-vision | 4 | 28 | 31.3 h |
| roadmap 05-nlp-foundations-to-advanced | 3 | 29 | 30.5 h |
| roadmap 02-ml-fundamentals | 3 | 21 | 26.3 h |
| roadmap 01-math-foundations | 4 | 22 | 22.5 h |
| roadmap 06-speech-and-audio | 4 | 17 | 18.5 h |
| roadmap 07-transformers-deep-dive | 3 | 16 | 16.3 h |
| roadmap 08-generative-ai | 3 | 15 | 15.5 h |
| roadmap 03-deep-learning-core | 3 | 13 | 14.5 h |
| roadmap 09-reinforcement-learning | 4 | 12 | 13.0 h |

### Guide: Tier 3 and Tier 4 modules (put off as a whole)

| Module | Tier | Pages | Reading time |
|---|---|---|---|
| guide devops | 3 | 24 | 12.7 h |
| guide course | 4 | 40 | 4.2 h |
| guide k6 | 3 | 20 | 2.8 h |
| guide fundamentals | 3 | 11 | 2.2 h |
| guide system-design | 4 | 15 | 2.1 h |
| guide architecture | 4 | 20 | 2.0 h |
| guide ai-skills | 3 | 20 | 2.0 h |
| guide ai-concepts | 3 | 9 | 1.2 h |
| guide security | 3 | 8 | 0.9 h |
| guide agent-memory | 3 | 7 | 0.8 h |
| guide linux | 3 | 12 | 0.0 h (12 pages have no MDX file) |
