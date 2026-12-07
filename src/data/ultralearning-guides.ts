// Nine-step teaching guides for Tier 1 topics. Facts verified against official docs on 2026-12-01.
// Code samples were executed offline; see each `note` for the expected output.

export type GuideDrill = { task: string; successCheck: string };
export type GuideSource = { title: string; url: string; claim: string };
export type GuideCode = { language: "ts" | "js" | "python" | "bash" | "json" | "yaml"; code: string; note?: string };
export type LearningGuide = {
  whatIsIt: string;
  whyQaCares: string;
  twentyPercent: string[];
  analogy: string;
  technical: { explanation: string; diagram: string; code: GuideCode };
  directApplication: string;
  drills: { basic: GuideDrill; intermediate: GuideDrill; advanced: GuideDrill };
  recall: { q: string; a: string }[];
  masteryTest: { problem: string; passCriteria: string[] };
  realWorld: string;
  sources: GuideSource[];
  verifiedOn: string;
};

export const LEARNING_GUIDES: Record<string, LearningGuide> = 
{
  "14-agent-engineering": {
    "whatIsIt": "An agent is a program that lets a model decide the next step. It runs in a loop. The model picks a tool, the program runs it, and the result goes back to the model. The loop ends when the model gives a final answer or a limit is hit. Memory is the history the model sees on each turn.",
    "whyQaCares": "Agents fail in ways normal code does not. They can loop forever, pick the wrong tool, or forget earlier steps. A QA engineer must test the loop itself, not only the final answer. You also need to know how an agent works before you can trust one to run tests for you.",
    "twentyPercent": [
      "An agent is an LLM using tools in a loop, based on feedback from the environment.",
      "Every loop needs a stop condition, such as a maximum number of steps.",
      "Each tool result is added to the history so the model can see it.",
      "Memory is only what you put back into the context window.",
      "Start with the simplest design. Add agent loops only when a fixed workflow is not enough.",
      "Log every step: the model output, the tool call, and the result.",
      "Keep a human checkpoint for risky actions."
    ],
    "analogy": "Think of a new colleague fixing a bug. They try something, look at the result, and try again. You give them a time limit so they do not work all night. The step cap is that time limit.",
    "technical": {
      "explanation": "Anthropic describes agents as LLMs that use tools based on environmental feedback in a loop. The code below shows the whole idea. A model function returns either an action or a final answer. The loop runs the tool, adds the result to the history, and asks again. The max_steps cap is the stop condition. Real frameworks add planning, memory stores and retries, but the core stays this small.",
      "diagram": "user task\n   │\n   ▼\n┌─────────┐  action   ┌────────┐\n│  model  │ ───────▶  │  tool  │\n└─────────┘ ◀───────  └────────┘\n   │         result\n   ▼\nfinal answer  (or STOP at max_steps)",
      "code": {
        "language": "python",
        "code": "# A ReAct-style loop with a fake model, a tool registry and an iteration cap.\ndef add(a, b):\n    return a + b\n\nTOOLS = {\"add\": add}\n\ndef fake_model(history):\n    # Scripted model: asks for a tool once, then answers from the observation.\n    last = history[-1]\n    if last[\"role\"] == \"user\":\n        return {\"action\": \"add\", \"args\": {\"a\": 2, \"b\": 3}}\n    return {\"final\": \"The answer is \" + str(last[\"content\"])}\n\ndef run_agent(task, max_steps=5):\n    history = [{\"role\": \"user\", \"content\": task}]\n    for step in range(max_steps):\n        out = fake_model(history)\n        if \"final\" in out:\n            return out[\"final\"], step + 1\n        result = TOOLS[out[\"action\"]](**out[\"args\"])\n        history.append({\"role\": \"tool\", \"content\": result})\n    return \"STOPPED: step cap reached\", max_steps\n\nprint(run_agent(\"What is 2 + 3?\"))",
        "note": "Run: python3 agent.py. Expected output: ('The answer is 5', 2). The model is a scripted fake, so no API key is needed. Set max_steps=1 to see the step cap stop the loop."
      }
    },
    "directApplication": "Build a small test-triage agent. Give it two tools: read_log(path) and search_tests(name). Let it loop until it names the likely failing test. Add a step cap of 6 and log every step to a file. Run it on three real CI logs.",
    "drills": {
      "basic": {
        "task": "Run agent.py. Then change max_steps to 1 and run it again. Write down what changed and why.",
        "successCheck": "With max_steps=1 the output is the STOPPED message, and you can explain that the loop ended before a final answer."
      },
      "intermediate": {
        "task": "Add a second tool called multiply to the registry. Update the fake model so one task uses both tools in sequence before it answers.",
        "successCheck": "The run returns the right final answer and the step count is 3. Every tool result appears in the history."
      },
      "advanced": {
        "task": "Add error handling: if a tool raises an exception, add the error text to the history as an observation. Make the fake model retry once with fixed arguments. Write a test for it.",
        "successCheck": "A test passes where the first call fails, the second succeeds, and the loop never exceeds max_steps."
      }
    },
    "recall": [
      {
        "q": "What are the three parts of an agent loop?",
        "a": "The model chooses an action, the program runs the tool, and the result is fed back to the model."
      },
      {
        "q": "Why does every agent loop need a stop condition?",
        "a": "Without a cap or budget a flawed loop can run forever, so you set a maximum number of steps."
      },
      {
        "q": "Where does an agent's memory live in the simplest design?",
        "a": "In the history list that you send back into the context window on every turn."
      },
      {
        "q": "When should you prefer a fixed workflow over an agent?",
        "a": "When the steps are known in advance. Agents add cost and risk, so use them only when the path is not fixed."
      },
      {
        "q": "What should you log to debug a bad agent run?",
        "a": "Each model output, each tool call with its arguments, and each tool result, in order."
      }
    ],
    "masteryTest": {
      "problem": "A teammate's agent keeps opening the same failing test file in a loop and burns tokens until the job times out. You have only its logs and 30 minutes. Find the cause, add a guard, and prove that the guard works with a repeatable test.",
      "passCriteria": [
        "States a likely root cause, such as no repeat detection or no step cap.",
        "Adds a hard step cap and a check for repeated identical tool calls.",
        "Writes a test using a fake model that triggers the loop and shows it now stops.",
        "Explains what the agent should return when it stops early."
      ]
    },
    "realWorld": "In an agentic QA workflow, Claude Code runs this same loop. It reads a failing test, runs Playwright, reads the error, and edits the code. As the SDET you set the limits: allowed tools, step budget, and human approval. You also review the step log when a run goes wrong.",
    "sources": [
      {
        "title": "Building effective agents",
        "url": "https://www.anthropic.com/engineering/building-effective-agents",
        "claim": "Agents are LLMs using tools based on environmental feedback in a loop, and stopping conditions such as a maximum number of iterations keep control."
      },
      {
        "title": "Handle tool calls",
        "url": "https://docs.claude.com/en/docs/agents-and-tools/tool-use/handle-tool-calls",
        "claim": "The response has stop_reason tool_use; your code runs the tool and sends back a tool_result."
      }
    ],
    "verifiedOn": "2026-12-01"
  },
  "13-tools-and-protocols": {
    "whatIsIt": "MCP is an open protocol that lets an AI app talk to outside tools and data. An MCP server offers tools, resources and prompts. An MCP client in the app finds them and calls them. Messages use JSON-RPC. Two standard transports exist: stdio and Streamable HTTP.",
    "whyQaCares": "MCP is how a coding agent reaches a browser, a database or a bug tracker. Every server is a new thing to test. You must check its tool schemas, its errors and its permissions. A bad tool description can make an agent misuse the tool.",
    "twentyPercent": [
      "Servers expose three primitives: tools, resources and prompts.",
      "Clients discover tools with tools/list and run them with tools/call.",
      "Tools have a name, a description and an inputSchema in JSON Schema.",
      "stdio runs the server as a subprocess. Streamable HTTP uses one HTTP endpoint.",
      "On stdio the server must write only valid MCP messages to stdout. Logs go to stderr.",
      "A tool result has content blocks and an isError flag.",
      "Keep a human able to deny tool calls, and trust only servers you know."
    ],
    "analogy": "An MCP server is like a wall socket standard. Any lamp with the right plug works in any room. Any AI app that speaks MCP can use any MCP server the same way.",
    "technical": {
      "explanation": "MCP uses JSON-RPC 2.0 messages. A client first sends tools/list. The server answers with tool names, descriptions and inputSchema. The client then sends tools/call with a name and arguments. The result holds a content array and an isError flag. The sample below is a tiny server core that handles those two methods and replies with an error for any other method. A real server also handles initialization and uses an SDK for transport.",
      "diagram": "MCP host (Claude Code)\n   │ one client per server\n   ▼\n┌────────────┐  tools/list   ┌────────────┐\n│ MCP client │ ───────────▶  │ MCP server │\n│            │ ◀───────────  │  (tools)   │\n└────────────┘  tools/call   └────────────┘\n   transport: stdio | Streamable HTTP",
      "code": {
        "language": "python",
        "code": "# A tiny MCP-style server core: handles JSON-RPC tools/list and tools/call.\nimport json\n\nTOOLS = {\n    \"add\": {\n        \"description\": \"Add two integers and return the sum.\",\n        \"inputSchema\": {\"type\": \"object\",\n                        \"properties\": {\"a\": {\"type\": \"integer\"}, \"b\": {\"type\": \"integer\"}},\n                        \"required\": [\"a\", \"b\"]},\n        \"fn\": lambda a, b: str(a + b),\n    }\n}\n\ndef handle(msg):\n    method, rid = msg[\"method\"], msg[\"id\"]\n    if method == \"tools/list\":\n        tools = [{\"name\": n, \"description\": t[\"description\"], \"inputSchema\": t[\"inputSchema\"]}\n                 for n, t in TOOLS.items()]\n        return {\"jsonrpc\": \"2.0\", \"id\": rid, \"result\": {\"tools\": tools}}\n    if method == \"tools/call\":\n        p = msg[\"params\"]\n        text = TOOLS[p[\"name\"]][\"fn\"](**p[\"arguments\"])\n        return {\"jsonrpc\": \"2.0\", \"id\": rid,\n                \"result\": {\"content\": [{\"type\": \"text\", \"text\": text}], \"isError\": False}}\n    return {\"jsonrpc\": \"2.0\", \"id\": rid, \"error\": {\"code\": -32601, \"message\": \"Method not found\"}}\n\nfor line in [\n    '{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/list\"}',\n    '{\"jsonrpc\":\"2.0\",\"id\":2,\"method\":\"tools/call\",\"params\":{\"name\":\"add\",\"arguments\":{\"a\":2,\"b\":3}}}',\n    '{\"jsonrpc\":\"2.0\",\"id\":3,\"method\":\"nope\"}',\n]:\n    print(json.dumps(handle(json.loads(line))))",
        "note": "Run: python3 mcp.py. It prints three JSON lines: a tools/list result with the add tool, a tools/call result with text 5 and isError false, and a Method not found error. This models the message shapes only; it is not a full MCP server."
      }
    },
    "directApplication": "Write a small MCP server with one tool, run_test_report, that returns the last test run summary from a JSON file. Connect it to Claude Code. Then write three tests: the tool list is correct, a valid call works, and a bad argument returns isError true.",
    "drills": {
      "basic": {
        "task": "Run mcp.py. Read each output line and point to the field that matches the spec for tools/list and tools/call.",
        "successCheck": "You can name the fields tools, inputSchema, content and isError and say which message carries each one."
      },
      "intermediate": {
        "task": "Add a second tool called echo to mcp.py. Add a check that rejects a call with a missing required argument and returns isError true.",
        "successCheck": "tools/list shows two tools, and a call missing an argument returns a result with isError true instead of crashing."
      },
      "advanced": {
        "task": "Wrap the handler in a stdio loop that reads one JSON message per line from stdin and writes one reply per line to stdout. Send logs to stderr only. Test it with a pipe.",
        "successCheck": "Piping three request lines into the script gives exactly three JSON reply lines on stdout, with no other text on stdout."
      }
    },
    "recall": [
      {
        "q": "Which two transports does the MCP spec define?",
        "a": "stdio, where the client launches the server as a subprocess, and Streamable HTTP, which uses one HTTP endpoint."
      },
      {
        "q": "Which JSON-RPC method lists the tools a server offers?",
        "a": "tools/list. The server replies with a tools array of name, description and inputSchema."
      },
      {
        "q": "What are the three server primitives in MCP?",
        "a": "Tools for actions, resources for context data, and prompts for reusable templates."
      },
      {
        "q": "Where must a stdio server write its logs?",
        "a": "To stderr. Stdout may carry only valid MCP messages."
      },
      {
        "q": "How does a failed tool call show up in the result?",
        "a": "The result has isError set to true, with content blocks that describe the failure."
      }
    ],
    "masteryTest": {
      "problem": "A vendor gives you an MCP server for a bug tracker with 25 tools. Claude Code keeps picking create_issue when it should pick update_issue. Without changing the model, design and run a check that finds the cause and shows your fix works.",
      "passCriteria": [
        "Lists the tools with tools/list and reviews names and descriptions for overlap.",
        "Rewrites descriptions so each tool says when to use it and when not to.",
        "Builds a small set of prompts with the expected tool and measures the pick rate before and after.",
        "Notes the human-approval and trust risks of connecting a third-party server."
      ]
    },
    "realWorld": "With MCP you give Claude Code access to a Playwright browser, a test-results store and your ticket system. The QA agent can run a test, read the report and file a bug through those servers. Your job is to test each server contract and limit what each one may do.",
    "sources": [
      {
        "title": "MCP Tools specification",
        "url": "https://modelcontextprotocol.io/specification/2025-06-18/server/tools",
        "claim": "Clients discover tools with tools/list and invoke them with tools/call; results carry content and isError; a human should be able to deny invocations."
      },
      {
        "title": "MCP Transports specification",
        "url": "https://modelcontextprotocol.io/specification/2025-06-18/basic/transports",
        "claim": "stdio and Streamable HTTP are the two standard transports; a stdio server must not write non-MCP data to stdout."
      },
      {
        "title": "MCP architecture overview",
        "url": "https://modelcontextprotocol.io/docs/learn/architecture",
        "claim": "Servers expose tools, resources and prompts; a host creates one client per server."
      }
    ],
    "verifiedOn": "2026-12-01"
  },
  "agents-and-agentic-systems": {
    "whatIsIt": "An agentic system is any design where a model does real work with some freedom. Anthropic splits these into two kinds. Workflows follow a path that your code sets. Agents decide their own path as they go. Most useful systems are simple workflows, not free agents.",
    "whyQaCares": "The two kinds need different tests. A workflow has fixed steps, so you can test each step and each gate. An agent has a changing path, so you test limits and outcomes. If you pick the wrong test style, you either miss bugs or write brittle checks.",
    "twentyPercent": [
      "Workflows use code-set paths. Agents choose their own steps.",
      "Start with a single LLM call. Add more steps only when results improve.",
      "Prompt chaining splits a task into steps with a check between them.",
      "Routing sends each input to a specialist step.",
      "Parallelization means sectioning a task or voting on repeated runs.",
      "Agents work best where results can be checked, such as code with tests.",
      "Use stopping conditions and human checkpoints for agents."
    ],
    "analogy": "A workflow is a train on fixed rails. An agent is a taxi that picks the route. The train is easier to predict. The taxi can reach places the rails do not.",
    "technical": {
      "explanation": "Prompt chaining is the simplest workflow. One call makes a draft. A second step checks it. A gate in plain code decides whether to go on. The sample uses a fake model so it runs offline. Because the path is fixed, you can test the draft step and the gate on their own. An agent would replace this fixed path with a loop where the model picks what to do next.",
      "diagram": "input\n  │\n  ▼\n[draft step] -> [gate check] -> pass -> output\n                      │\n                      └─ fail -> stop / retry\n(workflow = path set by code)",
      "code": {
        "language": "js",
        "code": "// Prompt chaining (a workflow) with a gate, using a fake model so it runs offline.\nconst fakeModel = (prompt) => {\n  if (prompt.startsWith(\"DRAFT:\")) return \"Login fails when the password has a space.\";\n  if (prompt.startsWith(\"CHECK:\")) return prompt.includes(\"password\") ? \"PASS\" : \"FAIL\";\n  return \"\";\n};\n\nfunction chain(report) {\n  const draft = fakeModel(\"DRAFT: summarise bug report: \" + report);\n  const verdict = fakeModel(\"CHECK: \" + draft);\n  if (verdict !== \"PASS\") return { ok: false, draft };\n  return { ok: true, draft };\n}\n\nconsole.log(chain(\"User cannot log in; password is 'my pass'\"));",
        "note": "Run with Node: node agentic.js. Expected output: { ok: true, draft: 'Login fails when the password has a space.' }. The fake model returns the same draft for every bug report. To see the gate fail, change the text that the fake model returns for DRAFT so that it has no word password. Then the CHECK step returns FAIL and ok becomes false."
      }
    },
    "directApplication": "Build a bug-report cleaner as a three-step chain: summarize, add steps to reproduce, then check that the severity field is set. Add a gate after each step. Keep the model fake in unit tests, and test each gate with a good and a bad input.",
    "drills": {
      "basic": {
        "task": "Run agentic.js. Then change the input so the check fails. Note which function returns ok false.",
        "successCheck": "You can show the failing input and explain that the gate, not the draft step, stopped the chain."
      },
      "intermediate": {
        "task": "Add a routing step to agentic.js: if the report has the word crash, call a crash handler, else call a general handler. Write two test inputs.",
        "successCheck": "Each input reaches the right handler, and both outputs print. You can say why this is a workflow and not an agent."
      },
      "advanced": {
        "task": "Write a one-page decision note for a QA task of your choice. Say whether it should be a single call, a workflow, or an agent. Give two reasons from cost, risk and checkability.",
        "successCheck": "The note names a design, gives two concrete reasons, and states a stopping condition if it chooses an agent."
      }
    },
    "recall": [
      {
        "q": "What is the difference between a workflow and an agent?",
        "a": "A workflow follows a path set by code. An agent lets the model decide its own steps and tools."
      },
      {
        "q": "Which design should you try first for a new LLM task?",
        "a": "A single LLM call, with good prompts. Add steps only when results clearly improve."
      },
      {
        "q": "What does prompt chaining add between steps?",
        "a": "A gate or check in code that decides whether the chain may continue."
      },
      {
        "q": "What are the two forms of parallelization?",
        "a": "Sectioning, which splits a task into independent parts, and voting, which repeats a task and combines results."
      },
      {
        "q": "Why do coding agents work well?",
        "a": "Their output can be verified by automated tests, so they can iterate on test feedback."
      }
    ],
    "masteryTest": {
      "problem": "Your team wants an agent that reads each new support ticket, decides if it is a bug, and files a Jira issue with the right labels. Decide whether this needs an agent or a workflow. Defend the choice, then write the test plan that proves it works before release.",
      "passCriteria": [
        "Picks a design and gives reasons based on a fixed or open path.",
        "Defines a gate or check for label correctness with a labelled sample set.",
        "Sets stopping conditions and a human checkpoint for filing issues.",
        "Lists failure cases: wrong label, duplicate issue, and a tool outage."
      ]
    },
    "realWorld": "A Claude Code QA run mixes both kinds. A fixed workflow runs lint, then unit tests, then Playwright. Inside the last step an agent works out why a test fails and edits it. You test the fixed gates with plain assertions and the agent step with outcome checks.",
    "sources": [
      {
        "title": "Building effective agents",
        "url": "https://www.anthropic.com/engineering/building-effective-agents",
        "claim": "Workflows follow code-defined paths while agents direct their own process; prompt chaining and parallelization (sectioning and voting) are workflow patterns."
      },
      {
        "title": "Anthropic: Define success criteria",
        "url": "https://docs.claude.com/en/docs/build-with-claude/define-success",
        "claim": "Evals should be task-specific and mirror your real task distribution, including edge cases."
      }
    ],
    "verifiedOn": "2026-12-01"
  },
  "tool-use-and-integrations": {
    "whatIsIt": "Tool use lets a model ask your code to do something. You describe each tool with a name, a description and an input schema. The model replies with a tool_use block. Your code runs the tool and sends back a tool_result block. The model then continues.",
    "whyQaCares": "Most agent bugs sit at the tool boundary. The model may send bad arguments, pick the wrong tool, or get an error it cannot read. This is plain interface testing, and QA is good at it. A clear schema and error message prevent many failures.",
    "twentyPercent": [
      "A tool definition has name, description and input_schema (JSON Schema).",
      "Write long, clear descriptions: what it does, when to use it, what it returns.",
      "The model's reply has stop_reason tool_use and one or more tool_use blocks.",
      "Match each tool_result to its call with tool_use_id.",
      "Set is_error to true when a tool fails, and say why in the content.",
      "Validate model arguments against the schema before you run the tool.",
      "Never trust arguments blindly. They can be wrong or hostile."
    ],
    "analogy": "A tool definition is a menu card in a restaurant. A clear menu gets the right order. A vague menu gets the wrong dish. The schema is the order form the kitchen insists on.",
    "technical": {
      "explanation": "Each client tool has a name, a description and an input_schema. When Claude wants a tool, the response has stop_reason tool_use and a tool_use block with an id, name and input. Your code runs the tool and replies with a tool_result block that has the same id in tool_use_id. If the call is invalid or fails, set is_error to true. The sample validates the input against a schema and builds the right tool_result in both cases.",
      "diagram": "model -> tool_use {id, name, input}\n            │\n            ▼\n   validate(input, input_schema)\n      │ ok                │ bad\n      ▼                   ▼\n  run tool        tool_result is_error=true\n      └──────► tool_result {tool_use_id} -> model",
      "code": {
        "language": "python",
        "code": "# Validate a model's tool_use block against the tool's input_schema, then build a tool_result.\ntool = {\n    \"name\": \"get_weather\",\n    \"description\": \"Get the current weather for a city. Use it when the user asks about weather.\",\n    \"input_schema\": {\"type\": \"object\",\n                     \"properties\": {\"location\": {\"type\": \"string\"}},\n                     \"required\": [\"location\"]},\n}\n\ndef validate(args, schema):\n    errors = []\n    for key in schema.get(\"required\", []):\n        if key not in args:\n            errors.append(\"missing \" + key)\n    for key, value in args.items():\n        spec = schema[\"properties\"].get(key)\n        if spec is None:\n            errors.append(\"unknown \" + key)\n        elif spec[\"type\"] == \"string\" and not isinstance(value, str):\n            errors.append(key + \" must be a string\")\n    return errors\n\ndef tool_result(block):\n    errs = validate(block[\"input\"], tool[\"input_schema\"])\n    result = {\"type\": \"tool_result\", \"tool_use_id\": block[\"id\"]}\n    if errs:\n        result.update({\"content\": \"; \".join(errs), \"is_error\": True})\n    else:\n        result[\"content\"] = \"15 degrees\"\n    return result\n\nprint(tool_result({\"type\": \"tool_use\", \"id\": \"toolu_1\", \"name\": \"get_weather\", \"input\": {\"location\": \"Paris\"}}))\nprint(tool_result({\"type\": \"tool_use\", \"id\": \"toolu_2\", \"name\": \"get_weather\", \"input\": {\"city\": \"Paris\"}}))",
        "note": "Run: python3 tooluse.py. Expected output: the first line is a tool_result with content '15 degrees'. The second line is a tool_result with is_error True and content 'missing location; unknown city'. No API key needed."
      }
    },
    "directApplication": "Define three tools for a test agent: run_test, read_report and file_bug. Write each schema and a description of at least three sentences. Build a validator and a table of good and bad argument sets. Check that every bad set returns is_error true.",
    "drills": {
      "basic": {
        "task": "Run tooluse.py. Find the tool_use_id in both outputs and confirm each one matches the input block.",
        "successCheck": "Both results echo the id of their own call, and you can say why that id is needed."
      },
      "intermediate": {
        "task": "Add a number field called days with type number to the schema. Extend validate so a string value for days is rejected. Add one good and one bad test.",
        "successCheck": "The bad call returns is_error True with a message that names days, and the good call still works."
      },
      "advanced": {
        "task": "Write two near-duplicate tool descriptions, then rewrite them so the difference is clear. Create ten test prompts and a table of the expected tool for each.",
        "successCheck": "You have a ten-row table with the expected tool, and the rewritten descriptions state when to use each tool and when not to."
      }
    },
    "recall": [
      {
        "q": "What three fields define a client tool?",
        "a": "name, description and input_schema, where the schema is a JSON Schema object."
      },
      {
        "q": "Which stop_reason tells you the model wants a tool?",
        "a": "tool_use. The response then has one or more tool_use blocks to run."
      },
      {
        "q": "How do you link a result to its tool call?",
        "a": "Set tool_use_id in the tool_result block to the id of the tool_use block."
      },
      {
        "q": "How do you report a failed tool run to the model?",
        "a": "Send a tool_result with is_error set to true and a clear message in content."
      },
      {
        "q": "Why should descriptions be long and detailed?",
        "a": "The model picks tools from the description, so more context about use and limits gives better calls."
      }
    ],
    "masteryTest": {
      "problem": "An agent has two tools, search_tests and run_tests. It often calls run_tests with a test name that does not exist, then gives up after the error. Design a fix across the schema, the validator and the error text. Then build a check that proves it works.",
      "passCriteria": [
        "Adds an enum or pattern to the schema, or checks the name before running.",
        "Returns an error message that tells the model how to fix the call.",
        "Writes tests with valid, invalid and missing arguments.",
        "Measures the failure rate on a fixed prompt set before and after the fix."
      ]
    },
    "realWorld": "When Claude Code runs a test through a tool, the same tool_use and tool_result exchange happens. As an SDET you write the schemas for your own test tools and the validators behind them. You also read the logs of each tool call to find where a QA agent went wrong.",
    "sources": [
      {
        "title": "Define tools",
        "url": "https://docs.claude.com/en/docs/agents-and-tools/tool-use/implement-tool-use",
        "claim": "A tool has name, description and input_schema; longer descriptions help the model pick and use the tool."
      },
      {
        "title": "Handle tool calls",
        "url": "https://docs.claude.com/en/docs/agents-and-tools/tool-use/handle-tool-calls",
        "claim": "stop_reason tool_use carries tool_use blocks; results go back as tool_result with tool_use_id, and is_error marks failures."
      }
    ],
    "verifiedOn": "2026-12-01"
  },
  "11-llm-engineering": {
    "whatIsIt": "LLM engineering is the work of making model calls reliable in a real product. You write prompts, set output formats, and control cost and speed. You also test the outputs. The model changes, so tests must catch drift when it does.",
    "whyQaCares": "An LLM call is not a normal function. The same input can give different text. So you cannot rely on one manual check. You need fixed inputs, expected outputs and a pass rate that you track on every change to a prompt or a model.",
    "twentyPercent": [
      "Treat a prompt like code. Keep it in version control and test it.",
      "Ask for a fixed output format, such as JSON, and parse it strictly.",
      "A parse failure is a test failure. Never ignore it silently.",
      "Use a golden set: fixed inputs with expected outputs.",
      "Run the golden set on every prompt or model change.",
      "Keep tests offline by faking the model in unit tests.",
      "Track cost and latency along with quality."
    ],
    "analogy": "A prompt is a recipe, and a golden set is a taste test. After each change to the recipe, you cook the same dishes again. If one tastes wrong, you know which change caused it.",
    "technical": {
      "explanation": "A golden-output test runs a fixed list of inputs through your LLM call and compares each result with the expected value. The sample forces JSON output and parses it, so malformed output fails loudly. The model is faked so the test is fast and offline. In production you run the same cases against the real model on a schedule and watch the pass rate, because real outputs can vary between runs.",
      "diagram": "golden set (input, expect)\n      │\n      ▼\n[prompt] -> [LLM call] -> [parse JSON] -> [compare]\n                               │ fail           │\n                               ▼                ▼\n                          test error      pass rate %",
      "code": {
        "language": "python",
        "code": "# Golden-output regression test for an LLM call. The model is faked so the run is offline.\nimport json\n\ndef fake_llm(prompt):\n    return json.dumps({\"label\": \"bug\" if \"crash\" in prompt else \"feature\"})\n\nGOLDEN = [\n    {\"input\": \"App crash on save\", \"expect\": \"bug\"},\n    {\"input\": \"Please add dark mode\", \"expect\": \"feature\"},\n    {\"input\": \"Crash when I rotate the phone\", \"expect\": \"bug\"},\n]\n\ndef classify(text):\n    raw = fake_llm(\"Classify as bug or feature: \" + text.lower())\n    return json.loads(raw)[\"label\"]  # fails loudly if output is not valid JSON\n\npassed = 0\nfor case in GOLDEN:\n    got = classify(case[\"input\"])\n    ok = got == case[\"expect\"]\n    passed += ok\n    print(\"PASS\" if ok else \"FAIL\", case[\"input\"], \"->\", got)\nprint(passed, \"/\", len(GOLDEN))\nassert passed == len(GOLDEN)",
        "note": "Run: python3 llmeng.py. Expected output: three PASS lines, then 3 / 3. Change an expect value to see a FAIL line and an AssertionError at the end."
      }
    },
    "directApplication": "Pick one real prompt in your product, such as bug-severity classification. Collect 30 labelled examples into a JSON file. Write a runner that calls the prompt, parses the output and prints the pass rate. Run it in CI on every prompt change.",
    "drills": {
      "basic": {
        "task": "Run llmeng.py. Change one expected label so it is wrong. Confirm that the script reports a FAIL and stops with an error.",
        "successCheck": "You see one FAIL line, a score of 2 / 3, and an AssertionError at the end."
      },
      "intermediate": {
        "task": "Make fake_llm return plain text for one input instead of JSON. Handle the parse error by counting it as a failed case and printing the reason.",
        "successCheck": "The run no longer crashes. The bad case is shown as FAIL with a parse reason, and the pass rate is correct."
      },
      "advanced": {
        "task": "Build a golden set of 20 cases, with 5 edge cases such as empty input and very long input. Add a pass-rate threshold of 90 percent that fails the run when missed.",
        "successCheck": "The runner exits with a non-zero code when the pass rate is below the threshold, and the 5 edge cases are in the data file."
      }
    },
    "recall": [
      {
        "q": "What is a golden set?",
        "a": "A fixed list of inputs with expected outputs, run on every change to detect regressions."
      },
      {
        "q": "Why ask a model for JSON output and parse it strictly?",
        "a": "Strict parsing turns a malformed reply into a clear test failure instead of a hidden bug."
      },
      {
        "q": "Why fake the model in unit tests?",
        "a": "Faking it makes tests fast, free and offline, and it isolates your code from model variation."
      },
      {
        "q": "When should you re-run your LLM tests?",
        "a": "After every change to a prompt, a model version, or parsing code, and on a schedule."
      },
      {
        "q": "What besides quality should you track?",
        "a": "Cost and latency, since a better prompt that is too slow or too costly can still fail the product."
      }
    ],
    "masteryTest": {
      "problem": "Your team upgrades to a newer model version. Support-ticket routing was 94 percent correct before. You have a week of real tickets and no labels. Plan how you would decide, with evidence, whether the upgrade is safe to ship.",
      "passCriteria": [
        "Builds a labelled sample from the real tickets, with a stated size and method.",
        "Runs old and new model on the same cases and compares pass rates.",
        "Examines the cases that changed, not only the average.",
        "Sets a clear ship or block threshold and includes cost and latency."
      ]
    },
    "realWorld": "LLM calls sit inside the products you test and inside your own QA tools. When you use Claude Code to draft test cases, you still keep a golden set for your prompts. A prompt change goes through CI, and the pass rate gates the merge.",
    "sources": [
      {
        "title": "Define success criteria and build evaluations",
        "url": "https://docs.claude.com/en/docs/build-with-claude/define-success",
        "claim": "Evals should be task-specific and mirror real task distribution, including edge cases."
      },
      {
        "title": "Messages API reference",
        "url": "https://docs.claude.com/en/api/messages",
        "claim": "max_tokens sets the maximum number of tokens to generate before stopping, and models may stop before it."
      }
    ],
    "verifiedOn": "2026-12-01"
  },
  "evaluation-engineering": {
    "whatIsIt": "Evaluation engineering is how you measure whether an AI system is good. You build a dataset, choose metrics, and score outputs. Some metrics are exact checks. Others use a model as a judge. A good eval tells you what changed and why.",
    "whyQaCares": "An eval is a test suite for non-deterministic output. QA already knows test design, coverage and flaky checks. Those skills apply directly. The new risk is a metric that looks good but rewards the wrong thing, such as long answers.",
    "twentyPercent": [
      "Build evals from real tasks and include edge cases.",
      "Start with deterministic checks: exact match, contains, regex, JSON validity.",
      "Use model-graded checks only for fuzzy qualities, and test the grader too.",
      "A lenient metric can pass bad answers. Compare two metrics to find it.",
      "Read failing rows by hand. Averages hide problems.",
      "Keep the dataset fixed so scores are comparable between runs.",
      "Run evals in CI and track scores over time."
    ],
    "analogy": "An eval is a school exam for a model. A bad exam rewards guessing or long essays. A good exam asks the real questions and has a clear marking scheme.",
    "technical": {
      "explanation": "An eval has three parts: a dataset of cases, a scorer, and a report. The sample scores four rows with two metrics. Exact match is strict. Contains is lenient. The two scores differ, and the lenient pass shows a row where a hedging answer was accepted. This is the kind of flaw you look for. Tools such as promptfoo let you declare the same idea in config with assert types like contains and icontains.",
      "diagram": "dataset rows (expected, output)\n      │\n      ▼\n┌─────────┐   ┌─────────┐\n│ exact   │   │contains │  two scorers\n└────┬────┘   └────┬────┘\n     └──► compare ◄┘ -> flag lenient passes -> report",
      "code": {
        "language": "python",
        "code": "# An eval scorer: exact-match accuracy plus a length-bias check on a tiny dataset.\nrows = [\n    {\"expected\": \"4\",  \"output\": \"4\"},\n    {\"expected\": \"Paris\", \"output\": \"paris\"},\n    {\"expected\": \"7\",  \"output\": \"The answer might be 8, or perhaps 7, it depends.\"},\n    {\"expected\": \"no\", \"output\": \"yes\"},\n]\n\ndef exact(row):\n    return row[\"output\"].strip().lower() == row[\"expected\"].strip().lower()\n\ndef contains(row):\n    return row[\"expected\"].lower() in row[\"output\"].lower()\n\ndef rate(fn):\n    return sum(fn(r) for r in rows) / len(rows)\n\nprint(\"exact   =\", rate(exact))\nprint(\"contains=\", rate(contains))\n# The 'contains' metric accepts the rambling third answer. Compare both to spot a lenient metric.\nfor r in rows:\n    if contains(r) and not exact(r):\n        print(\"lenient pass:\", r[\"output\"])",
        "note": "Run: python3 evals.py. Expected output: exact = 0.5, contains= 0.75, then the line 'lenient pass: The answer might be 8, or perhaps 7, it depends.' That line shows the contains metric is too lenient."
      }
    },
    "directApplication": "Create an eval for one agent task, such as picking the right test to run for a code change. Build 25 cases. Score with an exact check first, then add a judge for the reasoning. Review every failed row and write down the pattern.",
    "drills": {
      "basic": {
        "task": "Run evals.py. Explain why the contains score is higher than the exact score and which row causes the gap.",
        "successCheck": "You identify the rambling answer for expected 7 and say that contains accepted a hedged reply."
      },
      "intermediate": {
        "task": "Add a third scorer that rejects outputs longer than 20 characters. Add one new row with a short wrong answer. Print all three scores.",
        "successCheck": "Three scores print, the new row fails all of them, and the long hedged answer now fails the length scorer."
      },
      "advanced": {
        "task": "Write a metric that you think is flawed, such as a score that rewards length. Build five rows that expose it. Then write a better metric and show both scores side by side.",
        "successCheck": "The flawed metric ranks a wrong long answer above a right short one, and the fixed metric reverses that ranking."
      }
    },
    "recall": [
      {
        "q": "What are the three parts of an eval?",
        "a": "A dataset of cases, a scorer that grades each output, and a report that summarises the results."
      },
      {
        "q": "Why start with deterministic checks?",
        "a": "They are cheap, repeatable and easy to trust. Use model grading only where a plain check cannot work."
      },
      {
        "q": "How can a flawed metric mislead you?",
        "a": "It rewards an easy proxy, such as length, instead of true quality, so scores rise while quality does not."
      },
      {
        "q": "Why read individual failing rows?",
        "a": "Averages hide patterns. Reading failures shows the cause and gives new test cases."
      },
      {
        "q": "Why keep the eval dataset fixed?",
        "a": "A fixed set makes scores comparable between runs, so you can tell if a change helped or hurt."
      }
    ],
    "masteryTest": {
      "problem": "A team says their summarizer is 'great' because it scores 4.6 out of 5 on a model-graded metric. You suspect the judge likes long summaries. Design the experiment that tests this claim and say what result would prove you right.",
      "passCriteria": [
        "Builds a set that separates length from quality, such as short good and long bad summaries.",
        "Compares judge scores with human labels on a sample.",
        "States the result that would confirm the length bias, with numbers.",
        "Proposes a fix, such as a rubric, a length control, or a second metric."
      ]
    },
    "realWorld": "In an agentic QA workflow, evals are your safety net. Before you let Claude Code write Playwright tests, you build an eval that checks whether the generated tests run and catch seeded bugs. You can wire the same cases into a promptfoo config and run them in CI.",
    "sources": [
      {
        "title": "Define success criteria and build evaluations",
        "url": "https://docs.claude.com/en/docs/build-with-claude/define-success",
        "claim": "Evals should be task-specific and mirror the real task distribution, including edge cases."
      },
      {
        "title": "promptfoo expected outputs",
        "url": "https://www.promptfoo.dev/docs/configuration/expected-outputs/",
        "claim": "Assertions such as contains, icontains and regex are deterministic checks, and llm-rubric is a model-graded check that needs a provider."
      }
    ],
    "verifiedOn": "2026-12-01"
  },
  "llm-fundamentals": {
    "whatIsIt": "A large language model predicts the next token, one at a time. A token is a piece of text, often part of a word. The model scores every possible next token. Then a sampling step picks one. The text you read is a long chain of those picks.",
    "whyQaCares": "This explains odd model behaviour. Output varies because sampling is random. Long inputs can crowd out the task because the context window is limited. Knowing these limits helps you write fair tests and spot failures that are expected, not bugs.",
    "twentyPercent": [
      "Models read and write tokens, not whole words or characters.",
      "The model gives a score to each possible next token. Sampling picks one.",
      "A lower temperature makes the top choice more likely. A higher one spreads the choice.",
      "The context window holds everything in the request, including tool results and tool definitions.",
      "The output also counts toward the window.",
      "max_tokens caps the length of the reply, and the model may stop sooner.",
      "The model can state wrong things with confidence. Always verify important facts."
    ],
    "analogy": "Next-token prediction is like phone autocomplete, but much larger. It guesses the next word again and again. Temperature is how bold the guess is allowed to be.",
    "technical": {
      "explanation": "The model produces a score for each token. Softmax turns scores into probabilities. Dividing by a temperature first changes how sharp they are: low temperature gives a peaked spread, high temperature a flatter one. The sample prints this for three temperatures. It also shows a budget check. The context window must hold the prompt, the tool definitions and the reply, so a long prompt can leave no room for output.",
      "diagram": "text -> [tokenizer] -> tokens\n                        │\n                        ▼\n   [model] -> scores per token\n                        │ softmax(scores / temperature)\n                        ▼\n   probabilities -> sample -> next token -> (repeat)",
      "code": {
        "language": "python",
        "code": "# Sampling temperature on a softmax over next-token scores, plus a context-budget check.\nimport math\n\ndef softmax(scores, temperature):\n    scaled = [s / temperature for s in scores]\n    m = max(scaled)\n    exps = [math.exp(s - m) for s in scaled]\n    total = sum(exps)\n    return [e / total for e in exps]\n\ntokens = [\"pass\", \"fail\", \"skip\"]\nscores = [2.0, 1.0, 0.1]\nfor t in (0.2, 1.0, 2.0):\n    probs = softmax(scores, t)\n    print(\"T=%.1f\" % t, {tok: round(p, 3) for tok, p in zip(tokens, probs)})\n\ndef fits(prompt_tokens, tool_tokens, max_output, window):\n    return prompt_tokens + tool_tokens + max_output <= window\n\nprint(fits(150000, 10000, 8000, 200000), fits(195000, 10000, 8000, 200000))",
        "note": "Run: python3 llmfund.py. Expected output: three lines for T=0.2, 1.0 and 2.0 with pass probabilities 0.993, 0.659 and 0.502, then 'True False' for the two context budget checks. The scores are made-up numbers, not from a real model."
      }
    },
    "directApplication": "Write a short test note on one product feature that uses an LLM. List which parts are random, which inputs could overflow the context window, and where max_tokens could cut an answer. Turn each point into a test case with a clear pass rule.",
    "drills": {
      "basic": {
        "task": "Run llmfund.py. Describe in two sentences how the pass probability changes as temperature goes from 0.2 to 2.0.",
        "successCheck": "You say the top token's probability falls from 0.993 to 0.502 and that higher temperature makes choices more varied."
      },
      "intermediate": {
        "task": "Change the scores so two tokens are tied. Run the script at the three temperatures and write down what you see. Explain why a tie makes sampling more random.",
        "successCheck": "The two tied tokens have equal probability at every temperature, and your note links that to more varied output."
      },
      "advanced": {
        "task": "Extend fits to include a safety margin of 5 percent of the window. Write five test cases that sit just below and just above the limit, and run them.",
        "successCheck": "The five cases give the right True or False on both sides of the limit, and the margin changes at least one result."
      }
    },
    "recall": [
      {
        "q": "What does an LLM predict at each step?",
        "a": "The next token, by scoring all possible tokens and sampling one of them."
      },
      {
        "q": "What does a lower temperature do to sampling?",
        "a": "It makes the highest-scoring token much more likely, so output is more focused and repeatable."
      },
      {
        "q": "What counts toward the context window?",
        "a": "The system prompt, all messages including tool results, the tool definitions, and the output the model generates."
      },
      {
        "q": "What does max_tokens control?",
        "a": "The maximum number of tokens to generate before stopping. The model may stop earlier."
      },
      {
        "q": "Why can the same prompt give different answers?",
        "a": "Sampling is random, so a different token can be picked at any step, and the rest of the text then changes."
      }
    ],
    "masteryTest": {
      "problem": "A chat feature works in demos but fails for long-time users. Their conversations, with tool results, are very long. Answers get cut off or ignore early instructions. Explain the likely causes from first principles and design tests that reproduce them.",
      "passCriteria": [
        "Names context window overflow and the cap on output tokens as likely causes.",
        "Builds a test that grows a conversation until the failure appears.",
        "Measures at which length the first instruction is ignored or the reply is cut.",
        "Proposes a fix, such as trimming or summarising older turns, and tests it."
      ]
    },
    "realWorld": "When a Claude Code session on a big test suite gets slow or forgets earlier steps, the context window is the cause. You plan QA agent runs in small tasks with focused tool results. You also set expectations that some output variation is normal, so you test outcomes, not exact words.",
    "sources": [
      {
        "title": "Context windows",
        "url": "https://docs.claude.com/en/docs/build-with-claude/context-windows",
        "claim": "Everything in the request counts toward the context window: system prompt, messages, tool results and tool definitions, and the output also counts."
      },
      {
        "title": "Messages API reference",
        "url": "https://docs.claude.com/en/api/messages",
        "claim": "max_tokens is the maximum number of tokens to generate before stopping, and models may stop before it."
      }
    ],
    "verifiedOn": "2026-12-01"
  }
};
