// Priority ratings for every Ultralearning topic: judged 1-5 ratings with a written reason for each,
// plus an optional note when a topic's tier disagrees with its computed score.
// Merged onto each topic in src/data/ultralearning.ts. No imports, so there is no cycle.
//
// Target learner: an AI-ready QA/SDET (agentic QA, Claude Code, MCP, Playwright, RAG/LLM/agent
// testing, evals, red teaming, CI/CD, Linux/Docker). The fourth factor, dependency, is not here:
// src/lib/priority.ts computes it from the prerequisite graph.
// Difficulty is the effort to learn the topic. It is shown, but it never changes the score.

export type PriorityRationale = {
  relevance: string;
  frequency: string;
  impact: string;
  difficulty: string;
};

export type TopicPriority = {
  relevance: number;
  frequency: number;
  impact: number;
  /** Learning effort. Shown to the learner, never part of the score. */
  difficulty: number;
  rationale: PriorityRationale;
};

export type TopicPriorityData = { priority: TopicPriority; tierNote?: string };

type Row = [
  ratings: [relevance: number, frequency: number, impact: number, difficulty: number],
  reasons: [relevance: string, frequency: string, impact: string, difficulty: string],
  tierNote?: string,
];

const ROWS: Record<string, Row> = {
  // ---------- Tier 1 ----------
  "14-agent-engineering": [
    [5, 4, 5, 4],
    [
      "Every agentic QA tool and Claude Code itself runs on the ReAct loop, so this is the core of the target role.",
      "You meet agent loops, memory and tool calls in most agent tests, though not in every test run.",
      "Knowing the loop lets you find the step that fails, instead of only seeing a wrong final answer.",
      "You must keep loop state, memory and framework code in your head together, and that takes real practice.",
    ],
  ],
  "13-tools-and-protocols": [
    [5, 5, 5, 3],
    [
      "MCP servers, function calling, skills and hooks are the exact tools of Claude Code and agentic QA work.",
      "You configure, call or stub a tool or MCP server in almost every agent session.",
      "Most agent failures sit at the tool boundary, so tool contracts give the largest test gains.",
      "The ideas are simple, but JSON schemas and the MCP protocol add a moderate amount of detail.",
    ],
  ],
  "agents-and-agentic-systems": [
    [5, 4, 5, 3],
    [
      "This Part gives the agent vocabulary that every agentic QA conversation and bug report uses.",
      "Agent terms such as planner, tool call and handoff appear in daily design and review talk.",
      "A shared vocabulary speeds up the later deep topics and helps you write clear defect reports.",
      "It is a survey with a scored quiz, so it is of medium difficulty and quick to finish.",
    ],
  ],
  "tool-use-and-integrations": [
    [5, 5, 4, 2],
    [
      "It maps straight to MCP, tools and hooks, which the learner must test and wire into Claude Code.",
      "Each agent that does real work calls tools, so you see this in nearly every project.",
      "Good tool-use habits remove many flaky agent runs, but the gain is narrower than for the core loop.",
      "The Part is short and concrete, and one sitting can cover it.",
    ],
  ],
  "11-llm-engineering": [
    [5, 5, 4, 3],
    [
      "Prompts, evals and serving basics are the base of every LLM, RAG and agent test the learner writes.",
      "You prompt, run and judge model output every working day.",
      "It lifts the quality of everything built on top, but it is a general base, not a test method by itself.",
      "It has many small parts, such as prompts, evals and serving, so the load is medium.",
    ],
  ],
  "evaluation-engineering": [
    [5, 4, 5, 3],
    [
      "Evals are the AI form of testing, so this Part is the most direct match to a tester's job.",
      "You build or read evals each time a prompt, model or agent changes.",
      "Without evals you cannot tell if a change helped, so they decide the quality of all AI work.",
      "Metrics, graders and datasets need care, but a tester already knows the test mindset behind them.",
    ],
  ],
  "llm-fundamentals": [
    [5, 5, 4, 2],
    [
      "Tokens, context windows and sampling are needed to understand any LLM behaviour you must test.",
      "These terms come up in nearly every chat, prompt and bug triage that involves a model.",
      "Almost every later topic assumes this, so skipping it slows down all other learning.",
      "The concepts are explained without heavy maths, so most engineers learn them in a short time.",
    ],
  ],
  // ---------- Tier 2 ----------
  "prompt-engineering": [
    [4, 5, 4, 2],
    [
      "A tester writes prompts to generate test cases and to attack agents, so the skill is close to the role.",
      "You write or tune a prompt on most days when you work with AI tools.",
      "Weak prompts cap the quality of generated tests and agent behaviour, and good ones lift both fast.",
      "Prompt patterns are easy to read and try, though skill takes repeated experiments.",
    ],
  ],
  "rag-knowledge-systems": [
    [4, 3, 4, 4],
    [
      "RAG apps are the most common LLM product a QA engineer meets, so RAG testing is in scope.",
      "You test RAG on projects that have a knowledge base, which is common but not every day.",
      "Knowing retrieval, chunking and grounding lets you find if a bad answer comes from search or from the model.",
      "Embeddings, vector stores and retrieval metrics are many new parts to link together.",
    ],
  ],
  "16-multi-agent-and-swarms": [
    [4, 3, 4, 5],
    [
      "Multi-agent QA systems are a stated goal, and this phase shows how agents coordinate.",
      "Few teams run swarms yet, so you meet them on some projects but not often.",
      "It teaches tests for handoff and coordination bugs that single-agent tests miss.",
      "Many agents with shared state and timing make bugs hard to predict, so this is the hardest agent topic.",
    ],
  ],
  "15-autonomous-systems": [
    [3, 3, 4, 4],
    [
      "It covers runaway and destructive agents, which QA teams are asked to certify, but only for autonomous products.",
      "You need it when a project lets an agent act on its own, which is not yet the default.",
      "A failure here means overspend or damage, so the safety-net tests have a high payoff.",
      "You must reason about budgets, limits and failure recovery across long runs.",
    ],
  ],
  "context-engineering": [
    [4, 4, 4, 3],
    [
      "Stale, repeated or off-topic context is a common cause of agent bugs that a tester must triage.",
      "Every long agent session and every Claude Code project depends on what is in the context.",
      "Managing context well cuts cost and wrong answers at the same time.",
      "The ideas are clear, but tuning what to keep or drop needs trial and error.",
    ],
  ],
  "safety-security-and-guardrails": [
    [4, 3, 4, 4],
    [
      "It is the direct reference for AI red teaming, which is a stated skill for the learner.",
      "Security checks come up in each release cycle, but not in every daily task.",
      "One prompt injection or data leak can be severe, so finding them early has high value.",
      "Attack types change fast, and you need both security thinking and model knowledge.",
    ],
  ],
  "llmops-and-observability": [
    [4, 3, 4, 3],
    [
      "It links AI work to CI/CD, a stated skill, by showing how to trace and monitor production agents.",
      "You use traces and dashboards when a bug is in production or an eval runs in a pipeline.",
      "Good observability turns vague failures into a visible trace you can fix.",
      "It builds on tools a tester may already know, such as logs, metrics and pipelines.",
    ],
  ],
  "17-infrastructure-and-production": [
    [3, 3, 4, 3],
    [
      "Linux, Docker and cloud basics are stated skills, but this phase covers more than a tester needs.",
      "You build a container or read a deployment file on many projects, though not each day.",
      "Reproducible environments make test runs trustworthy on every machine and in CI.",
      "Linux, networking and containers have a broad surface, but each step is well documented.",
    ],
  ],
  "00-setup-and-tooling": [
    [3, 4, 3, 1],
    [
      "It covers the tools setup, which supports the role but is not a QA skill by itself.",
      "You use the shell, Git and Python environment in every hands-on session.",
      "A good setup removes friction everywhere, but it adds no deep skill on its own.",
      "It is the easiest topic, and most readers finish it in an afternoon.",
    ],
  ],
  "10-llms-from-scratch": [
    [3, 2, 3, 5],
    [
      "Knowing the model inside helps you explain odd outputs, but a tester rarely builds one.",
      "You use this knowledge only when a model result needs a first-principles explanation.",
      "It gives a deep explanation of model behaviour, but day-to-day test quality changes little.",
      "You write attention, tokenizers and training loops by hand, which is long and heavy work.",
    ],
  ],
  "18-ethics-safety-alignment": [
    [3, 2, 3, 2],
    [
      "It gives the method layer behind red teaming, but the hands-on skill sits in the guardrails topic.",
      "You apply it during reviews and audits, not in daily work.",
      "It shapes how you plan risk tests, but it adds little skill on its own.",
      "It is mostly reading and discussion, so it is not technically hard.",
    ],
    "Its score is much closer to the Tier 3 average than to the Tier 2 average, because it is read more than it is used and nothing depends on it. It stays in Tier 2 because it supplies the method behind the red teaming goal.",
  ],
  "deploying-and-operating-ai-systems": [
    [4, 3, 3, 3],
    [
      "It explains what production means for an AI system, which a QA engineer needs for release testing.",
      "You deal with releases, rollbacks and uptime on each shipped project.",
      "It helps you plan release checks, but it builds on topics you have already learned.",
      "It joins ideas from LLMOps and cloud basics, so the load is medium.",
    ],
  ],
  // ---------- Tier 3 ----------
  "system-design": [
    [3, 2, 3, 4],
    [
      "It gives wide engineering depth that helps in design reviews, but it is not agent specific.",
      "A design question comes up now and then, mostly in interviews or planning.",
      "It improves your design judgment, but it does not change daily test results.",
      "It covers large systems and trade-offs, and it takes the most time of any Part.",
    ],
  ],
  "ai-application-architecture": [
    [3, 2, 3, 2],
    [
      "It maps how RAG, agents and tools fit together, which helps once you know each part.",
      "You use the map when you plan or review a design, not in daily tasks.",
      "It gives a quick overview, but it adds little if you already know the components.",
      "It is a short overview Part with few new ideas.",
    ],
  ],
  inference: [
    [3, 2, 3, 3],
    [
      "It matters when you diagnose slow or costly model calls, which is a side task for a tester.",
      "You look at latency and batching only when a performance issue appears.",
      "It explains speed and cost causes, but testing correctness does not need it.",
      "Serving, batching and quantisation add a medium amount of new technical detail.",
    ],
  ],
  "cost-and-performance-optimization": [
    [3, 2, 3, 3],
    [
      "It is a good-to-have for budgets and speed tests, once the system is correct.",
      "Cost checks happen near release or when the bill grows.",
      "It saves money and time, but it does not decide whether the system is correct.",
      "You need to measure and compare options, which is a medium load.",
    ],
  ],
  "fine-tuning-roadmap": [
    [2, 1, 3, 4],
    [
      "Most QA work tests systems built on ready-made models, so fine-tuning is a specialist skill.",
      "A tester rarely fine-tunes a model, and then only on a dedicated project.",
      "When a team does fine-tune, tests for drift and data quality matter a lot.",
      "You need data prep, training set-up and evaluation, which is demanding.",
    ],
  ],
  "02-ml-fundamentals": [
    [2, 2, 3, 4],
    [
      "General ML literacy helps read eval metrics, but it is not specific to agent testing.",
      "You use terms such as precision and overfitting only when you read a metric report.",
      "It helps you judge metrics, and it also opens the way to deeper ML topics.",
      "It mixes statistics, maths and code, which makes it long and demanding.",
    ],
    "Its score is near the middle between the Tier 2 and Tier 3 averages, because many later topics sit on it, which raises the dependency rating. It stays in Tier 3 because a tester of agents rarely needs ML theory, and those later topics are low value for the learner.",
  ],
  "03-deep-learning-core": [
    [2, 1, 2, 5],
    [
      "It explains why training goes wrong, one step away from day-to-day agent testing.",
      "A QA engineer almost never trains a neural network.",
      "It builds intuition, but it does not change how you test agents.",
      "Backpropagation and optimisers need maths and code together, which is a steep climb.",
    ],
  ],
  "07-transformers-deep-dive": [
    [2, 1, 3, 5],
    [
      "It deepens what LLM Fundamentals teaches, but you can test LLMs without it.",
      "You rarely need attention details outside a deep model investigation.",
      "It helps you reason about long-context limits, which gives a moderate gain.",
      "Attention, positional encoding and scaling laws are among the hardest ideas in the course.",
    ],
  ],
  "08-generative-ai": [
    [2, 2, 2, 4],
    [
      "It is useful if you test image or generation pipelines, and background otherwise.",
      "You touch image or audio generation only when a product has it.",
      "It adds little to text and agent testing, so the gain is small.",
      "Diffusion and GAN models need deep learning background first.",
    ],
  ],
  "05-nlp-foundations-to-advanced": [
    [2, 1, 2, 4],
    [
      "It is history and base theory that explains older NLP choices, not current agent work.",
      "Modern LLM work seldom needs classic NLP methods.",
      "It adds context, but it does not change how you test LLM systems.",
      "It spans many classic methods and needs ML background first.",
    ],
  ],
  "19-capstone-projects": [
    [3, 2, 3, 5],
    [
      "Applied projects prove the skills, but they only pay off after Tier 1 and 2 topics are solid.",
      "You do a capstone once or twice, not as a daily task.",
      "It turns knowledge into evidence, but it adds no new core topic by itself.",
      "It is the biggest phase, and each project joins many skills at once.",
    ],
  ],
  "ai-engineering-book": [
    [2, 1, 2, 2],
    [
      "It is reference reading about the practice, and it adds no direct test skill.",
      "You read it once for background, then rarely return to it.",
      "It gives helpful framing, but it changes little in daily results.",
      "It is a notes Part that reads easily.",
    ],
  ],
  // ---------- Tier 4 ----------
  "01-math-foundations": [
    [1, 1, 2, 5],
    [
      "A tester of agentic systems rarely needs to derive gradients or work with matrices by hand.",
      "You do not use linear algebra or calculus in day-to-day QA work.",
      "It helps only if you move into model building, which is outside the target role.",
      "Linear algebra, calculus and probability are long and abstract for most learners.",
    ],
    "Its score is closer to the Tier 3 average than to the Tier 4 average, because many topics need it, which raises the dependency rating. It stays in Tier 4 because those topics are themselves low value for a QA/SDET, so the maths is only needed if you choose that path.",
  ],
  "04-computer-vision": [
    [1, 1, 2, 4],
    [
      "It applies only if you test a vision product, and most agentic QA is text and tool calls.",
      "You meet image models on few projects.",
      "It gives value only on vision products, and none on agent work.",
      "It needs deep learning first and adds image data handling.",
    ],
  ],
  "06-speech-and-audio": [
    [1, 1, 1, 4],
    [
      "It matters only for voice agent testing, which is a small part of agentic QA.",
      "Voice features are rare in the learner's projects.",
      "It does not help text or tool-call testing at all.",
      "Signals, spectrograms and speech models are new ground for most testers.",
    ],
  ],
  "09-reinforcement-learning": [
    [1, 1, 2, 5],
    [
      "It explains post-training such as RLHF, but you can test agents without it.",
      "A QA engineer almost never trains with reinforcement learning.",
      "It helps you understand model tuning, but it does not change test practice.",
      "Policies, rewards and value functions are abstract and maths heavy.",
    ],
  ],
  "12-multimodal-ai": [
    [1, 1, 2, 4],
    [
      "It is specialist depth that matters only if you test a product with images, audio and text together.",
      "Few projects mix several media, so you seldom use it.",
      "The benefit is limited to multimodal products.",
      "It needs both vision and transformer knowledge first.",
    ],
  ],
  "multimodal-engineering": [
    [1, 1, 2, 2],
    [
      "This thin Part matters only when a multimodal product needs testing.",
      "You open it rarely, and only next to the multimodal phase.",
      "It adds little beyond the main multimodal phase.",
      "It is short and mostly a reference, so it is easy to read.",
    ],
  ],
  "visual-learning-resources": [
    [1, 1, 1, 1],
    [
      "It is an index of links, not new technical content for the learner's job.",
      "You open it only when another Part needs a second, visual explanation.",
      "It only helps you understand other topics, so it has no effect of its own.",
      "It is a list of resources, so it needs almost no effort.",
    ],
  ],
};

export const PRIORITY_DATA: Record<string, TopicPriorityData> = Object.fromEntries(
  Object.entries(ROWS).map(([id, [[relevance, frequency, impact, difficulty], r, tierNote]]) => [
    id,
    {
      priority: {
        relevance,
        frequency,
        impact,
        difficulty,
        rationale: { relevance: r[0], frequency: r[1], impact: r[2], difficulty: r[3] },
      },
      ...(tierNote ? { tierNote } : {}),
    },
  ]),
);
