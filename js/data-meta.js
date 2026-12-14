/* CCAR-F v1.1 Domain, Scenario, Cheat-Sheet, and Practice Set Metadata */
export const LETTERS = ["A", "B", "C", "D"];
export const EXAM_DURATION_SEC = 120 * 60;

export const DOMAINS = {
  1: {
    id: 1,
    name: "Agentic Architecture & Orchestration",
    short: "D1: Agentic Architecture",
    weight: 27,
    targetCount: 16,
    hook: "Drive loops via `stop_reason`, keep Hub-and-Spoke routing, pass subagent context explicitly via `Task`, and use **Hooks** for 100% rules."
  },
  2: {
    id: 2,
    name: "Tool Design & MCP Integration",
    short: "D2: Tool Design & MCP",
    weight: 18,
    targetCount: 11,
    hook: "Keep **4–5 tools** per agent (18 = confusion), write clear descriptions, use structured `isError` flags, and distinguish `[]` from server crashes."
  },
  3: {
    id: 3,
    name: "Claude Code Configuration & Workflows",
    short: "D3: Claude Code & CI/CD",
    weight: 20,
    targetCount: 12,
    hook: "`CLAUDE.md` (repo) vs `~/.claude/` (personal), `.claude/rules/` `paths:` globs, `SKILL.md` `context: fork`, Plan Mode vs Direct, `-p` for CI/CD."
  },
  4: {
    id: 4,
    name: "Prompt Engineering & Structured Output",
    short: "D4: Prompts & JSON Schema",
    weight: 20,
    targetCount: 12,
    hook: "Nullable JSON fields stop fake IDs, `strict: true` / `json_schema` guarantee structure, few-shot beats rules, Batches for overnight jobs."
  },
  5: {
    id: 5,
    name: "Context Management & Reliability",
    short: "D5: Context & Reliability",
    weight: 15,
    targetCount: 9,
    hook: "Keep exact IDs in an un-summarized **case facts block**, trim 40+ field outputs, beat lost-in-the-middle (key facts first), escalate gaps."
  }
};

export const SCENARIOS = {
  S1: {
    id: "S1",
    title: "Customer Support Resolution Agent",
    context: "Claude Agent SDK support agent resolving returns, billing disputes, and account issues with an 80%+ first-contact target while escalating policy exceptions safely.",
    tools: "`get_customer`, `lookup_order`, `process_refund`, `escalate_to_human`",
    domains: "Domains 1, 2, 5",
    hook: "Verify ID before refund via `PreToolUse` hook; normalize dates in `PostToolUse`; hand off structured summaries; keep persistent case facts."
  },
  S2: {
    id: "S2",
    title: "Code Generation with Claude Code",
    context: "Accelerating team coding, refactoring, debugging, and documentation using `CLAUDE.md`, custom slash commands, skills, and Plan Mode vs Direct Execution.",
    tools: "`CLAUDE.md`, `.claude/commands/`, `.claude/rules/`, Plan Mode",
    domains: "Domains 3, 5",
    hook: "Project configs live in Git (`.claude/`); Plan Mode for big multi-file refactors; Direct Execution for small bug fixes; `--resume` + changed files."
  },
  S3: {
    id: "S3",
    title: "Multi-Agent Research System",
    context: "Hub-and-spoke Coordinator delegating to 4 specialized subagents (Web Search, Document Analysis, Findings Synthesis, Report Generation) for cited reports.",
    tools: "`Task` tool, `AgentDefinition`, scoped `verify_fact`, `load_document`",
    domains: "Domains 1, 2, 5",
    hook: "Subagents have NO shared memory—pass findings + provenance explicitly; emit parallel `Task` calls in 1 turn; give Synthesis scoped `verify_fact`."
  },
  S4: {
    id: "S4",
    title: "Developer Productivity with Claude",
    context: "Agent SDK tools helping engineers explore unfamiliar legacy codebases, generate boilerplate, and automate engineering workflows.",
    tools: "`Read`, `Write`, `Bash`, `Grep`, `Glob`, project `.mcp.json`",
    domains: "Domains 1, 2, 3",
    hook: "Search before loading (`Grep`/`Glob`); keep 4–5 focused tools per agent; isolate noisy exploration with `context: fork`; scope `.mcp.json` via `${ENV}`."
  },
  S5: {
    id: "S5",
    title: "Claude Code for Continuous Integration",
    context: "Integrating Claude Code into CI/CD pipelines for automated PR code reviews, test generation, and team rule enforcement while minimizing false positives.",
    tools: "`claude -p` (`--print`), `.claude/rules/`, `PreToolUse` hooks, multi-pass PR prompts",
    domains: "Domains 3, 4",
    hook: "`-p` = Print & Exit (`--batch` is fake); define severity with CODE examples; split large 14-file PRs into per-file + cross-file passes."
  },
  S6: {
    id: "S6",
    title: "Structured Data Extraction",
    context: "Extracting clean, validated structured JSON from messy PDFs and invoices with schema enforcement, retry loops, batching, and citations.",
    tools: "`strict: true`, `json_schema`, Pydantic retry loop, Message Batches, `cache_control`",
    domains: "Domains 4, 5",
    hook: "Nullable fields prevent fake numbers; feed exact Pydantic math errors on retry; `cache_control` prefix order = `tools -> system -> messages`."
  }
};

