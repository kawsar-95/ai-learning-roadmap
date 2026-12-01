// Lesson-level 80/20 picks for the 20 lesson phases of the roadmap.
//
// The Learning Dashboard tiers whole topics. This file goes one level down and says which lessons of a
// phase to read first (`core`) and which groups of lessons to put off (`skip`). Nothing is deleted: a
// skipped lesson keeps its page and its link, and the reason says when to come back to it.
//
// How the picks were made:
// - Every lesson that one of the topic's quiz questions cites is a pick, so the quiz never asks about a
//   lesson the path leaves out (tests/core-path.test.ts checks this).
// - The rest of a Tier 1 or Tier 2 topic is chosen for what an AI-ready QA/SDET does with it: build and
//   test agents and tool servers, evaluate and attack them, and run them in CI and production.
// - The picks add up to about the topic's `effortHours` (the same test checks that too).
// - Tier 3 and Tier 4 phases get a short `starter` list: where to begin if a task needs the topic.
//
// No imports, so client components and `node --test` can use it. `n` is the lesson number in
// src/data/roadmap-lessons.json; titles and minutes are read from there, never copied here.

export type CorePick = { n: number; why: string };
/** An inclusive range of lesson numbers to put off, with the reason and when to come back. */
export type SkipGroup = { from: number; to: number; reason: string };
export type PhasePath = { core: CorePick[]; skip: SkipGroup[] };