export const CHEAT_SHEET = [
  { tag: "D1 · Loops", text: "**Hooks = 100% Guarantee, Prompts = Maybe.** Never rely on bold text alone for compliance gates." },
  { tag: "D1 · Control", text: "Always check `stop_reason === \"tool_use\"` vs `\"end_turn\"`. Never parse text like `\"I'm done\"`." },
  { tag: "D1 · Subagents", text: "Subagents start **blind** (isolated context). Pass prior findings + metadata explicitly via `Task`." },
  { tag: "D1 · Speed", text: "Emit **multiple `Task` calls in 1 response** to run independent subagents in parallel." },
  { tag: "D2 · Tool Count", text: "**4–5 Tools = Sharp Focus, 18 Tools = Confusion.** Keep each subagent strictly scoped to its role." },
  { tag: "D2 · Errors", text: "Distinguish **valid empty `[]`** (stop retrying) from `isError: true` access timeouts (retry locally)." },
  { tag: "D2 · 85% Rule", text: "Give Synthesis a narrow `verify_fact` tool for common checks; route deep 15% work via Coordinator." },
  { tag: "D3 · CI/CD", text: "**`-p` (`--print`) = Print & Exit for CI/CD.** (`CLAUDE_HEADLESS` and `--batch` do NOT exist!)" },
  { tag: "D3 · Scoping", text: "`.claude/rules/` + YAML `paths:` globs load rules **only** for matching files (`src/api/**`, `**/*.test.tsx`)." },
  { tag: "D3 · Skills", text: "Use `SKILL.md` `context: fork` to keep noisy scans out of main chat + `allowed-tools` for safety." },
  { tag: "D4 · Nullables", text: "Missing invoice field? Make it **nullable** (`[\"string\", \"null\"]`) in JSON Schema so Claude returns `null`." },
  { tag: "D4 · Reviews", text: "Big PR? Split into **per-file pass + cross-file pass** + fresh instance review (never self-review)." },
  { tag: "D4 · Caching", text: "`cache_control` hashes prefix in strict order: **`tools` -> `system` -> `messages`**. Static first, changing last!" },
  { tag: "D5 · Context", text: "Keep IDs/amounts in an un-summarized **case facts block** & trim 40+ field tool JSON before appending." }
];

export const SET_META = [
  { key: "set1", num: 1, title: "Practice Set 1", range: "Questions 1–60", scenarios: "S1 · S3 · S5 · S6" },
  { key: "set2", num: 2, title: "Practice Set 2", range: "Questions 61–120", scenarios: "All 5 Domains · 12 Easy · 30 Med · 18 Hard" },
  { key: "set3", num: 3, title: "Practice Set 3", range: "Questions 121–180", scenarios: "All 5 Domains · 15 Easy · 27 Med · 18 Hard" },
  { key: "set4", num: 4, title: "Practice Set 4", range: "Questions 181–240", scenarios: "All 5 Domains · 15 Easy · 27 Med · 18 Hard" },
  { key: "set5", num: 5, title: "Practice Set 5", range: "Questions 241–300", scenarios: "All 5 Domains · 15 Easy · 27 Med · 18 Hard" },
  { key: "set6", num: 6, title: "Practice Set 6", range: "Questions 301–360", scenarios: "All 5 Domains · 15 Easy · 27 Med · 18 Hard" }
];