export const PHASE_PATHS: Record<string, PhasePath> = {
  // ---------- Tier 1 ----------
  "11-llm-engineering": {
    core: [
      { n: 1, why: "The prompt craft every later lesson builds on." },
      { n: 3, why: "Typed model output is what a test can assert on." },
      { n: 5, why: "What goes into the context window decides what the model can do." },
      { n: 6, why: "RAG is a system you will be asked to test." },
      { n: 7, why: "Where basic RAG fails, and the fixes: the failure cases to test for." },
      { n: 9, why: "Function calling is the base of every tool-using agent." },
      { n: 10, why: "The first lesson on evals: how to know a change made things better." },
      { n: 12, why: "Guardrails are the checks you will write tests for." },
      { n: 15, why: "Prompt caching changes cost and latency, and what a test can observe." },
    ],
    skip: [
      { from: 2, to: 2, reason: "Few-shot and chain-of-thought are covered by the Prompt Engineering Part. Read it there." },
      { from: 4, to: 4, reason: "Embeddings are covered inside the RAG lessons and the RAG Part. Read them when you build retrieval." },
      { from: 8, to: 8, reason: "Fine-tuning is Tier 3. Start from the Fine-Tuning Roadmap Part when a task needs it." },
      { from: 11, to: 11, reason: "Cost caching overlaps lesson 15 on prompt caching. Read it when you tune cost." },
      { from: 13, to: 13, reason: "A 2-hour build of a full app. Do it when you start a project of your own." },
      { from: 14, to: 14, reason: "MCP is taught in depth in Phase 13. Read it there, once." },
      { from: 16, to: 17, reason: "Agent frameworks are taught in Phase 14. Read them there." },
    ],
  },
  "13-tools-and-protocols": {
    core: [
      { n: 1, why: "What a tool is: the interface every agent and test harness relies on." },
      { n: 2, why: "Function calling in depth: how a call is requested, run and answered." },
      { n: 5, why: "Schema design decides if the model calls a tool correctly." },
      { n: 6, why: "MCP clients, servers, tools, resources and prompts." },
      { n: 7, why: "Build one MCP server. This is the hands-on core of the phase." },
      { n: 8, why: "Build a client, so you can drive and test any server." },
      { n: 9, why: "Transports (stdio, Streamable HTTP) are where real setups break." },
      { n: 10, why: "Resources and prompts: the parts of MCP beyond tools." },
      { n: 15, why: "Tool poisoning is the first MCP attack to test for." },
      { n: 22, why: "Skills and agent SDKs: how Claude Code-style agents are extended." },
    ],
    skip: [
      { from: 3, to: 4, reason: "Parallel calls and structured output. Structured output is also taught in Phase 11. Come back when a task needs streaming calls." },
      { from: 11, to: 14, reason: "Advanced MCP features (sampling, roots, async tasks, apps). Come back when a server you build needs one." },
      { from: 16, to: 18, reason: "OAuth, gateways and production auth. Come back when you deploy a shared or remote server." },
      { from: 19, to: 21, reason: "A2A is repeated in Phase 16, OpenTelemetry in Phase 14, and routing is a niche. Read each once, where it is used." },
      { from: 23, to: 31, reason: "A capstone, plus the advanced skills and MCP operations lessons. Come back when you ship skills or servers to a team." },
      { from: 32, to: 45, reason: "Binary reverse engineering. This is out of scope for QA/SDET work. Come back only for a security or binary-analysis role." },
    ],
  },
  "14-agent-engineering": {
    core: [
      { n: 1, why: "The agent loop: the model every other lesson in the phase refines." },
      { n: 2, why: "Plan first, then run the tools: cheaper than a growing ReAct history." },
      { n: 3, why: "Reflexion: how a written reflection carries a failure into the next try." },
      { n: 6, why: "Tool use and function calling inside an agent loop." },
      { n: 7, why: "Memory beyond the context window: the MemGPT model." },
      { n: 12, why: "Anthropic's workflow patterns: when to use a workflow and when an agent." },
      { n: 17, why: "The Claude Agent SDK: the harness behind Claude Code." },
      { n: 26, why: "Failure modes: how to tell a planning, tool or memory failure apart." },
      { n: 27, why: "Prompt injection defense for agents that read untrusted text." },
      { n: 30, why: "Eval-driven agent development: write the test, then the agent." },
      { n: 32, why: "A minimal agent workbench you can run and break." },
      { n: 38, why: "Verification gates must be deterministic. A QA idea, in an agent." },
      { n: 39, why: "A reviewer agent: the check that is not the author." },
    ],
    skip: [
      { from: 4, to: 5, reason: "Research variants of reasoning (tree search, self-refine). Come back if you build a planner." },
      { from: 8, to: 11, reason: "Memory and planning variants (sleep-time compute, Mem0, skill libraries, HTN). Come back after lesson 7, if you build agent memory." },
      { from: 14, to: 16, reason: "Other agent frameworks. Learn one (the Claude Agent SDK, lesson 17). Come back when a project uses another." },
      { from: 18, to: 18, reason: "Two more runtimes (Agno, Mastra). Come back when a project uses one." },
      { from: 19, to: 20, reason: "Research benchmarks (SWE-bench, GAIA, WebArena, OSWorld). Come back when you compare agents." },
      { from: 22, to: 22, reason: "Voice agents are a niche. Come back for a voice project." },
      { from: 23, to: 24, reason: "OpenTelemetry for GenAI is repeated in Phase 13, and the LLMOps and Observability Part covers platforms. Read it once there." },
      { from: 25, to: 25, reason: "Multi-agent debate is taught in Phase 16." },
      { from: 47, to: 54, reason: "Product discovery and delivery metrics. This is out of scope for building and testing agents. Come back for a product role." },
    ],
  },

  // ---------- Tier 2 ----------
  "16-multi-agent-and-swarms": {
    core: [
      { n: 1, why: "When one agent is not enough, and what splitting costs." },
      { n: 5, why: "The supervisor pattern: the shape of most multi-agent QA systems." },
      { n: 8, why: "Role specialization: analyst, designer, executor, reviewer." },
      { n: 11, why: "Handoffs: where context is lost between agents." },
      { n: 13, why: "Shared memory (blackboard): how agents share evidence." },
      { n: 22, why: "Queues and checkpoints: running agents in production." },
      { n: 23, why: "Failure modes: groupthink and the MAST taxonomy." },
      { n: 24, why: "How to evaluate coordination, not only single answers." },
    ],
    skip: [
      { from: 2, to: 4, reason: "Heritage and theory (FIPA-ACL, protocols, the primitive model). Come back for the background." },
      { from: 14, to: 21, reason: "Research-level coordination (consensus, voting, negotiation, simulation, swarm optimization, MARL, agent economies). Come back for research work." },
    ],
  },
  "15-autonomous-systems": {
    core: [
      { n: 1, why: "What changes when an agent runs for hours, not seconds." },
      { n: 9, why: "The coding-agent landscape: the tools you will test and extend." },
      { n: 10, why: "Claude Code permission modes: what an agent is allowed to do." },
      { n: 11, why: "Browser agents: the closest to UI test automation." },
      { n: 12, why: "Durable execution: survive a crash without a corrupt resume." },
      { n: 13, why: "Cost governors: a hard stop on spend." },
      { n: 14, why: "Kill switches and canaries: the controls to test first." },
      { n: 15, why: "Propose, then commit: a safe pattern for risky actions." },
      { n: 16, why: "Checkpoints and rollback: how an autonomous run undoes a bad step." },
    ],
    skip: [
      { from: 2, to: 8, reason: "Self-improving agents and AI-scientist research. Come back for research work." },
      { from: 17, to: 22, reason: "Policy-level safety frameworks (RSP, preparedness, METR, CAIS). Phase 18 covers the practical side." },
    ],
  },
  "17-infrastructure-and-production": {
    core: [
      { n: 1, why: "Managed LLM platforms: what you call and what it costs." },
      { n: 8, why: "Latency and throughput metrics: what to measure on an LLM API." },
      { n: 13, why: "LLM observability: traces you can debug from." },
      { n: 19, why: "AI gateways: the layer where limits and logging live." },
      { n: 20, why: "Shadow, canary and progressive rollout: how a change ships safely." },
      { n: 21, why: "A/B testing LLM features: how to prove with data that a change is better." },
      { n: 22, why: "Load testing an LLM API: a test you can write this week." },
      { n: 23, why: "SRE for AI systems: the on-call and error-budget side of an LLM service." },
      { n: 24, why: "Chaos engineering for LLM systems." },
      { n: 25, why: "Secrets and audit: the security basics of an AI service." },
      { n: 27, why: "FinOps: cost is a quality attribute of an LLM feature." },
    ],
    skip: [
      { from: 3, to: 7, reason: "GPU autoscaling and serving internals (vLLM, EAGLE-3, SGLang, TensorRT-LLM). For ML platform engineers." },
      { from: 9, to: 12, reason: "Quantization, cold starts, multi-region KV and edge inference. For ML platform engineers." },
      { from: 17, to: 18, reason: "Disaggregated serving and the vLLM production stack. For ML platform engineers." },
    ],
  },
  "00-setup-and-tooling": {
    core: [
      { n: 4, why: "API keys: how to hold them without leaking them." },
      { n: 6, why: "Python environments: a reproducible test setup." },
      { n: 7, why: "Docker for AI: the same environment in CI and on your laptop." },
      { n: 12, why: "Debugging and profiling: finding a fault in code you did not write." },
    ],
    skip: [
      { from: 3, to: 3, reason: "GPU and cloud setup. You do not need a GPU to test agents." },
      { from: 5, to: 5, reason: "Jupyter notebooks. A data-science tool, not a test-automation tool." },
      { from: 8, to: 9, reason: "Editor setup and data management. Use your own editor. Come back for data work." },
    ],
  },
  "10-llms-from-scratch": {
    core: [
      { n: 1, why: "Tokenizers: tokens explain cost, limits and odd model behavior." },
      { n: 4, why: "Pre-train a mini GPT: how a model is made, end to end." },
      { n: 6, why: "Instruction tuning: how a base model becomes an assistant." },
      { n: 7, why: "RLHF: where sycophancy and reward hacking come from." },
      { n: 8, why: "DPO: the simpler way to align a model." },
      { n: 10, why: "Evaluating a language model: what a benchmark can and cannot say." },
      { n: 11, why: "Quantization: what you lose when a model is made smaller." },
      { n: 12, why: "Inference optimization: why latency is what it is." },
      { n: 13, why: "The whole pipeline in one build." },
    ],
    skip: [
      { from: 3, to: 3, reason: "Data pipelines for pre-training. For model builders." },
      { from: 5, to: 5, reason: "Scaling and distributed training. For model builders." },
      { from: 14, to: 34, reason: "Architecture and systems research (speculative decoding, sparse attention, DualPipe, DeepSeek-V3, Jamba, gradient checkpointing). Come back for model-internals work." },
    ],
  },
  "18-ethics-safety-alignment": {
    core: [
      { n: 2, why: "Reward hacking: the same failure that breaks an eval metric." },
      { n: 4, why: "Sycophancy: a model that agrees with the tester." },
      { n: 12, why: "Red teaming with automated attacks (PAIR)." },
      { n: 13, why: "Many-shot jailbreaking: a long-context attack to test for." },
      { n: 15, why: "Indirect prompt injection: the attack that hits agents that read the web." },
      { n: 16, why: "Red-team tooling: garak, Llama Guard and PyRIT in practice." },
      { n: 20, why: "Bias and representational harm: what a bias test checks." },
      { n: 25, why: "EchoLeak and AI CVEs: real attacks on real products." },
      { n: 29, why: "Moderation systems: the filters you will test." },
    ],
    skip: [
      { from: 5, to: 11, reason: "Alignment research (constitutional AI, deceptive alignment, sleeper agents, scheming, AI control, scalable oversight). Come back for safety research." },
      { from: 17, to: 19, reason: "Frontier-model risk evaluation and model welfare. Policy work, not application testing." },
      { from: 21, to: 24, reason: "Fairness criteria, privacy, watermarking and regulation. Come back when a project needs compliance work." },
      { from: 26, to: 28, reason: "Documentation, provenance and the research ecosystem. Come back for governance work." },
      { from: 30, to: 30, reason: "Dual-use risk. Policy work, not application testing." },
    ],
  },

  // ---------- Tier 3: where to start when a task needs the topic ----------
  "19-capstone-projects": {
    core: [
      { n: 20, why: "Agent harness loop contract: the first piece of an agentic QA system." },
      { n: 21, why: "Tool registry and schema validation." },
      { n: 22, why: "A JSON-RPC stdio transport: what MCP runs on." },
      { n: 23, why: "A function-call dispatcher: the piece that runs the tool the model asks for." },
      { n: 24, why: "Plan and execute control flow." },
      { n: 25, why: "Verification gates with an observation budget." },
      { n: 26, why: "A sandbox runner with a denylist." },
      { n: 27, why: "An eval harness with fixture tasks: the test side of the build." },
      { n: 28, why: "OpenTelemetry traces for the harness." },
      { n: 29, why: "An end-to-end coding task demo: the harness, working." },
      { n: 68, why: "RAG evaluation: precision and recall of retrieval." },
      { n: 83, why: "A prompt-injection detector: a security check you can run on your own agent." },
      { n: 84, why: "Refusal evaluation: check that an agent refuses what it should, and only that." },
    ],
    skip: [
      { from: 1, to: 17, reason: "Full capstones of 25 to 40 hours each. Pick one that matches your own Agentic QA project, and do it after Tier 1." },
      { from: 30, to: 63, reason: "From-scratch model training, research agents and multimodal builds. Out of scope for QA/SDET work." },
      { from: 76, to: 81, reason: "Distributed training from scratch. For model builders." },
    ],
  },
  "02-ml-fundamentals": {
    core: [
      { n: 1, why: "What machine learning is, in one lesson." },
      { n: 9, why: "Model evaluation: the metrics an AI test reports." },
      { n: 10, why: "Bias and variance: why a test score can mislead." },
      { n: 13, why: "ML pipelines: where a test can be put." },
      { n: 16, why: "Anomaly detection: a method for flagging odd runs." },
      { n: 17, why: "Imbalanced data: why accuracy can lie." },
      { n: 19, why: "ML system design: how data, model and serving fit together, so you know where to test." },
      { n: 20, why: "Model monitoring and drift: tests that keep running after release." },
      { n: 21, why: "Training-serving skew: a classic ML bug." },
    ],
    skip: [],
  },
  "03-deep-learning-core": {
    core: [
      { n: 1, why: "The perceptron: the smallest unit of a network." },
      { n: 3, why: "Backpropagation: how a network learns." },
      { n: 4, why: "Activation functions: the part of a network that makes it non-linear." },
      { n: 5, why: "Loss functions: what a model is told to minimize." },
      { n: 6, why: "Optimizers: how weights are updated, and what a bad learning setup looks like." },
      { n: 7, why: "Regularization: how overfitting is held back." },
      { n: 11, why: "PyTorch basics: enough to read most model code." },
      { n: 13, why: "Debugging neural networks: finding a fault with no stack trace." },
    ],
    skip: [],
  },
  "07-transformers-deep-dive": {
    core: [
      { n: 1, why: "Why transformers replaced earlier models." },
      { n: 2, why: "Self-attention from scratch: the one mechanism the rest of the phase builds on." },
      { n: 3, why: "Multi-head attention: why a model looks at several things at once." },
      { n: 4, why: "Positional encoding: how a transformer knows word order." },
      { n: 5, why: "The full transformer: all the parts in one place, so you can read model code." },
      { n: 7, why: "GPT: causal language modeling, the shape of the models you test." },
      { n: 12, why: "KV cache and FlashAttention: why long contexts cost what they cost." },
      { n: 13, why: "Scaling laws: why bigger models behave differently, and what that costs." },
    ],
    skip: [],
  },
  "08-generative-ai": {
    core: [
      { n: 1, why: "A map of generative models, to place any new model you meet." },
      { n: 2, why: "Autoencoders and VAEs: the idea of a compressed latent space." },
      { n: 3, why: "GANs: a generator against a discriminator, the root idea of adversarial testing." },
      { n: 6, why: "Diffusion from scratch: how image models turn noise into pictures." },
      { n: 7, why: "Latent diffusion (Stable Diffusion)." },
      { n: 14, why: "Evaluating generated images: FID and CLIP score." },
    ],
    skip: [],
  },
  "05-nlp-foundations-to-advanced": {
    core: [
      { n: 1, why: "Text processing: the clean-up steps in front of any text model." },
      { n: 2, why: "Bag of words and TF-IDF: the baseline for search." },
      { n: 3, why: "Word embeddings: the first model of meaning as numbers, and the base of retrieval." },
      { n: 10, why: "The attention mechanism: the step from older sequence models to transformers." },
      { n: 14, why: "Information retrieval and search." },
      { n: 19, why: "Subword tokenization: why one word can cost several tokens." },
      { n: 20, why: "Structured outputs and constrained decoding." },
      { n: 22, why: "Embedding models in depth: how to choose and check the model behind retrieval." },
      { n: 23, why: "Chunking strategies for RAG: how chunk size decides what retrieval finds." },
      { n: 27, why: "LLM evaluation frameworks: the methods that eval tools implement." },
      { n: 28, why: "Long-context evaluation: how to check that a model really uses a long input." },
    ],
    skip: [],
  },

  // ---------- Tier 4: defer until a task requires it ----------
  "01-math-foundations": {
    core: [
      { n: 1, why: "Linear algebra intuition: vectors and matrices, the language of embeddings." },
      { n: 4, why: "Calculus for ML: the slope idea behind training." },
      { n: 5, why: "The chain rule and autodiff: how gradients are computed for any network." },
      { n: 6, why: "Probability and distributions." },
      { n: 7, why: "Bayes' theorem: how to update a belief, as when you read a test result." },
      { n: 8, why: "Optimization: how a model finds better weights, step by step." },
      { n: 9, why: "Information theory: entropy and cross-entropy, the loss behind language models." },
      { n: 15, why: "Statistics for ML: needed to read an eval result with care." },
    ],
    skip: [],
  },
  "04-computer-vision": {
    core: [
      { n: 1, why: "Image fundamentals: pixels, channels and formats, as needed for screenshot tests." },
      { n: 3, why: "CNNs from LeNet to ResNet: the model family behind most image checks." },
      { n: 4, why: "Image classification: the basic task, and how it is scored." },
      { n: 5, why: "Transfer learning: reuse a trained model instead of training your own." },
      { n: 14, why: "Vision transformers: how image models moved to the transformer design." },
      { n: 18, why: "Open-vocabulary models (CLIP)." },
      { n: 19, why: "OCR and document understanding." },
      { n: 25, why: "Vision-language models: the bridge to screenshot-reading agents." },
    ],
    skip: [],
  },
  "06-speech-and-audio": {
    core: [
      { n: 1, why: "Audio fundamentals: sampling and signals, the base for any audio model." },
      { n: 4, why: "Speech recognition: how speech becomes text, and how it is scored." },
      { n: 5, why: "Whisper: the open speech model most projects use today." },
      { n: 7, why: "Text to speech: how a voice is made from text." },
      { n: 12, why: "A voice assistant pipeline: ASR, an LLM and TTS in one working build." },
      { n: 17, why: "Audio evaluation metrics: word error rate and the other scores to read." },
    ],
    skip: [],
  },
  "09-reinforcement-learning": {
    core: [
      { n: 1, why: "MDPs: states, actions and rewards." },
      { n: 4, why: "Q-learning and SARSA: the first methods that learn from reward." },
      { n: 6, why: "Policy gradients: learning a policy directly, the root of RLHF methods." },
      { n: 8, why: "PPO: the method behind RLHF, as used to tune assistants." },
      { n: 9, why: "Reward modeling and RLHF: how human preferences become a training signal." },
    ],
    skip: [],
  },
  "12-multimodal-ai": {
    core: [
      { n: 1, why: "Vision transformer patch tokens." },
      { n: 2, why: "CLIP: contrastive pretraining." },
      { n: 5, why: "LLaVA: visual instruction tuning." },
      { n: 22, why: "Document and diagram understanding." },
      { n: 25, why: "Multimodal agents and computer use." },
    ],
    skip: [],
  },
};
