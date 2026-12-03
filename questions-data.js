/* ============================================================================
   CCAR-F v1.1 Question Bank Data
   - Set 1 (Questions 1-60): Original scenario-based bank (16 D1, 11 D2, 12 D3, 12 D4, 9 D5)
   - Sets 2-6 (Questions 61-360): Imported from set1-5.json (60 questions each)
   ============================================================================ */
window.CCARF_QUESTION_BANK = {
  "set1": [
    {
      "id": 1,
      "scenarioId": "S1",
      "domain": 1,
      "task": "1.1",
      "selectCount": 1,
      "question": "Your Customer Support Agent loops in an API script to look up orders and issue refunds. Sometimes the loop stops early right after Claude writes `\"I will check your order now\"`, before calling `lookup_order`. How should your code control when the **agentic loop** continues or stops?",
      "hint": "Check the structured API field that tells you if Claude wants a tool or finished its turn.",
      "options": [
        "Check if the assistant message contains any text block and stop immediately if text exists.",
        "Inspect `stop_reason`: keep running tools when it equals `\"tool_use\"`, and stop only when it equals `\"end_turn\"`.",
        "Search the assistant text with a regex for phrases like `\"I have completed your request\"`.",
        "Hardcode a fixed loop of 3 turns so every customer ticket runs the exact same number of steps."
      ],
      "correct": [
        1
      ],
      "memoryTakeaway": "Always drive the agentic loop with `stop_reason === \"tool_use\"` vs `\"end_turn\"`, never text parsing.",
      "explanation": "Claude often outputs a short helpful sentence alongside a `tool_use` block. Reading the typed `stop_reason` field guarantees your loop executes every requested tool when `stop_reason` is `\"tool_use\"` and terminates cleanly when Claude returns `\"end_turn\"`.",
      "traps": {
        "0": "Claude frequently includes friendly status text together with a tool call, so stopping on any text aborts the workflow before tools execute.",
        "2": "Natural language phrases vary across turns and can accidentally trigger early exit or an infinite loop if Claude changes wording.",
        "3": "A fixed 3-turn cap breaks simple 1-turn greetings and cuts off complex multi-step billing investigations."
      }
    },
    {
      "id": 2,
      "scenarioId": "S1",
      "domain": 1,
      "task": "1.1",
      "selectCount": 1,
      "question": "In the support agent loop, Claude returns a `tool_use` block with `id: \"toolu_01ABC\"` to call `lookup_order`. Your server fetches the order JSON successfully. What must your code send back in the next API request so Claude can reason on the result?",
      "hint": "Each tool output must link back to the exact ID Claude requested inside the conversation history.",
      "options": [
        "Append a `user` message containing a `tool_result` block with `tool_use_id: \"toolu_01ABC\"` to the full message history.",
        "Replace the system prompt with the order JSON and start a fresh empty `messages` array.",
        "Send only the order JSON as an `assistant` message so Claude treats it as prior knowledge.",
        "Run a hardcoded `if/else` decision tree in Python to reply directly without calling Claude again."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Append `tool_result` (matching `tool_use_id`) into the full `messages` history on every turn.",
      "explanation": "The Messages API is stateless, so your application must preserve the prior turns and append a `user` message with a `tool_result` content block matching the exact `tool_use_id`. This lets Claude inspect the real order data and decide the next step.",
      "traps": {
        "1": "Dropping conversation history breaks multi-turn context and violates the tool-use pairing contract.",
        "2": "Tool results belong in `user` role `tool_result` blocks, not fabricated `assistant` turns.",
        "3": "Hardcoding response logic defeats model-driven reasoning on ambiguous customer requests."
      }
    },
    {
      "id": 3,
      "scenarioId": "S1",
      "domain": 1,
      "task": "1.4",
      "selectCount": 1,
      "question": "Security rules require that the support agent MUST verify the customer via `get_customer` before calling `process_refund`. Even with `\"ALWAYS verify customer first\"` in bold inside the system prompt, angry customer chats occasionally skip verification. What is the **most reliable fix**?",
      "hint": "Prompts are probabilistic; use code when a rule must hold 100% of the time.",
      "options": [
        "Rewrite the system prompt in ALL CAPS with three warning examples at the top.",
        "Add a programmatic prerequisite gate (`PreToolUse` hook) that blocks `process_refund` unless `get_customer` has returned a verified ID.",
        "Lower temperature to `0.0` so the system prompt instruction works 100% of the time.",
        "Tell the customer in a welcome banner to provide their ID before typing."
      ],
      "correct": [
        1
      ],
      "memoryTakeaway": "Hooks and prerequisite gates = 100% guarantee; system prompts = probabilistic.",
      "explanation": "Prompt instructions always carry a non-zero failure rate under unusual phrasing. A `PreToolUse` hook or programmatic gate in code physically blocks `process_refund` until `get_customer` completes, guaranteeing 100% compliance.",
      "traps": {
        "0": "Stronger wording improves compliance slightly but never delivers a deterministic guarantee.",
        "2": "Temperature `0` reduces randomness, yet it still cannot enforce hard security or financial state rules.",
        "3": "A UI banner does not stop the agent itself from invoking `process_refund` prematurely."
      }
    },
    {
      "id": 4,
      "scenarioId": "S1",
      "domain": 1,
      "task": "1.5",
      "selectCount": 1,
      "question": "Company policy states that automated refunds over **$500** require human supervisor approval. How should you enforce this **$500 cap** in the Claude Agent SDK?",
      "hint": "Intercept the outgoing tool call before money moves, and route big refunds to human escalation.",
      "options": [
        "Ask Claude to double-check the math and self-report if the refund feels large.",
        "Implement a `PreToolUse` hook that intercepts `process_refund` calls above `$500`, blocks execution, and redirects to `escalate_to_human`.",
        "Let `process_refund` execute first, then send an alert email to finance afterward.",
        "Remove `process_refund` completely and escalate 100% of refund requests to humans."
      ],
      "correct": [
        1
      ],
      "memoryTakeaway": "Use a `PreToolUse` hook to block policy-violating tool calls and redirect to human escalation.",
      "explanation": "Intercepting outgoing tool calls via a hook guarantees no refund over $500 can ever reach the payment backend, while cleanly telling the agent to route the case through `escalate_to_human`—preserving your 80%+ automation target for normal orders.",
      "traps": {
        "0": "Self-checking via prompt alone fails intermittently on edge cases like multi-item totals or currency conversions.",
        "2": "Alerting after the money leaves the account fails financial compliance.",
        "3": "Removing `process_refund` destroys the 80%+ first-contact resolution target for valid routine refunds."
      }
    },
    {
      "id": 5,
      "scenarioId": "S1",
      "domain": 1,
      "task": "1.5",
      "selectCount": 1,
      "question": "In your support system, `lookup_order` returns **Unix timestamps** (e.g., `1764681600`) and numeric status codes (`3`), while the billing MCP server returns **ISO-8601 dates** and text statuses (`\"DELIVERED\"`). Claude keeps misreading refund eligibility windows. What is the cleanest SDK fix?",
      "hint": "Clean and standardize tool outputs right after they run, before Claude sees them.",
      "options": [
        "Use a `PostToolUse` hook to normalize all timestamps to ISO-8601 and map numeric codes to clear strings before feeding results to Claude.",
        "Add a 20-line Unix-epoch math formula to the system prompt so Claude calculates dates manually.",
        "Switch to a larger reasoning model and raise `max_tokens` to 8,192.",
        "Tell customers to wait while support converts dates manually."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "`PostToolUse` hooks normalize messy tool formats into clean standard data before Claude reasons.",
      "explanation": "A `PostToolUse` hook runs deterministically right after tool execution and transforms heterogeneous timestamps and numeric codes into one clean format. Claude then compares dates reliably with zero arithmetic errors.",
      "traps": {
        "1": "Asking an LLM to perform Unix timestamp math in prose wastes tokens and causes off-by-one day errors.",
        "2": "Larger models still waste effort converting raw epochs when code can convert them cleanly in microseconds.",
        "3": "Manual conversion breaks automated first-contact resolution."
      }
    },
    {
      "id": 6,
      "scenarioId": "S1",
      "domain": 1,
      "task": "1.4",
      "selectCount": 2,
      "question": "A customer writes one message asking about **two unrelated problems**: (1) a cracked mug from Order #8812 needing a refund, and (2) an unexpected duplicate monthly charge on their card. **Select TWO** architectural practices for handling this multi-concern ticket cleanly.",
      "hint": "Break the ticket into separate tracks, investigate both using shared verified customer context, and unite the answer.",
      "options": [
        "Decompose the request into distinct concern items and investigate each in parallel using shared verified customer context.",
        "Force the customer to open two separate chat sessions before answering either issue.",
        "Synthesize the findings from all tracks into one clear unified customer response at the end.",
        "Reply immediately after solving the first concern and ignore the duplicate charge."
      ],
      "correct": [
        0,
        2
      ],
      "memoryTakeaway": "Decompose multi-concern tickets, investigate tracks in parallel with shared context, then unify one reply.",
      "explanation": "Breaking a multi-concern message into distinct sub-tasks lets the agent gather order and billing facts in parallel without dropping either issue, then merge both resolutions into a single coherent reply.",
      "traps": {
        "1": "Forcing users to restart in separate chats ruins customer experience and hurts first-contact resolution.",
        "3": "Ignoring the second issue forces the customer to contact support again, failing resolution goals."
      }
    },
    {
      "id": 7,
      "scenarioId": "S1",
      "domain": 1,
      "task": "1.4",
      "selectCount": 1,
      "question": "After investigating a disputed VIP charge, the agent calls `escalate_to_human`. In your company's helpdesk UI, human agents **cannot view the AI chat transcript**. What should `escalate_to_human` receive?",
      "hint": "Human agents start blind if you do not hand them structured facts and a next step.",
      "options": [
        "Only the customer's first name and a polite apology note.",
        "A structured handoff summary containing customer ID, root cause, disputed amount, tools checked, and recommended action.",
        "A single boolean `escalated: true` flag so the human asks the customer to re-explain everything.",
        "A raw dump of all system prompts and JSON tool schemas."
      ],
      "correct": [
        1
      ],
      "memoryTakeaway": "Handoffs must pass structured facts (ID, root cause, amount, next action) because humans lack chat transcripts.",
      "explanation": "Because human specialists cannot read the prior AI conversation, a structured handoff protocol prevents customers from repeating themselves and lets humans approve or resolve the case immediately.",
      "traps": {
        "0": "A name and apology give the specialist zero context to take action.",
        "2": "Asking the customer to repeat everything creates frustration and slows resolution.",
        "3": "Internal schemas and prompts add noise and expose system details instead of case facts."
      }
    },
    {
      "id": 8,
      "scenarioId": "S1",
      "domain": 1,
      "task": "1.6",
      "selectCount": 1,
      "question": "Billing disputes can stem from expired promo codes, carrier damage, or duplicate bank holds—and each next lookup depends on what the previous tool returns. Which task orchestration pattern fits best?",
      "hint": "Compare rigid fixed chains against adaptive reasoning when findings steer the next step.",
      "options": [
        "A rigid fixed pipeline that always runs every single billing, shipping, and promo tool in a hardcoded order.",
        "Model-driven dynamic adaptive investigation where Claude picks the next tool based on intermediate findings.",
        "A static FAQ template returned before running any lookup tools.",
        "Spawning 10 identical subagents to guess the root cause without calling MCP tools."
      ],
      "correct": [
        1
      ],
      "memoryTakeaway": "Use dynamic adaptive investigation when intermediate results determine which step comes next.",
      "explanation": "Open-ended troubleshooting requires adaptive investigation: Claude calls `lookup_order`, inspects the cause, and selects only the follow-up checks needed for that specific dispute.",
      "traps": {
        "0": "Fixed sequential pipelines cannot adapt to unexpected findings and waste API calls on irrelevant tools.",
        "2": "Static FAQs cannot resolve account-specific billing disputes.",
        "3": "Guessing without grounded MCP tool data causes hallucinations."
      }
    },
    {
      "id": 9,
      "scenarioId": "S1",
      "domain": 2,
      "task": "2.1",
      "selectCount": 1,
      "question": "During testing, the support agent frequently calls `lookup_order` when it should call `get_customer` because both descriptions simply say `\"Fetches user record\"` and `\"Fetches order record\"`. What is the **best first change** to fix this misrouting?",
      "hint": "Start with the simplest proportionate fix: tool descriptions are Claude's primary selector.",
      "options": [
        "Rewrite both tool descriptions clearly with exact purpose, expected inputs (`email` vs `order_id`), example queries, and when NOT to use each tool.",
        "Build a separate ML routing microservice in front of Claude.",
        "Merge `get_customer`, `lookup_order`, `process_refund`, and `escalate_to_human` into one giant mega-tool.",
        "Double the agent's model tier and add a 1,000-word chain-of-thought prompt."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Rich, distinct tool descriptions (inputs, examples, boundaries) are the first fix for tool misrouting.",
      "explanation": "Tool descriptions serve as the primary decision guide for Claude. Clarifying inputs, outputs, example queries, and boundary rules fixes misrouting directly without costly new infrastructure.",
      "traps": {
        "1": "Adding a separate ML routing microservice is over-engineered before fixing minimal tool descriptions.",
        "2": "Combining unrelated financial and read tools creates messy schemas and dangerous permission scope.",
        "3": "Even the strongest model fails when two tool contracts give ambiguous, overlapping guidance."
      }
    },
    {
      "id": 10,
      "scenarioId": "S1",
      "domain": 2,
      "task": "2.1",
      "selectCount": 1,
      "question": "You fixed your MCP tool descriptions, yet whenever a user asks `\"What is your general refund policy?\"`, Claude still wrongly triggers `process_refund`. Checking the system prompt, you spot: `\"Whenever the user mentions 'refund', immediately call process_refund.\"`. What is the root cause?",
      "hint": "Check how keyword rules in the system prompt fight with your tool boundaries.",
      "options": [
        "MCP tools cannot handle policy questions unless `strict: false` is enabled.",
        "Keyword-sensitive instructions in the system prompt override well-written tool descriptions and cause unintended tool triggers.",
        "The model needs `tool_choice: \"any\"` enabled on every conversational turn.",
        "`process_refund` requires at least 5 optional string fields to stop accidental triggers."
      ],
      "correct": [
        1
      ],
      "memoryTakeaway": "Remove keyword-trigger rules from system prompts—they override clear tool descriptions.",
      "explanation": "Hard keyword rules in system prompts (`\"if user says X, call Y\"`) force brittle associations that overpower accurate tool descriptions. Removing the keyword rule lets Claude answer policy questions directly in text and reserve `process_refund` for real requests.",
      "traps": {
        "0": "Tool strictness validates parameter types, not whether a tool should fire on a general FAQ.",
        "2": "Setting `tool_choice: \"any\"` forces Claude to call a tool every turn, making the problem worse.",
        "3": "Adding unnecessary parameters degrades schema usability without fixing the prompt rule."
      }
    },
    {
      "id": 11,
      "scenarioId": "S1",
      "domain": 2,
      "task": "2.2",
      "selectCount": 1,
      "question": "When `process_refund` fails—sometimes due to a payment gateway timeout and other times because the 30-day return window expired—the MCP server returns `\"Operation failed\"`. The agent keeps retrying expired orders and apologizing blindly for timeouts. How should you redesign MCP error responses?",
      "hint": "Give the agent structured error types and a retryable flag so it knows whether to retry or explain policy.",
      "options": [
        "Return `isError: true` with structured metadata: `errorCategory` (`transient` vs `business`), `isRetryable` boolean, and a clear explanation.",
        "Return HTTP 200 with `{ \"ok\": false }` and zero description so Claude guesses why it failed.",
        "Throw an unhandled server exception that crashes the entire agent loop on any tool error.",
        "Have the agent retry every failure 5 times before checking why it failed."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Structured `isError` payloads (`errorCategory`, `isRetryable`, reason) prevent wasted retries and bad replies.",
      "explanation": "Uniform errors like `\"Operation failed\"` blind the agent's recovery logic. Returning `isError: true` with category (`transient`, `validation`, `business`, `permission`) and `isRetryable: false/true` lets Claude retry gateway timeouts while explaining expired return windows to customers.",
      "traps": {
        "1": "Generic silent failures leave Claude guessing blindly without recovery guidance.",
        "2": "Crashing the whole agent aborts valid recovery paths and hurts user experience.",
        "3": "Retrying non-retryable business rule errors wastes latency and annoys users."
      }
    },
    {
      "id": 12,
      "scenarioId": "S1",
      "domain": 2,
      "task": "2.2",
      "selectCount": 1,
      "question": "A customer enters a misspelled email, and `get_customer` queries the database cleanly and returns `[]` (empty array) with `isError: false`. However, the agent assumes the database is down, retries 3 times, and escalates to a human. What is the design flaw?",
      "hint": "Finding zero matching records is NOT a server outage.",
      "options": [
        "The tool needs `tool_choice: \"auto\"` turned off.",
        "The agent confuses a **valid empty result** (`[]`, no match found) with an **access failure** (timeout or auth error).",
        "Database lookups must always return at least one dummy customer row.",
        "The prompt needs `cache_control` added to clear empty arrays."
      ],
      "correct": [
        1
      ],
      "memoryTakeaway": "Never confuse a valid empty result (`[]`) with an access failure—empty results mean `ask user / no match`, not retry.",
      "explanation": "An empty list means the query succeeded and zero records matched, so retrying the same query changes nothing. Distinguishing valid empty results (`no customer found — verify email`) from `isError: true` access failures stops useless retry loops.",
      "traps": {
        "0": "Disabling `tool_choice: \"auto\"` blocks normal tool calling.",
        "2": "Returning fake dummy rows creates severe data corruption and hallucinated refunds.",
        "3": "Prompt caching saves prefix input tokens; it does not handle tool result semantics."
      }
    },
    {
      "id": 13,
      "scenarioId": "S1",
      "domain": 5,
      "task": "5.1",
      "selectCount": 1,
      "question": "In long multi-turn support disputes, your pipeline runs progressive text summarization after turn 10 to save tokens. Afterward, the agent forgets exact order numbers (`#ORD-99412`) and confuses a `$142.50` refund with `$140`. How should you preserve critical details?",
      "hint": "Keep exact IDs, dates, and dollar figures outside lossy prose summaries.",
      "options": [
        "Maintain a **persistent case facts block** (one structured entry per active issue) that is never summarized away.",
        "Summarize the conversation twice as aggressively every 3 turns.",
        "Switch to a model with a 2x larger context window and keep using progressive summarization.",
        "Ask the customer to repeat their order number and dollar amount every 5 messages."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Store IDs, dates, and amounts in an un-summarized persistent case facts block—progressive summaries blur numbers.",
      "explanation": "Progressive summarization naturally rounds numbers and drops exact identifiers. Storing key facts (customer ID, order numbers, exact totals, verified issue statuses) in an un-summarized structured block keeps ground truth intact across long chats.",
      "traps": {
        "1": "More frequent summarization accelerates loss of exact IDs and amounts.",
        "2": "A bigger context window does not prevent lossy summarization if your code keeps overwriting exact numbers.",
        "3": "Repeatedly asking users for data already shared creates terrible customer support."
      }
    },
    {
      "id": 14,
      "scenarioId": "S1",
      "domain": 5,
      "task": "5.1",
      "selectCount": 1,
      "question": "`lookup_order` returns a 45-field JSON object per item (including internal warehouse bin hashes, fulfillment telemetry, and audit UUIDs). After 4 lookups, your context budget spikes and accuracy drops. What should you do?",
      "hint": "Clean the tool payload before saving it into conversation history.",
      "options": [
        "Trim verbose tool results down to the 5–6 fields relevant to support decisions BEFORE appending them to message history.",
        "Omit earlier user messages from the API `messages` array to make room for all 45 fields.",
        "Put all 45 fields inside the system prompt so they stay invisible to the user.",
        "Disable `lookup_order` after the first call."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Trim bloated 40+ field tool outputs to key fields BEFORE appending to message history.",
      "explanation": "Every turn resends the entire conversation history. Filtering out unused telemetry and retaining only the 5 needed order fields (ID, date, items, amount, status) prevents context bloat and keeps attention focused.",
      "traps": {
        "1": "Dropping earlier messages destroys conversational coherence on follow-up questions.",
        "2": "Putting per-request order dumps in the system prompt still consumes tokens and pollutes static prompt caching.",
        "3": "Disabling order lookups breaks multi-order support tickets."
      }
    },
    {
      "id": 15,
      "scenarioId": "S1",
      "domain": 5,
      "task": "5.2",
      "selectCount": 1,
      "question": "To hit the 80%+ first-contact resolution target safely, which combination of situations should trigger **immediate escalation** via `escalate_to_human`?",
      "hint": "Escalate when policy has gaps, the user explicitly asks for a human, or the agent stalls—not on simple mild frustration.",
      "options": [
        "Policy gaps with no clear rule, explicit customer request for a human manager, or stalled tool recovery after retries.",
        "Any ticket where the customer uses an exclamation mark (`!`) in their first sentence.",
        "Every single request involving more than one line item in an order.",
        "Whenever Claude guesses its internal confidence score is 7 out of 10."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Escalate on policy gaps, explicit user preference for a human, or stalled progress—not tone alone.",
      "explanation": "Clear escalation triggers focus on genuine resolution boundaries: missing policy rules, direct requests for human review, or exhausted error recovery. This protects safety while avoiding unnecessary escalations that tank first-contact resolution.",
      "traps": {
        "1": "Negative sentiment or exclamation marks do not equal case complexity—many frustrated users have simple solvable issues.",
        "2": "Multi-item orders are easily handled autonomously by decomposing and looking up each item.",
        "3": "LLM self-reported 1–10 confidence scores are poorly calibrated and unreliable."
      }
    },
    {
      "id": 16,
      "scenarioId": "S3",
      "domain": 1,
      "task": "1.2",
      "selectCount": 1,
      "question": "In your Multi-Agent Research System, developers propose letting the **Web Search** subagent invoke the **Findings Synthesis** subagent directly to save time. Why does the **hub-and-spoke coordinator pattern** reject peer-to-peer subagent calls?",
      "hint": "Centralizing routing gives you visibility, error control, and clean data flow.",
      "options": [
        "Claude Agent SDK adds a special multi-agent fee whenever two subagents share a prompt.",
        "Routing all communication through the coordinator gives unified observability, consistent error handling, and controlled scope routing.",
        "Subagents are technically forbidden from returning JSON if they have a coordinator.",
        "Peer-to-peer calls bypass `CLAUDE.md` files on disk."
      ],
      "correct": [
        1
      ],
      "memoryTakeaway": "Hub-and-spoke routing keeps all subagent traffic through the coordinator for observability and error control.",
      "explanation": "In hub-and-spoke orchestration, the coordinator owns task decomposition, tracks partial failures, prevents duplicate research loops, and routes verified outputs cleanly between specialized subagents.",
      "traps": {
        "0": "API billing depends on token usage, not a peer-to-peer surcharge.",
        "2": "Subagents routinely return structured JSON payloads back to the coordinator.",
        "3": "Peer-to-peer topology is an orchestration choice, unrelated to local `CLAUDE.md` loading."
      }
    },
    {
      "id": 17,
      "scenarioId": "S3",
      "domain": 1,
      "task": "1.2",
      "selectCount": 1,
      "question": "Users ask broad research questions like `\"Compare global EV battery supply chains 2024–2026\"`, yet final reports miss recycling and cathode raw materials entirely. Logs show the coordinator split the prompt into 2 narrow subtopics (`lithium mining` and `EV sales`). What caused this gap?",
      "hint": "Trace the failure back to how the coordinator broke up the main topic.",
      "options": [
        "The Report Generation subagent lacks internet access.",
        "Overly narrow task decomposition by the coordinator omitted key dimensions of the broad research topic.",
        "The Document Analysis subagent did not receive `tool_choice: \"any\"`.",
        "The coordinator used `stop_reason: \"end_turn\"` instead of `pause_turn`."
      ],
      "correct": [
        1
      ],
      "memoryTakeaway": "Broad topics fail when the coordinator decomposes scope too narrowly—partition full subtopics cleanly.",
      "explanation": "When a coordinator slices a broad topic into overly narrow subtasks, subagents perform well on their tiny piece while major subject areas go completely unresearched. The coordinator must partition the full research scope without overlap or blind spots.",
      "traps": {
        "0": "Report Generation is intentionally scoped without web search; missing facts come from upstream search scoping.",
        "2": "Forcing tool calls on document analysis does not create missing topics never assigned to search.",
        "3": "`end_turn` is the normal completion stop reason; `pause_turn` is for long-running server tools."
      }
    },
    {
      "id": 18,
      "scenarioId": "S3",
      "domain": 1,
      "task": "1.3",
      "selectCount": 1,
      "question": "The coordinator finishes running Web Search and Document Analysis subagents, then spawns the Findings Synthesis subagent with `\"Synthesize the research findings into a brief\"`. Synthesis replies: `\"No findings were provided.\"`. Why did this happen?",
      "hint": "Subagents start in an isolated room—they cannot read the coordinator's chat log.",
      "options": [
        "Subagents run in isolated context and do NOT inherit the coordinator's conversation history; findings must be passed explicitly in the prompt.",
        "The Findings Synthesis subagent needs `WebSearch` added to its tools so it reads previous agent logs.",
        "Subagent memory automatically syncs only after a 60-second cooldown.",
        "`max_tokens` was too small for the coordinator to share memory."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Subagents have isolated context—explicitly pass prior findings inside the subagent's prompt.",
      "explanation": "Subagents do not share memory or automatically inherit parent message history. The coordinator must inject complete prior outputs (plus metadata) directly into the subagent's invocation prompt.",
      "traps": {
        "1": "Adding search tools violates role isolation and still will not give access to another subagent's findings.",
        "2": "There is no automatic cross-subagent memory sync timer.",
        "3": "Increasing `max_tokens` never shares isolated message histories automatically."
      }
    },
    {
      "id": 19,
      "scenarioId": "S3",
      "domain": 1,
      "task": "1.3",
      "selectCount": 2,
      "question": "You are configuring the Research Coordinator in the Claude Agent SDK with specialized `AgentDefinition` entries for the four subagents. **Select TWO** configuration items required so the coordinator can invoke subagents correctly.",
      "hint": "Think about the exact tool name needed in `allowedTools` and how subagent roles are defined.",
      "options": [
        "Include `\"Task\"` in the coordinator's `allowedTools` list.",
        "Define each subagent's `AgentDefinition` with clear description, focused system prompt, and restricted tool list.",
        "Give every subagent `\"Task\"` and full write access to `.git` by default.",
        "Set `shared_parent_history: true` so subagents inherit all parent tool logs automatically."
      ],
      "correct": [
        0,
        1
      ],
      "memoryTakeaway": "Coordinator needs `\"Task\"` in `allowedTools` + well-scoped `AgentDefinition` configs per subagent.",
      "explanation": "In the Claude Agent SDK, the `Task` tool is the spawning mechanism, so `\"Task\"` must appear in `allowedTools`. Each subagent also needs an `AgentDefinition` defining its specialty description, system prompt, and scoped tools.",
      "traps": {
        "2": "Granting `Task` and unrestricted write access breaks hub-and-spoke control and least privilege.",
        "3": "`shared_parent_history` is not how subagent isolation works; context must be passed explicitly."
      }
    },
    {
      "id": 20,
      "scenarioId": "S3",
      "domain": 1,
      "task": "1.3",
      "selectCount": 1,
      "question": "A research query requires three independent source lookups (patent filings, academic PDFs, and recent news). Currently the coordinator spawns one subagent, waits for the result, then spawns the next in a new turn, tripling latency. How should you parallelize this?",
      "hint": "Claude can emit multiple tool requests inside a single model turn.",
      "options": [
        "Instruct the coordinator to emit all three `Task` tool calls within a **single response turn** so they execute in parallel.",
        "Put all three tasks inside a single `Bash` script using `sleep` delays.",
        "Run three separate coordinator agents sequentially in three API sessions.",
        "Disable `tool_use` and ask Claude to generate parallel guesses in plain text."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Emit multiple `Task` tool calls in one coordinator response to run independent subagents in parallel.",
      "explanation": "When independent sub-tasks have no data dependencies on each other, emitting multiple `Task` tool calls in one assistant turn allows the SDK/orchestrator to run all three subagents concurrently.",
      "traps": {
        "1": "Shell `sleep` loops are brittle and lose structured subagent isolation.",
        "2": "Running sequentially across separate sessions still serializes latency and fragments state.",
        "3": "Plain text guesses are ungrounded hallucinations."
      }
    },
    {
      "id": 21,
      "scenarioId": "S3",
      "domain": 1,
      "task": "1.2",
      "selectCount": 1,
      "question": "The Findings Synthesis subagent submits a draft, and the coordinator notices two unsupported claims and one missing 2026 forecast. What is the best pattern to close these gaps before calling Report Generation?",
      "hint": "Have the coordinator review output and send targeted follow-up questions back to search/analysis.",
      "options": [
        "Run an **iterative refinement loop**: the coordinator spots gaps, re-delegates targeted queries to Search/Analysis, and re-invokes Synthesis until coverage is complete.",
        "Ask Report Generation to fill missing forecast numbers smoothly so the report reads nicely.",
        "Always run the entire 4-agent pipeline twice from scratch even when most of the draft is solid.",
        "Delete any section with missing data without checking if sources exist."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Use iterative coordinator refinement loops: inspect synthesis gaps -> targeted re-search -> re-synthesize.",
      "explanation": "Iterative refinement uses targeted re-delegation only on the specific missing facts, avoiding wasted full re-runs while ensuring the final cited report has no unverified gaps.",
      "traps": {
        "1": "Inventing smooth forecast numbers introduces serious hallucinations into cited reports.",
        "2": "Blindly re-running all agents duplicates already-completed work and wastes tokens.",
        "3": "Silently dropping missing sections hides important gaps from the user."
      }
    },
    {
      "id": 22,
      "scenarioId": "S3",
      "domain": 1,
      "task": "1.4",
      "selectCount": 1,
      "question": "When writing the coordinator prompt that delegates work to Web Search and Document Analysis, should you write a strict step-by-step recipe or clear goals and quality criteria?",
      "hint": "Subagents adapt better to messy web sources when given objectives and standards instead of brittle micro-steps.",
      "options": [
        "Specify clear **research goals and quality criteria** (source authority, date range, citation rules) so subagents adapt when sources vary.",
        "Write a strict 12-step procedural recipe telling subagents exact search keywords and URL counts regardless of results.",
        "Leave the subagent prompt empty so it invents its own goal on every run.",
        "Copy the entire raw user conversation directly with zero goal framing."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Give subagents clear research goals and quality criteria, not rigid step-by-step micro-scripts.",
      "explanation": "Real web and document searches hit paywalls, sparse results, or unexpected terminology. Goal-and-criteria prompts empower specialized subagents to adjust queries dynamically while meeting quality bars.",
      "traps": {
        "1": "Brittle procedural instructions break when a specific query returns zero hits or needs synonym expansion.",
        "2": "Empty prompts leave subagents without quality or scope standards.",
        "3": "Raw chat logs omit structured scope boundaries and evaluation criteria."
      }
    },
    {
      "id": 23,
      "scenarioId": "S3",
      "domain": 2,
      "task": "2.3",
      "selectCount": 1,
      "question": "To simplify configuration, a developer assigns all **18 MCP tools** across the system (search, PDF, SQL, Slack, Jira, formatting, verification) to every subagent. Tool misrouting spikes and the Synthesis agent starts trying to run web searches itself. Why?",
      "hint": "More choices create decision overload for the model.",
      "options": [
        "The API blocks tool calls whenever more than 10 tools are sent in one request.",
        "Giving an agent **18 tools instead of 4–5** increases decision complexity and triggers cross-specialization misuse.",
        "Tool schemas over 10 items automatically disable `stop_reason`.",
        "Adding tools forces Claude into single-turn text mode."
      ],
      "correct": [
        1
      ],
      "memoryTakeaway": "4–5 role-focused tools = sharp accuracy; 18 tools = decision confusion and misuse.",
      "explanation": "Giving an agent too many tools (the 18-tool degradation cliff) inflates prompt noise and causes agents to call tools outside their job (such as Synthesis attempting web searches). Keep each agent focused on 4–5 relevant tools.",
      "traps": {
        "0": "The API supports large tool arrays technically, even though accuracy degrades when one agent holds too many.",
        "2": "`stop_reason` works normally regardless of tool count.",
        "3": "Extra tools increase wrong tool calls rather than disabling tool use."
      }
    },
    {
      "id": 24,
      "scenarioId": "S3",
      "domain": 2,
      "task": "2.3",
      "selectCount": 1,
      "question": "While drafting claims, Findings Synthesis often needs quick checks (dates, numbers, names). Routing every check back through Coordinator -> Web Search -> Synthesis adds 2–3 round trips and **+40% latency**. Evaluation shows **85%** are simple fact checks and **15%** need deeper investigation. What is the optimal fix?",
      "hint": "Apply least privilege for the 85% common case while keeping deep searches routed cleanly.",
      "options": [
        "Give Synthesis a scoped `verify_fact` tool for simple checks, while deep 15% investigations still route through the coordinator to Web Search.",
        "Grant Synthesis access to all web scraping, browser, and search tools directly.",
        "Batch every verification question until the very end of the synthesis pass, then run all checks together.",
        "Have Web Search speculatively cache extra pages around every source before knowing what Synthesis needs."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Give scoped cross-role tools (`verify_fact`) for the 85% simple checks; route deep 15% work via coordinator.",
      "explanation": "Giving Synthesis one narrow `verify_fact` tool eliminates 85% of coordinator round trips while preserving separation of concerns and keeping full web search isolated to the Web Search agent.",
      "traps": {
        "1": "Over-provisioning full search tools violates least privilege and triggers tool bloat.",
        "2": "Delaying fact verification until the end creates blocking dependencies when later reasoning relies on earlier facts.",
        "3": "Speculative caching wastes context tokens guessing unpredictably what claims Synthesis will check."
      }
    },
    {
      "id": 25,
      "scenarioId": "S3",
      "domain": 2,
      "task": "2.1",
      "selectCount": 2,
      "question": "Your Document Analysis subagent has two tools: `analyze_content` and a mega-tool `analyze_document` that simultaneously extracts metrics, summarizes text, and checks claims. Agents constantly call the wrong one or get incomplete outputs. **Select TWO** improvements.",
      "hint": "Clarify confusing names and break giant multi-job tools into focused single-purpose contracts.",
      "options": [
        "Rename overlapping tools clearly (e.g., `analyze_content` -> `extract_web_results`) with distinct descriptions.",
        "Split generic `analyze_document` into narrow tools: `extract_data_points`, `summarize_content`, and `verify_claim_against_source`.",
        "Combine both tools into one `do_everything` tool with 12 optional boolean flags.",
        "Keep the exact names and add `\"please choose carefully\"` to the system prompt."
      ],
      "correct": [
        0,
        1
      ],
      "memoryTakeaway": "Rename overlapping tools clearly and split generic mega-tools into focused single-purpose contracts.",
      "explanation": "Renaming ambiguous tools eliminates overlap between web and document tasks, while splitting a generic multi-purpose tool gives each operation a crisp input/output schema and reliable selection.",
      "traps": {
        "2": "Mega-tools with dozens of optional flags worsen parameter errors and selection ambiguity.",
        "3": "Polite warnings do not solve overlapping names and vague tool boundaries."
      }
    },
    {
      "id": 26,
      "scenarioId": "S3",
      "domain": 2,
      "task": "2.3",
      "selectCount": 1,
      "question": "Document Analysis currently uses a generic `fetch_url` tool, and occasionally tries crawling external news sites instead of analyzing retrieved repository documents. What tool change enforces its proper boundary?",
      "hint": "Swap unconstrained generic tools for validated, purpose-built alternatives.",
      "options": [
        "Replace `fetch_url` with a constrained `load_document` tool that only accepts validated internal/approved document IDs or URLs.",
        "Add a warning inside `CLAUDE.md` telling the agent not to visit external URLs.",
        "Give the agent `Bash` with `curl` so it writes custom filters.",
        "Set `tool_choice: \"none\"` on Document Analysis."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Replace unconstrained tools (`fetch_url`) with constrained domain tools (`load_document`).",
      "explanation": "Replacing generic `fetch_url` with `load_document` validates document identifiers programmatically, locking the Document Analysis subagent to its specialization and eliminating off-scope crawling.",
      "traps": {
        "1": "Prompt or `CLAUDE.md` guidance cannot physically block a URL call when `fetch_url` accepts any domain.",
        "2": "Giving raw `Bash` and `curl` widens the security surface dramatically.",
        "3": "`tool_choice: \"none\"` prevents the agent from calling any tools at all."
      }
    },
    {
      "id": 27,
      "scenarioId": "S3",
      "domain": 2,
      "task": "2.2",
      "selectCount": 1,
      "question": "When the Web Search subagent hits a temporary 503 timeout on one API source, it immediately aborts the whole search task and crashes the coordinator pipeline. What is the proper **error recovery boundary**?",
      "hint": "Handle temporary retries locally inside the subagent; pass unresolvable failures + partial findings up.",
      "options": [
        "Retry transient failures locally inside the subagent first; escalate to the coordinator only if unresolved, including partial results and what was attempted.",
        "Catch the 503 error silently and fabricate placeholder URLs so the coordinator stays happy.",
        "Immediately abort the entire multi-agent workflow on the first transient timeout.",
        "Have Web Search call Report Generation directly to write an error page."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Recover transient errors locally inside subagents; propagate only unresolved errors with partial results.",
      "explanation": "Subagents should handle transient retries locally. If a source remains unreachable, returning partial verified results plus structured details of what failed lets the coordinator reroute or disclose the gap gracefully.",
      "traps": {
        "1": "Fabricating placeholder sources destroys trust and citation accuracy.",
        "2": "Killing the whole research run discards useful work from healthy subagents.",
        "3": "Subagents must never bypass the coordinator to talk to Report Generation."
      }
    },
    {
      "id": 28,
      "scenarioId": "S3",
      "domain": 5,
      "task": "5.1",
      "selectCount": 1,
      "question": "Report Generation receives dozens of research summaries in one large prompt, yet consistently misses key statistics buried in the middle of the context. A teammate suggests simply upgrading to a **larger context window** model. Why will that NOT reliably fix the issue?",
      "hint": "Bigger buckets do not fix where model attention drops inside long text.",
      "options": [
        "The **lost-in-the-middle** effect still weakens attention on middle tokens regardless of total window size; place key facts first/last with explicit section headers.",
        "Claude ignores middle text automatically unless `strict: true` is turned on.",
        "Larger context windows automatically enable lossy compression on numbers.",
        "Report Generation should discard citations so prompts stay tiny."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "A bigger context window does NOT cure lost-in-the-middle—put key findings first with clear section headers.",
      "explanation": "Models pay stronger attention to the beginning and end of large prompts than the middle. Trimming irrelevant noise, placing key takeaways first, and structuring data under crisp section headers solves lost-in-the-middle far better than merely expanding window size.",
      "traps": {
        "1": "`strict: true` governs output tool schema, not input attention.",
        "2": "Context windows do not silently compress numbers unless your app summarizes them.",
        "3": "Dropping citations breaks the core research system requirement."
      }
    },
    {
      "id": 29,
      "scenarioId": "S3",
      "domain": 5,
      "task": "5.6",
      "selectCount": 1,
      "question": "Web Search finds a 2024 analyst PDF stating 18% market share, while a newer 2026 filing states 27%. When passing data to Findings Synthesis and Report Generation, how should you preserve **information provenance**?",
      "hint": "Never average conflicting figures or strip dates and source links.",
      "options": [
        "Keep structured metadata (source URL, document title, page/section, publication date) separated from content so the report cites both figures with their dates.",
        "Tell Synthesis to average 18% and 27% into `22.5%` so there is no contradiction.",
        "Strip URLs and dates before Synthesis to save tokens, keeping only raw numbers.",
        "Always drop the older source silently without noting any conflict."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Separate content from provenance metadata (URL, title, date) and report conflicts transparently.",
      "explanation": "Structured provenance separation preserves attribution all the way to the final cited report. Reporting conflicting figures with exact publication dates explains *why* numbers differ (2024 vs 2026) instead of hiding or blending them.",
      "traps": {
        "1": "Averaging two different years invents a fake statistic not present in any source.",
        "2": "Stripping URLs and dates makes accurate citations impossible.",
        "3": "Hiding conflicting evidence without date context reduces analytical transparency."
      }
    },
    {
      "id": 30,
      "scenarioId": "S3",
      "domain": 5,
      "task": "5.3",
      "selectCount": 1,
      "question": "The Patent Search source stays locked behind an expired token during a run, while Web News and Academic Analysis succeed. How should the coordinator propagate this failure to Report Generation?",
      "hint": "Do not discard healthy work or pretend patent search ran—pass partial coverage and explicit gap context.",
      "options": [
        "Pass the verified News and Academic findings PLUS structured context noting the Patent Search access failure so the report discloses the coverage gap.",
        "Tell Report Generation that Patent Search returned zero patents exist worldwide.",
        "Delete all News and Academic results and return a blank error string to the user.",
        "Wait indefinitely inside an infinite retry loop until an admin updates the token."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Propagate structured gap context + healthy partial findings so outputs disclose access limits honestly.",
      "explanation": "Distinguishing an access gap from empty results allows the system to deliver valuable verified findings from healthy sources while transparently flagging that patent records could not be queried.",
      "traps": {
        "1": "Claiming zero patents exist turns an auth failure into a false factual claim.",
        "2": "Throwing away healthy findings wastes completed work when partial results are still valuable.",
        "3": "Infinite loops hang production pipelines indefinitely."
      }
    },
    {
      "id": 31,
      "scenarioId": "S5",
      "domain": 3,
      "task": "3.1",
      "selectCount": 1,
      "question": "Your tech lead added strict PR formatting and TypeScript conventions to `~/.claude/CLAUDE.md` on her laptop. When a new developer clones the repository and runs Claude Code, Claude ignores all those conventions. Why?",
      "hint": "Compare personal home-directory configuration against files committed to Git.",
      "options": [
        "`~/.claude/CLAUDE.md` is personal user-level configuration; shared team standards must live in project-level `CLAUDE.md` (or `.claude/CLAUDE.md`) committed to Git.",
        "New developers must run `claude --sync-global` after every `git pull`.",
        "Claude Code ignores `CLAUDE.md` files unless `CI=true` is set locally.",
        "TypeScript rules only work when placed inside `package.json`."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "`~/.claude/CLAUDE.md` = personal only; project `CLAUDE.md` / `.claude/CLAUDE.md` = shared via Git.",
      "explanation": "Claude Code has three configuration layers: user (`~/.claude/CLAUDE.md`), project (`CLAUDE.md` or `.claude/CLAUDE.md`), and directory-level. Only project and repo files committed to version control travel to teammates and CI runners.",
      "traps": {
        "1": "`--sync-global` does not exist in Claude Code.",
        "2": "Project `CLAUDE.md` loads automatically in normal interactive and CI sessions.",
        "3": "`package.json` holds Node dependencies and scripts, not Claude Code instructions."
      }
    },
    {
      "id": 32,
      "scenarioId": "S5",
      "domain": 3,
      "task": "3.1",
      "selectCount": 2,
      "question": "Your root `CLAUDE.md` grew to hundreds of lines covering CI scripts, Python billing standards, React UI rules, and legacy docs, wasting context tokens on every task. **Select TWO** recommended Claude Code ways to modularize these instructions.",
      "hint": "Break large instruction files into focused topic files and selective package references.",
      "options": [
        "Split universal topics into focused files inside `.claude/rules/` (such as `testing.md` and `deployment.md`).",
        "Use `@import` syntax inside package-level `CLAUDE.md` files to pull in only relevant standards for that package.",
        "Compress all instructions into base64 strings inside `.env`.",
        "Move all standards into `~/.claude/commands/` on each developer's desktop."
      ],
      "correct": [
        0,
        1
      ],
      "memoryTakeaway": "Modularize monolithic `CLAUDE.md` with `.claude/rules/*.md` and `@import`; verify loaded files via `/memory`.",
      "explanation": "Breaking a giant `CLAUDE.md` into `.claude/rules/` topic files and using `@import` per package keeps context crisp and maintainable, and developers can verify what loaded anytime using `/memory`.",
      "traps": {
        "2": "Base64 strings in `.env` are unreadable environment variables, not Claude instructions.",
        "3": "User-level `~/.claude/commands/` is neither shared in Git nor automatically loaded as standing project context."
      }
    },
    {
      "id": 33,
      "scenarioId": "S5",
      "domain": 3,
      "task": "3.3",
      "selectCount": 1,
      "question": "You want Claude Code to enforce strict API response naming rules **only** when editing files under `src/api/`, and test mocking rules **only** for `**/*.test.tsx` files scattered across 20 folders. Where should these rules live?",
      "hint": "Use path-scoped glob patterns instead of putting rules in root `CLAUDE.md` or copying files into 20 directories.",
      "options": [
        "In root `CLAUDE.md` with prose saying `\"Please ignore these unless editing src/api or tests\"`.",
        "In `.claude/rules/` markdown files using YAML frontmatter `paths:` glob patterns (e.g., `paths: [\"src/api/**/*\"]` and `[\"**/*.test.tsx\"]`).",
        "Copy a separate `CLAUDE.md` manually into all 20 subdirectories.",
        "Inside a personal slash command developers remember to run before saving files."
      ],
      "correct": [
        1
      ],
      "memoryTakeaway": "Use `.claude/rules/` with YAML `paths:` globs for file-type or folder-specific rules across the repo.",
      "explanation": "Path-scoped `.claude/rules/*.md` files with YAML frontmatter `paths` fields load only when Claude edits matching files. This avoids context pollution and handles files scattered across many folders cleanly.",
      "traps": {
        "0": "Root `CLAUDE.md` loads unconditionally on every turn, wasting tokens and relying on Claude to ignore irrelevant sections.",
        "2": "Duplicating `CLAUDE.md` in 20 test folders creates maintenance drift whenever one rule changes.",
        "3": "Manual slash commands are easy to forget and do not run automatically in CI."
      }
    },
    {
      "id": 34,
      "scenarioId": "S5",
      "domain": 3,
      "task": "3.2",
      "selectCount": 1,
      "question": "Your team wants a shared `/pr-check` custom slash command that runs your pre-CI verification checklist for every developer who clones the repo. Where do you save `pr-check.md`?",
      "hint": "Project commands checked into Git live inside `.claude/` at the repository level.",
      "options": [
        "In `.claude/commands/` inside the project repository.",
        "In `~/.claude/commands/` in each developer's home directory.",
        "Directly inside the root `CLAUDE.md` file.",
        "In `/etc/claude/slash_commands/`."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Shared team slash commands = `.claude/commands/` in repo; personal commands = `~/.claude/commands/`.",
      "explanation": "Custom slash commands placed in `.claude/commands/` are tracked in Git and available immediately to every teammate who pulls the repository.",
      "traps": {
        "1": "`~/.claude/commands/` is user-scoped and stays strictly on one machine.",
        "2": "`CLAUDE.md` defines always-loaded project context, not custom slash command endpoints.",
        "3": "`/etc/claude/slash_commands/` is not a valid Claude Code command directory."
      }
    },
    {
      "id": 35,
      "scenarioId": "S5",
      "domain": 3,
      "task": "3.2",
      "selectCount": 1,
      "question": "You create a repo skill `.claude/skills/dep-audit/SKILL.md` that scans hundreds of dependencies and prints verbose logs. You do NOT want those long scan logs polluting your active coding session, and the skill must never edit source files. Which `SKILL.md` frontmatter settings fit best?",
      "hint": "Isolate noisy skills in their own sub-agent context and lock down tool access.",
      "options": [
        "Set `context: fork` and restrict `allowed-tools` to read-only operations (plus `argument-hint` if parameters are needed).",
        "Put the skill instructions inside root `CLAUDE.md` so they run on every prompt.",
        "Set `mode: silent` and `read_only: true` in `package.json`.",
        "Use `/compact` manually after every time you read a dependency file."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Skills use `SKILL.md` frontmatter: `context: fork` isolates noisy work, `allowed-tools` blocks unsafe edits.",
      "explanation": "`context: fork` runs the skill inside an isolated subagent context so verbose output never clutters the main session, while `allowed-tools` restricts the skill from calling `Edit`, `Write`, or destructive tools.",
      "traps": {
        "1": "`CLAUDE.md` is for always-loaded universal standards, not on-demand noisy task workflows.",
        "2": "`package.json` does not configure Claude Code skill isolation or tool permissions.",
        "3": "Manual `/compact` summarizes your main chat history reactively instead of isolating skill output."
      }
    },
    {
      "id": 36,
      "scenarioId": "S5",
      "domain": 3,
      "task": "3.2",
      "selectCount": 1,
      "question": "One senior engineer loves the team's shared `.claude/skills/security-scan/SKILL.md`, but wants a personal tweaked version that outputs Jira-formatted tickets without changing the shared skill for teammates. What should she do?",
      "hint": "Personal skills live in home directory under a distinct name.",
      "options": [
        "Create a differently named personal skill in `~/.claude/skills/` (for example `my-jira-scan/SKILL.md`).",
        "Edit `.claude/skills/security-scan/SKILL.md` and run `git update-index --assume-unchanged`.",
        "Overwrite the team's `CLAUDE.md` with her personal Jira format.",
        "Ask CI/CD to strip Jira text out of her commits automatically."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Keep personal skill tweaks in `~/.claude/skills/` with a distinct name so teammates stay unaffected.",
      "explanation": "Placing personal skills in `~/.claude/skills/` with a separate name lets an engineer customize workflows freely without polluting Git or breaking shared team conventions.",
      "traps": {
        "1": "Editing tracked repo files risks accidental merges and creates divergence from team tools.",
        "2": "Putting personal formatting inside shared `CLAUDE.md` forces it on the entire team.",
        "3": "Modifying commits in CI adds brittle pipeline hacks to work around a simple local preference."
      }
    },
    {
      "id": 37,
      "scenarioId": "S5",
      "domain": 3,
      "task": "3.4",
      "selectCount": 1,
      "question": "Before rolling out automated CI checks on a repository, your team assigns Claude Code to restructure a tightly coupled authentication monolith into separate service modules across dozens of files with multiple possible dependency boundaries. Should you start in **Plan Mode** or **Direct Execution**?",
      "hint": "Big multi-file architecture changes with trade-offs need planning before writing code.",
      "options": [
        "Start in **Plan Mode** to explore dependencies, evaluate service boundaries, and approve an architecture plan before editing files.",
        "Use **Direct Execution** immediately so Claude edits dozens of files on the first turn without pausing.",
        "Run `claude -p \"split monolith\"` inside GitHub Actions without reviewing any changes.",
        "Disable `Read` and `Grep` so Claude writes the microservices from memory."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Plan Mode = large multi-file architecture & trade-offs; Direct Execution = small, clear, localized edits.",
      "explanation": "Plan Mode is built for complex, multi-file tasks involving architectural choices and unknown dependencies. Once the plan is agreed, Claude executes cleanly—whereas small single-file bug fixes fit Direct Execution.",
      "traps": {
        "1": "Jumping straight into editing dozens of files often leads to broken imports and half-finished refactors.",
        "2": "Unreviewed automated CI runs on a sweeping architectural rewrite invite major regressions.",
        "3": "Disabling code exploration tools forces blind guessing."
      }
    },
    {
      "id": 38,
      "scenarioId": "S5",
      "domain": 3,
      "task": "3.6",
      "selectCount": 1,
      "question": "Your CI pipeline script runs `claude \"Analyze this pull request for security issues\"`, and every job hangs indefinitely because logs show Claude Code waiting for interactive terminal input. What is the correct approach for an automated pipeline?",
      "hint": "Remember the documented flag that prints output to stdout and exits immediately.",
      "options": [
        "Add the `-p` (or `--print`) flag so Claude processes the prompt, prints output to stdout, and exits cleanly.",
        "Set the `CLAUDE_HEADLESS=true` environment variable.",
        "Pass the `--batch` flag to disable terminal input.",
        "Pipe `yes | claude ...` to click past all prompts blindly."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "`-p` (`--print`) = Print & Exit for CI/CD (`CLAUDE_HEADLESS` and `--batch` do NOT exist).",
      "explanation": "The `-p` / `--print` flag is the documented non-interactive mode for scripts and CI/CD pipelines (and `--bare` can further streamline scripted calls that do not need hooks). `CLAUDE_HEADLESS` and `--batch` do not exist.",
      "traps": {
        "1": "`CLAUDE_HEADLESS` does not exist in Claude Code.",
        "2": "`--batch` is not a valid Claude Code CLI flag.",
        "3": "Piping `yes` blindly approves potentially unsafe commands and still fails interactive UI prompts."
      }
    },
    {
      "id": 39,
      "scenarioId": "S5",
      "domain": 3,
      "task": "3.1",
      "selectCount": 1,
      "question": "Every developer and CI job needs the GitHub and internal-metrics MCP servers configured cleanly without committing secret API tokens into Git. Where should the MCP server config go?",
      "hint": "Use the repo-level MCP config file with environment variable placeholders.",
      "options": [
        "In project-level `.mcp.json` committed to Git, referencing tokens via environment variable expansion (e.g., `${GITHUB_TOKEN}`).",
        "Hardcoded with plaintext API keys inside root `CLAUDE.md`.",
        "Inside each engineer's personal `~/.claude/settings.local.json` only.",
        "Inside `.claude/commands/mcp.md`."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Share MCP servers across team & CI via `.mcp.json` using `${ENV_VAR}` expansion—never commit secrets.",
      "explanation": "Project-scoped `.mcp.json` shares standardized MCP server definitions across teammates and CI runners while environment variable expansion keeps credentials securely in secrets managers rather than Git.",
      "traps": {
        "1": "Hardcoding plaintext tokens in `CLAUDE.md` leaks secrets into version control.",
        "2": "Local user settings are not shared with teammates or CI pipelines.",
        "3": "`.claude/commands/` defines slash commands, not MCP server transports."
      }
    },
    {
      "id": 40,
      "scenarioId": "S5",
      "domain": 3,
      "task": "3.6",
      "selectCount": 2,
      "question": "In your automated PR workflow, Claude Code must NEVER edit `.github/workflows/` or run `curl` to arbitrary external servers. **Select TWO** runtime controls that actually enforce this security boundary.",
      "hint": "`CLAUDE.md` only guides behavior; real enforcement comes from Claude Code permissions and hooks.",
      "options": [
        "Configure `PreToolUse` hooks (for `Edit|Write` and `Bash`) to inspect target paths/URLs and block disallowed calls before execution.",
        "Configure runtime `permissions.deny` rules (stopping `curl`/`wget` and protected paths) paired with `WebFetch(domain:...)` if specific domains are allowed.",
        "Write `\"Do NOT touch .github/workflows or use curl\"` inside `CLAUDE.md` alone.",
        "Create a `Bash(curl https://approved.example.com/*)` allow rule without a hook or deny rule, assuming it blocks `-L` redirects or `$URL` variables."
      ],
      "correct": [
        0,
        1
      ],
      "memoryTakeaway": "Permissions and `PreToolUse` hooks enforce hard security rules (`CLAUDE.md` only guides).",
      "explanation": "Claude Code runtime permission rules and `PreToolUse` hooks enforce boundaries outside the model's control. Pairing `Bash` deny rules (`curl`/`wget`) with `WebFetch(domain:...)` or a `PreToolUse` URL validator avoids fragile argument-matching gaps.",
      "traps": {
        "2": "`CLAUDE.md` instructions guide what Claude tries, not what the runtime permits.",
        "3": "Prefix patterns on `curl` URLs are fragile and miss flags before the URL (`curl -L`), redirects, or shell variables (`$URL`)."
      }
    },
    {
      "id": 41,
      "scenarioId": "S5",
      "domain": 3,
      "task": "3.5",
      "selectCount": 1,
      "question": "Yesterday you spent 20 turns naming a session `auth-refactor` to analyze the codebase. Today you edited 3 files (`auth.ts`, `jwt.ts`, `routes.ts`) manually and want Claude to continue cleanly without relying on outdated file reads. What should you do?",
      "hint": "Resume your named session and point Claude specifically to the changed files—or fork when exploring alternatives.",
      "options": [
        "Run `claude --resume auth-refactor` and explicitly tell Claude which 3 files changed so it re-reads them (or start fresh with a summary if most context is stale).",
        "Resume the session silently without mentioning edits so Claude saves time by using yesterday's cached file reads.",
        "Run `fork_session` ten times until the file edits merge automatically.",
        "Never resume sessions—always re-explore the entire repository from scratch even if 1 file changed."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Use `--resume` + tell Claude which files changed (use `fork_session` to test competing approaches).",
      "explanation": "Resuming a named session preserves valid architectural context, while explicitly listing the 3 modified files triggers targeted re-reads instead of stale assumptions. When testing two competing strategies from one baseline, use `fork_session`.",
      "traps": {
        "1": "Silent resumption causes Claude to write contradictory patches based on stale yesterday tool results.",
        "2": "`fork_session` branches parallel explorations; it does not magically sync unannounced disk changes.",
        "3": "Throwing away valid analysis over 3 minor file edits wastes time and tokens."
      }
    },
    {
      "id": 42,
      "scenarioId": "S5",
      "domain": 3,
      "task": "3.5",
      "selectCount": 1,
      "question": "When using Claude Code to auto-generate missing unit tests in a long dev loop, tests start failing after context compaction because Claude forgets the project uses `bun test` instead of `npm test`. How can you preserve that critical reminder automatically after compaction?",
      "hint": "Look at Claude Code lifecycle hooks that fire right after context compaction.",
      "options": [
        "Configure a `SessionStart` hook with `matcher: \"compact\"` in `.claude/settings.json` to echo `\"Use bun test, not npm\"` back into context.",
        "Put `npm` on a global OS firewall blocklist.",
        "Ask developers to watch CI logs live and type the reminder manually.",
        "Disable all tests whenever `/compact` runs."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Use a `SessionStart` (`matcher: \"compact\"`) hook to re-inject vital test/build reminders after compaction.",
      "explanation": "A `SessionStart` hook matching `compact` fires immediately when context compacts, re-injecting essential repo rules (like `bun test`) deterministically so iterative test-fix loops stay accurate.",
      "traps": {
        "1": "Blocking `npm` without telling Claude to use `bun` just causes recurring command errors.",
        "2": "Manual babysitting defeats automated CI/dev workflows.",
        "3": "Skipping tests degrades code quality."
      }
    },
    {
      "id": 43,
      "scenarioId": "S5",
      "domain": 4,
      "task": "4.1",
      "selectCount": 1,
      "question": "Your automated CI PR reviewer floods developers with trivial formatting nitpicks alongside real SQL injection bugs, so devs start ignoring every PR comment. How should you rewrite the review prompt to calibrate severity and cut false positives?",
      "hint": "Replace vague severity labels with explicit categorical rules and concrete code samples.",
      "options": [
        "Define explicit severity categories with **concrete code examples** showing what counts as `Critical` (report) vs `Minor/Style` (ignore).",
        "Add `\"Only report issues if your confidence is 9/10 or higher\"` to the prompt.",
        "Switch to sentiment analysis to check how annoyed the PR author looks.",
        "Limit comments to exactly 1 bug per pull request regardless of code quality."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Explicit categorical criteria + concrete CODE examples crush vague confidence thresholds for precision.",
      "explanation": "Models calibrate dramatically better from concrete code examples of true positives vs ignored nitpicks than from abstract adjectives (`\"only major bugs\"`) or self-reported 1–10 confidence scores.",
      "traps": {
        "1": "LLM self-reported confidence scores are poorly calibrated and do not distinguish style nitpicks from real bugs.",
        "2": "Sentiment analysis does not measure code defect severity.",
        "3": "A hard 1-comment cap hides multiple real security bugs in one PR."
      }
    },
    {
      "id": 44,
      "scenarioId": "S5",
      "domain": 4,
      "task": "4.6",
      "selectCount": 1,
      "question": "When a pull request touches **14 files**, your single-pass CI review gives deep feedback on the first few files and skips obvious bugs in the remaining files. What is the **best architectural fix**?",
      "hint": "Break large PR attention across focused single-file passes plus a cross-file integration pass.",
      "options": [
        "Split the review into focused passes: review **each file individually** for local issues, then run a **cross-file integration pass** for cross-module data flow.",
        "Require developers to split every PR into smaller submissions of 3–4 files before CI runs.",
        "Switch to a higher-tier model with a larger context window to give all 14 files adequate attention in one pass.",
        "Run three independent review passes on the full PR and only flag issues appearing in at least two of the three runs."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Beat multi-file attention dilution with per-file passes + a cross-file integration pass.",
      "explanation": "Attention dilutes across 14 files in a single pass. Reviewing each file individually ensures consistent depth per file, while a dedicated integration pass examines cross-file data flow cleanly.",
      "traps": {
        "1": "Forcing developers to split unified features into 3–4 file PRs slows velocity and fragments logical reviews.",
        "2": "Switching to a larger context window does not solve attention quality issues across many files in one pass.",
        "3": "Consensus across 3 diluted passes suppresses real bugs that are caught intermittently in single runs."
      }
    },
    {
      "id": 45,
      "scenarioId": "S5",
      "domain": 4,
      "task": "4.6",
      "selectCount": 1,
      "question": "In your CI pipeline, Claude generates a patch in Session A and you then ask Session A: `\"Check your own code for edge-case bugs\"`. It routinely approves its own patch even when subtle edge-case bugs remain. How do you fix this **self-review blind spot**?",
      "hint": "A fresh instance without the author's reasoning history spots defects far better.",
      "options": [
        "Run a **separate, fresh Claude review instance** (seeing only the diff and criteria, without Session A's generation reasoning).",
        "Ask Session A the same question twice using bolder exclamation marks.",
        "Raise temperature to `1.0` inside Session A so it argues with itself.",
        "Delete all unit tests and rely purely on Session A's confirmation."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Use an independent fresh Claude instance to review generated code—avoid same-session self-review bias.",
      "explanation": "An instance that just reasoned its way into writing a patch anchors on its own assumptions and misses flaws. A separate clean instance evaluates the resulting diff objectively against explicit review criteria.",
      "traps": {
        "1": "Repeating prompts inside the anchored context fails to break self-confirmation bias.",
        "2": "Higher temperature adds random noise rather than clean adversarial evaluation.",
        "3": "Skipping deterministic tests weakens CI verification."
      }
    },
    {
      "id": 46,
      "scenarioId": "S6",
      "domain": 1,
      "task": "1.6",
      "selectCount": 1,
      "question": "Your invoice pipeline handles scanned OCR PDFs that often contain misaligned tax tables and footnotes. Trying to parse raw PDF text, map fields, and reconcile totals in one giant single-turn prompt causes silent math errors. How should you structure the workflow?",
      "hint": "Chain distinct, verifiable steps rather than cramming extraction and math verification into one leap.",
      "options": [
        "Use **prompt chaining**: extract raw fields cleanly first, validate arithmetic/schema programmatically, then run a targeted correction pass only on mismatches.",
        "Stuff 10 unrelated tax textbooks into the system prompt and keep a single pass.",
        "Replace JSON output with unstructured prose so Claude reasons more freely.",
        "Turn off validation checks so every single invoice passes smoothly."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Chain extraction -> deterministic validation -> targeted repair instead of one overloaded prompt.",
      "explanation": "Prompt chaining separates messy text extraction from deterministic validation and focused reconciliation, catching mismatches reliably instead of hiding arithmetic errors inside a single unverified response.",
      "traps": {
        "1": "Adding irrelevant textbook material dilutes attention and wastes input tokens.",
        "2": "Unstructured text breaks downstream ERP JSON ingestion.",
        "3": "Disabling validation pushes bad financial numbers straight into production."
      }
    },
    {
      "id": 47,
      "scenarioId": "S6",
      "domain": 2,
      "task": "2.3",
      "selectCount": 1,
      "question": "An extraction agent has `extract_metadata`, `lookup_vendor_id`, and `save_record`. Sometimes it jumps straight to `lookup_vendor_id` with guessed vendor names before reading document headers, or replies in chat prose instead of calling any tool. How do you enforce calling `extract_metadata` first?",
      "hint": "Control `tool_choice` explicitly on turn 1, then switch back for turn 2.",
      "options": [
        "Set `tool_choice: {\"type\": \"tool\", \"name\": \"extract_metadata\"}` on turn 1 (and `\"auto\"` or `\"any\"` on subsequent turns).",
        "Write `\"Please run extract_metadata first\"` inside a comment in `CLAUDE.md`.",
        "Set `tool_choice: \"none\"` on turn 1.",
        "Delete `lookup_vendor_id` completely."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Use forced `tool_choice: {type: \"tool\", name: \"...\"}` to guarantee a first step; `\"any\"` guarantees a tool call.",
      "explanation": "Forced tool selection guarantees Claude calls `extract_metadata` on turn 1 before moving to `auto` on follow-up turns (`\"any\"` guarantees *some* tool is called rather than plain prose).",
      "traps": {
        "1": "Prompt suggestions alone cannot guarantee tool ordering 100% of the time.",
        "2": "`tool_choice: \"none\"` blocks all tool calling.",
        "3": "Deleting `lookup_vendor_id` breaks vendor ID matching needed later in the workflow."
      }
    },
    {
      "id": 48,
      "scenarioId": "S6",
      "domain": 2,
      "task": "2.1",
      "selectCount": 1,
      "question": "Your extraction tool expects a nested array of `line_items` (each containing SKU, tax rate, and currency sub-objects). Claude occasionally formats discounts negatively or puts percentages as `\"15%\"` instead of `0.15`. What tool definition field helps teach exact nested formatting?",
      "hint": "Show concrete valid input JSON samples right inside the tool definition.",
      "options": [
        "Add an `input_examples` array on the tool definition showing valid nested `line_items` objects (matching `input_schema`).",
        "Rename the tool from `save_invoice` to `save_invoice_v2_final`.",
        "Set `temperature: 1.0` so Claude tries varied number formats.",
        "Remove all nested objects and ask Claude to comma-join everything into one string."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Use `input_examples` in tool definitions (validated against `input_schema`) to nail tricky nested formats.",
      "explanation": "Optional `input_examples` inside the tool definition demonstrate exact schema-valid nested values (like `0.15` instead of `\"15%\"`), cutting ambiguity on complex payloads.",
      "traps": {
        "1": "Changing the tool name alone teaches nothing about internal field formatting.",
        "2": "High temperature increases formatting inconsistency.",
        "3": "Flattening structured nested objects into one string breaks downstream typed validation."
      }
    },
    {
      "id": 49,
      "scenarioId": "S6",
      "domain": 4,
      "task": "4.3",
      "selectCount": 1,
      "question": "Your finance pipeline extracts `supplier_name`, `invoice_total`, and `ABN` from PDF invoices into JSON. About **one in ten** invoices has no ABN printed, and on those invoices Claude returns a plausible made-up ABN. What is the **best first change**?",
      "hint": "If the schema forces a non-empty string, Claude guesses to satisfy the schema.",
      "options": [
        "Make `ABN` **nullable** (`[\"string\", \"null\"]`) in the JSON schema and instruct Claude to return `null` when missing.",
        "Add `\"NEVER lie\"` in bold at the end of the system prompt while keeping `ABN` strictly a required string.",
        "Fine-tune a custom model on 10,000 synthetic invoices.",
        "Drop `ABN` from the schema for all 100% of invoices."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Make missing-prone fields **nullable** in JSON Schema so Claude returns `null` instead of fabricating values.",
      "explanation": "When a schema requires a non-null string, the model tries to comply even when the document lacks the field—producing plausible hallucinations. Allowing `null` removes that forced pressure immediately.",
      "traps": {
        "1": "Prompt warnings cannot override a rigid non-nullable JSON schema constraint.",
        "2": "Fine-tuning is out of scope and unnecessary for a simple schema fix.",
        "3": "Removing `ABN` everywhere loses vital data on the invoices that actually print it."
      }
    },
    {
      "id": 50,
      "scenarioId": "S6",
      "domain": 4,
      "task": "4.3",
      "selectCount": 2,
      "question": "Downstream database writes crash whenever Claude outputs markdown code-block fences, wrong value types, or missing required keys. **Select TWO** Anthropic API mechanisms that **guarantee** exact JSON schema conformance.",
      "hint": "Pick deterministic schema enforcement on either tool inputs or structured message outputs.",
      "options": [
        "Enable `strict: true` on custom tool definitions so tool inputs always match `input_schema`.",
        "Use Structured Outputs (`type: \"json_schema\"` output format) to enforce a fixed JSON schema on the response.",
        "Write `\"Output ONLY raw JSON without markdown backticks, I beg you\"` in the user message.",
        "Parse any broken text with `eval()` in JavaScript."
      ],
      "correct": [
        0,
        1
      ],
      "memoryTakeaway": "Guarantee valid schemas deterministically with `strict: true` (tools) or `type: \"json_schema\"` (Structured Outputs).",
      "explanation": "Both `strict: true` on tool definitions and `json_schema` Structured Outputs constrain decoding so outputs never violate types, missing required keys, or schema structure.",
      "traps": {
        "2": "Polite prompt instructions still have a small non-zero formatting failure rate at scale.",
        "3": "`eval()` on untrusted LLM text is a dangerous security vulnerability and fails on invalid syntax."
      }
    },
    {
      "id": 51,
      "scenarioId": "S6",
      "domain": 4,
      "task": "4.2",
      "selectCount": 1,
      "question": "Suppliers format invoice dates inconsistently (`04/03/2026` meaning April 3 for US vendors vs March 4 for UK vendors, plus handwritten credit-note adjustments). Even with clear prose instructions, results stay inconsistent on edge cases. What prompt technique fixes these ambiguous edge cases best?",
      "hint": "Show Claude concrete input-to-output examples covering the exact tricky variants.",
      "options": [
        "Add **few-shot examples** (concrete input/output pairs demonstrating US vs UK date cues and credit-note handling).",
        "Ask Claude to write a 1–10 confidence score next to each date.",
        "Remove all instructions and rely strictly on zero-shot guessing.",
        "Increase `max_tokens` to 16,000."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Few-shot examples are the single strongest prompt technique for ambiguous formatting edge cases.",
      "explanation": "Few-shot examples show exact transformation behavior on tricky edge cases (like regional date cues and credit notes), driving consistency far higher than adding more abstract prose rules.",
      "traps": {
        "1": "Self-reported confidence scores do not teach regional date parsing rules.",
        "2": "Zero-shot prompting worsens ambiguity on mixed international formats.",
        "3": "`max_tokens` only lifts length limits; it does not improve date interpretation."
      }
    },
    {
      "id": 52,
      "scenarioId": "S6",
      "domain": 4,
      "task": "4.4",
      "selectCount": 1,
      "question": "A structured invoice passes JSON syntax (`strict: true`), yet **Pydantic semantic validation** catches that `subtotal ($100) + tax ($10) != invoice_total ($125)` because a `$15` shipping line was skipped. What should the validation loop do?",
      "hint": "Send the exact mismatch details back to Claude so it repairs the specific field.",
      "options": [
        "Feed the exact Pydantic validation error and mismatched math details back into Claude for a targeted retry pass.",
        "Re-run the exact same original prompt 3 times hoping randomness fixes it.",
        "Silently overwrite `invoice_total` to `$110` without reading the PDF again.",
        "Drop the invoice from the database with no log or alert."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Pass specific semantic validation errors (Pydantic mismatch details) back to Claude for targeted retries.",
      "explanation": "Syntax-valid JSON can still violate semantic business math. Returning the specific validation message (`subtotal + tax = 110 != total 125; check missed fees`) enables Claude to inspect the source text and extract the missing `$15` shipping line.",
      "traps": {
        "1": "Blind retries with zero error feedback repeat the same oversight.",
        "2": "Altering financial totals without checking the document corrupts accounting records.",
        "3": "Silently dropping real vendor invoices causes missed payments and audit failures."
      }
    },
    {
      "id": 53,
      "scenarioId": "S6",
      "domain": 4,
      "task": "4.5",
      "selectCount": 1,
      "question": "Every night at 1:00 AM, your company needs to extract structured fields from **40,000 archived insurance claims** for reporting by 7:00 AM. Real-time latency is NOT needed, and reducing API cost is a top priority. Which API surface fits best?",
      "hint": "Pick the asynchronous bulk processing API that also supports Structured Outputs and caching.",
      "options": [
        "The **Message Batches API**, combining asynchronous batch runs with `json_schema` structured outputs.",
        "40,000 synchronous streaming requests running one-by-one inside a browser tab.",
        "Interactive `claude` terminal sessions launched manually by an analyst.",
        "Running Claude Code in Plan Mode on each PDF."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Non-urgent large bulk jobs (overnight extraction) -> **Message Batches API** for scale and savings.",
      "explanation": "The Message Batches API is built for high-volume, asynchronous workloads without real-time latency requirements, while supporting Structured Outputs (`json_schema`) and prompt caching.",
      "traps": {
        "1": "Sequential real-time streaming runs synchronously and risks browser timeouts.",
        "2": "Manual CLI execution cannot scale to 40,000 nightly files.",
        "3": "Plan Mode is an interactive coding workflow, not a bulk document ETL pipeline."
      }
    },
    {
      "id": 54,
      "scenarioId": "S6",
      "domain": 4,
      "task": "4.3",
      "selectCount": 1,
      "question": "An engineer migrating an older extraction script gets an API error when sending a partial assistant message (`'{\"name\": \"'`) to force JSON formatting on newer models (Claude 4.6+ / Claude Mythos Preview). Why does this fail, and what replaces it?",
      "hint": "Assistant response prefilling is unsupported on newer models in favor of native structured controls.",
      "options": [
        "Assistant prefilling is not supported on Claude 4.6+ and Mythos Preview models; replace it with **Structured Outputs** (`json_schema`) or system prompt instructions.",
        "Change the role from `assistant` to `developer` and keep the opening JSON prefill.",
        "Prefix every user prompt with 10 curly braces.",
        "Only `Bash` tools support JSON output on newer models."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Do NOT rely on assistant prefilling on Claude 4.6+ models—use Structured Outputs (`json_schema`).",
      "explanation": "Assistant message prefilling is unsupported on Claude 4.6 and later models (as well as Claude Mythos Preview). Native Structured Outputs (`json_schema`) and strict tool use replace the old prefill pattern cleanly.",
      "traps": {
        "1": "There is no `developer` role workaround to re-enable unsupported prefilling.",
        "2": "Extra braces corrupt user instructions without enforcing valid JSON.",
        "3": "JSON structured outputs work directly on standard Messages API responses."
      }
    },
    {
      "id": 55,
      "scenarioId": "S6",
      "domain": 4,
      "task": "4.3",
      "selectCount": 1,
      "question": "Your extraction schema defines `payment_terms` as an open `\"type\": \"string\"`. Claude outputs `\"Net 30\"`, `\"30 days\"`, `\"N30\"`, and `\"Due in 1 month\"`, breaking downstream ERP grouping. What schema change fixes this cleanly?",
      "hint": "Restrict allowed categorical values directly inside the JSON Schema.",
      "options": [
        "Constrain `payment_terms` using a JSON Schema `enum` (e.g., `[\"NET_15\", \"NET_30\", \"NET_60\", \"DUE_ON_RECEIPT\", \"OTHER\"]`) with `strict: true` / Structured Outputs.",
        "Convert `payment_terms` into a 5-element integer array.",
        "Tell downstream SQL databases to run fuzzy AI spelling matching on every row.",
        "Remove `payment_terms` completely from extraction."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Use JSON Schema `enum` values with strict/structured output so category strings stay 100% standardized.",
      "explanation": "Adding an `enum` inside JSON Schema forces Claude to map varied wording (`\"30 days\"`, `\"N30\"`) onto one canonical value (`\"NET_30\"`), protecting downstream systems from synonym drift.",
      "traps": {
        "1": "Integer arrays do not represent standardized payment term categories clearly.",
        "2": "Adding fuzzy SQL patches pushes upstream schema ambiguity into database complexity.",
        "3": "Deleting the field loses required billing metadata."
      }
    },
    {
      "id": 56,
      "scenarioId": "S6",
      "domain": 4,
      "task": "4.1",
      "selectCount": 1,
      "question": "Some complex foreign-language customs forms fail extraction even after retries. Your manager asks whether to (A) have Claude output a **1–10 confidence score** to route hard forms, (B) train a separate **ML classifier**, (C) run **sentiment analysis**, or (D) add **explicit criteria + few-shot examples** for when to flag/escalate. Which choice is best?",
      "hint": "Start with prompt optimization via explicit rules and examples before building separate ML models or trusting 1–10 confidence.",
      "options": [
        "Option A: Self-reported 1–10 confidence scores automatically flag hard cases accurately.",
        "Option B: Train and host a separate supervised ML classifier before trying prompt improvements.",
        "Option C: Run customer sentiment analysis to detect complex customs forms.",
        "Option D: Add **explicit flagging criteria with few-shot examples** showing when to extract vs escalate."
      ],
      "correct": [
        3
      ],
      "memoryTakeaway": "Explicit prompt criteria + few-shot examples beat self-reported confidence, sentiment checks, or premature ML classifiers.",
      "explanation": "LLM self-reported confidence is poorly calibrated on hard cases, sentiment does not correlate with complexity, and a separate ML classifier is over-engineered before trying explicit prompt rules with few-shot examples.",
      "traps": {
        "0": "LLMs tend to be overconfident on the very edge cases they misread, making 1–10 scores unreliable.",
        "1": "Building labeled datasets and ML classifier infrastructure is wasteful before trying prompt optimization.",
        "2": "Document sentiment has nothing to do with extraction difficulty."
      }
    },
    {
      "id": 57,
      "scenarioId": "S6",
      "domain": 4,
      "task": "4.3",
      "selectCount": 1,
      "question": "Every document extraction call reuses the same tax policy manual, tool schemas, and few-shot examples, followed by a changing 2-page PDF. Yet your **prompt caching** hit rate is zero because the developer inserted the changing PDF text **at the start of `system`** before the static manual. Why did caching miss?",
      "hint": "Prompt caching hashes the cumulative prefix in strict order: `tools` -> `system` -> `messages`.",
      "options": [
        "Cache hashes depend on an identical prefix ending at the `cache_control` breakpoint (`tools`, `system`, then `messages`); changing early text invalidates the entire hash.",
        "Prompt caching only works when `ttl` is set to `\"24h\"`.",
        "Cache read tokens cost `1.25x` more than uncached tokens, so the API skips them.",
        "Prompt caching ignores `tools` and `system` blocks completely."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Prompt cache prefix order is `tools -> system -> messages`; keep static content FIRST and changing text LAST.",
      "explanation": "Because prompt caching computes a cumulative prefix hash up to each `cache_control: {\"type\": \"ephemeral\"}` breakpoint (default `5m` TTL, optional `1h`), putting variable PDF text first breaks every hash. Keeping static `tools` and `system` instructions first earns `0.1x` cache-read pricing.",
      "traps": {
        "1": "Supported `ephemeral` TTL values are `\"5m\"` (default, `1.25x` write) and `\"1h\"` (`2x` write)—there is no `\"24h\"` TTL.",
        "2": "Cache *reads* cost `0.1x` base input price (a 90% discount); `1.25x` is the 5-minute write rate.",
        "3": "Tools and system blocks are the primary cached prefix layers before `messages`."
      }
    },
    {
      "id": 58,
      "scenarioId": "S6",
      "domain": 5,
      "task": "5.6",
      "selectCount": 1,
      "question": "Your legal extraction system passes multiple `search_result` blocks in a `user` message and enables `citations: {\"enabled\": true}` on the first block to verify where each clause came from—leaving `citations` omitted on the second `search_result` block. The API returns an error. Why?",
      "hint": "Check the citation setting rule across multiple `search_result` blocks in the same request.",
      "options": [
        "Citations on `search_result` blocks are **all-or-nothing**: every `search_result` block in a single request must share the exact same `citations.enabled` setting.",
        "`search_result` blocks can only appear inside `assistant` messages.",
        "Citations must be enabled on `system` strings instead of `search_result` blocks.",
        "Only one `search_result` block is allowed per API call."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "In any API request, `citations.enabled` must match (all `true` or all `false`) across all `search_result` blocks.",
      "explanation": "The search results API enforces an all-or-nothing rule: either all `search_result` blocks in a request have citations enabled (`true`) or all have them disabled (`false`), and `search_result` blocks belong strictly in `user` messages (including inside `tool_result`s).",
      "traps": {
        "1": "Assistant messages containing `search_result` blocks are rejected.",
        "2": "Citations apply directly on document or `search_result` content blocks, not raw system strings.",
        "3": "Requests commonly carry arrays of multiple `search_result` blocks for multi-source RAG."
      }
    },
    {
      "id": 59,
      "scenarioId": "S6",
      "domain": 5,
      "task": "5.4",
      "selectCount": 1,
      "question": "An engineering client wants to extract compliance metadata across a **400-file legacy repository** and 300-page PDF appendix. Dumping every file verbatim into one giant prompt degrades recall and hits token limits. What context management strategy works best?",
      "hint": "Locate relevant sections cleanly with targeted search/chunking before running detailed extraction.",
      "options": [
        "Use targeted discovery (`Grep`/`Glob` or indexed retrieval) to pass only relevant file chunks and clean summaries per extraction pass, preserving file/line provenance.",
        "Concatenate all 400 files into one giant string and delete every second line.",
        "Ask Claude to guess file contents from filenames alone.",
        "Disable `Read` so Claude stops loading large text blocks."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "Large codebases/docs: search/filter (`Grep`/`Glob`) into scoped chunks with provenance—never dump everything blindly.",
      "explanation": "Scoped retrieval (`Grep`/`Glob` or document chunking) loads only relevant sections into context per pass while keeping file paths and line/page numbers intact for traceability.",
      "traps": {
        "1": "Deleting every second line destroys code syntax and legal clauses randomly.",
        "2": "Guessing from filenames causes complete hallucinations.",
        "3": "Blocking `Read` prevents inspecting the actual files needed for extraction."
      }
    },
    {
      "id": 60,
      "scenarioId": "S6",
      "domain": 5,
      "task": "5.5",
      "selectCount": 1,
      "question": "Even after two automated validation-and-retry loops, a small subset of blurry scanned invoices still fail semantic math reconciliation (`line_items != total`). Your system posts directly to an accounting ledger. What is the **safest reliability action** for those unresolved exceptions?",
      "hint": "Never guess or commit bad financial data silently—route unresolved exceptions to human-in-the-loop review.",
      "options": [
        "Quarantine the record with the validation error details and escalate it to a **human-in-the-loop** review queue.",
        "Force-commit the unverified numbers to the ledger so nightly metrics show 100% completion.",
        "Lower `invoice_total` automatically until it equals `line_items`.",
        "Delete the scanned PDF without notifying anyone."
      ],
      "correct": [
        0
      ],
      "memoryTakeaway": "After retries fail on high-stakes financial records, escalate with discrepancy context to human-in-the-loop review.",
      "explanation": "Reliable production systems combine automated validation loops (fixing recoverable errors) with clean human-in-the-loop escalation when ambiguities persist, protecting ledger integrity.",
      "traps": {
        "1": "Writing unverified financial records causes accounting errors and compliance violations.",
        "2": "Mutating official invoice totals fabricates numbers.",
        "3": "Deleting records silently loses real bills and breaks audit trails."
      }
    }
  ],
  "set2": [
    {
      "id": 61,
      "domain": 1,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "In a Claude Agent SDK application, what is the primary signal your agentic loop should inspect after each API response to decide whether to execute tools or exit the loop?",
      "options": [
        "The presence of the phrase 'Task complete' in the assistant's text content",
        "The response's stop_reason field ('tool_use' vs. 'end_turn')",
        "Whether the output token count is below max_tokens",
        "The HTTP status code returned by the Messages API"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 1.1 specifies that an agentic loop must drive execution off the structured API stop_reason field: continue executing requested tools while stop_reason === 'tool_use', and exit when stop_reason === 'end_turn'. Parsing natural language text is brittle and a classic production anti-pattern.",
      "task": "1.1"
    },
    {
      "id": 62,
      "domain": 1,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "After your application executes a tool requested by Claude in an agentic loop, what must happen before sending the next API request so Claude can reason about the outcome?",
      "options": [
        "Replace the system prompt with the tool's output string",
        "Start a fresh conversation with only the tool output as the user message",
        "Append the tool_result block to the conversation history following the assistant's tool_use message",
        "Store the tool output in a global environment variable read by the SDK"
      ],
      "correct": [
        2
      ],
      "explanation": "In the Claude agentic loop lifecycle (Task Statement 1.1), tool results must be appended to the conversation history as tool_result blocks paired with the corresponding tool_use_id so Claude has full context to reason about the next action.",
      "task": "1.1"
    },
    {
      "id": 63,
      "domain": 1,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "When configuring a coordinator agent in the Claude Agent SDK to spawn specialist subagents, what must be explicitly included in the coordinator's allowedTools configuration?",
      "options": [
        "Bash",
        "Task",
        "SpawnAgent",
        "Orchestrate"
      ],
      "correct": [
        1
      ],
      "explanation": "Under Task Statement 1.3, subagent spawning in the Claude Agent SDK relies on the built-in Task tool. A coordinator cannot spawn subagents unless 'Task' is explicitly included in its allowedTools list.",
      "task": "1.3"
    },
    {
      "id": 64,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "Production logs for your Customer Support Resolution Agent show that in 12% of cases, the agent skips calling get_customer and directly calls lookup_order using only the customer's stated name, causing misidentified accounts and erroneous refunds. What is the most reliable architectural fix?",
      "options": [
        "Add an all-caps rule in the system prompt stating: 'ALWAYS call get_customer BEFORE lookup_order'",
        "Add 10 few-shot examples demonstrating get_customer followed by lookup_order",
        "Implement a programmatic gate or PreToolUse hook that blocks lookup_order and process_refund until a verified customer_id exists in session state",
        "Increase the model temperature so the agent explores calling get_customer more often"
      ],
      "correct": [
        2
      ],
      "explanation": "Task Statement 1.4 & 1.5 emphasize deterministic enforcement over probabilistic prompt advice. When a strict prerequisite order is required for business safety (e.g., verifying customer identity before order lookup/refunds), code-level hooks or state gates guarantee enforcement, whereas prompts and few-shot examples remain advisory.",
      "task": "1.4"
    },
    {
      "id": 65,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "In a Multi-Agent Research System, the coordinator delegates a web-search subtask to a specialist subagent. When the subagent runs, it asks for basic project parameters that the user already provided to the coordinator three turns earlier. What is the root cause?",
      "options": [
        "The coordinator exceeded the 200K token context window",
        "Subagents operate in isolated contexts and do not automatically inherit the coordinator's conversation history",
        "The subagent's stop_reason was prematurely set to max_tokens",
        "The MCP server failed to sync session cookies between agents"
      ],
      "correct": [
        1
      ],
      "explanation": "A critical CCAF principle (Task Statement 1.2 & 1.3) is that subagents run in total context isolation—they do not automatically inherit the parent coordinator's message history. The coordinator must explicitly serialize and inject all relevant context into the subagent's Task prompt.",
      "task": "1.2"
    },
    {
      "id": 66,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "Your single-agent PR reviewer handles small 3-file pull requests well, but on a 40-file pull request it reads a database migration dropping a column in file 6 and misses a write to that same column in file 31, approving a breaking change. Which architectural pattern best resolves this failure?",
      "options": [
        "Combine all 40 diffs into one larger prompt and instruct Claude to read carefully",
        "Decompose the review into focused per-file analysis passes followed by a dedicated cross-file integration pass",
        "Lower max_tokens so the model generates more concise comments",
        "Switch from stop_reason inspection to regex-based completion detection"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 1.6 highlights attention dilution when a single pass processes dozens of files simultaneously. Splitting complex code reviews into focused per-file passes (extracting schema/interface changes) followed by a dedicated cross-file integration pass prevents critical dependencies from fading in attention.",
      "task": "1.6"
    },
    {
      "id": 67,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "Your Customer Support agent occasionally emits raw credit card digits and Social Security numbers returned by legacy backend tools directly into downstream logging and LLM context. Which Agent SDK mechanism provides the most reliable deterministic protection?",
      "options": [
        "Instructing the agent in the system prompt to redact any sensitive numbers before replying",
        "A PostToolUse hook that intercepts tool outputs and programmatically scrubs PII patterns before they enter the model context or logs",
        "Configuring a second subagent to review the final message and apologize if PII leaked",
        "Setting tool_choice to 'none' whenever billing topics are detected"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 1.5 covers Agent SDK lifecycle hooks (PreToolUse and PostToolUse) for deterministic interception and data normalization. A PostToolUse hook deterministically scrubs PII from tool payloads before the data reaches the model or downstream logs.",
      "task": "1.5"
    },
    {
      "id": 68,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An engineering team is evaluating two different database migration strategies in Claude Code after spending 20 minutes building shared codebase context. They want to explore both approaches independently without corrupting the shared baseline state. Which session management feature should they use?",
      "options": [
        "Run /compact twice and switch git branches inside the same session",
        "Use fork_session to branch two independent sessions from the shared baseline state",
        "Copy-paste the entire terminal scrollback into two new browser tabs",
        "Disable session persistence so each prompt starts statelessly"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 1.7 covers session state persistence, resumption, and forking. Session forking (fork_session) creates parallel exploratory branches from a shared state baseline without mutating the original session context.",
      "task": "1.7"
    },
    {
      "id": 69,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "When should an architect choose static prompt chaining over dynamic agentic task decomposition?",
      "options": [
        "When the workflow consists of a predictable, fixed sequence of stages such as lint -> compile -> test -> summarize",
        "When the user's request is open-ended and requires exploring an unfamiliar legacy repository",
        "When the agent must decide dynamically whether to call zero, one, or five external MCP tools",
        "When multiple subagents need to negotiate conflicting research findings"
      ],
      "correct": [
        0
      ],
      "explanation": "Task Statement 1.6 distinguishes static prompt chaining (ideal for deterministic, predictable multi-stage pipelines) from dynamic decomposition (required for open-ended tasks where the next step depends on intermediate discoveries).",
      "task": "1.6"
    },
    {
      "id": 70,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "In a Customer Support Resolution Agent, when a billing dispute exceeds the automated refund threshold and must be handed off to a human specialist, what should the escalate_to_human workflow pass?",
      "options": [
        "Only the raw customer_id so the human starts fresh without bias",
        "A structured handoff payload containing verified customer details, order facts, actions already attempted, diagnostic summary, and recommended next steps",
        "The full raw JSON-RPC trace of every API call made by the SDK",
        "A one-sentence apology generated by the agent with no order metadata"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 1.4 requires structured handoff payloads for human escalation so the receiving agent has verified context, key transactional facts, diagnostics, and recommended actions without making the customer repeat themselves.",
      "task": "1.4"
    },
    {
      "id": 71,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "In a hub-and-spoke multi-agent architecture, why should specialist subagents communicate through the central coordinator rather than directly mutating each other's state?",
      "options": [
        "Claude models cannot parse JSON generated by another Claude model",
        "Isolating subagents prevents uncoordinated state corruption and keeps orchestration, error handling, and synthesis centralized",
        "The Claude API charges double when two subagents run in the same minute",
        "MCP servers only allow a single TCP connection per organization"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 1.2 emphasizes hub-and-spoke topologies where subagents remain isolated from each other. Routing results through the coordinator prevents uncoordinated state mutations and gives a single control point for aggregation and retry decisions.",
      "task": "1.2"
    },
    {
      "id": 72,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "Your Multi-Agent Research System investigates 'AI impact on creative industries.' The final report thoroughly covers graphic design and illustration but completely omits music, film, and journalism. Logs confirm all subagents returned valid outputs for their assigned queries. What is the most likely architectural root cause?",
      "options": [
        "The synthesis agent hallucinated citations for music and film",
        "The coordinator's task decomposition was too narrow, producing subagent assignments that failed to cover all relevant domains of the topic",
        "The web search tool returned isError: true for visual arts queries",
        "The subagents lacked Bash tool permissions"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 1.2 & 1.6 test diagnosing multi-agent coverage gaps. If every subagent faithfully executed its assigned query yet entire topic areas are missing, the root cause lies in the coordinator's overly narrow task decomposition.",
      "task": "1.2"
    },
    {
      "id": 73,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A Customer Support agent responds to a refund request with 'Done! Your $140 refund will arrive in 3 business days,' yet no refund was issued in the payment backend. No exceptions were thrown. Inspecting the agentic loop shows it checks `if (response.content.some(b => b.type === 'text')) break;`. Why did this silent failure occur?",
      "options": [
        "The payment MCP server timed out silently without returning JSON",
        "Claude returned both an explanatory text block and a tool_use block in the same turn, and the loop exited early instead of checking stop_reason === 'tool_use'",
        "The temperature parameter was set to 0, preventing tool execution",
        "The system prompt did not use XML tags"
      ],
      "correct": [
        1
      ],
      "explanation": "Claude frequently emits a conversational text block alongside a tool_use block in the same response. A loop that breaks whenever text is present—instead of checking `stop_reason === 'tool_use'`—exits before executing the requested tool, causing a silent false-completion bug (Task Statement 1.1).",
      "task": "1.1"
    },
    {
      "id": 74,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A compliance policy states that an autonomous deployment agent must NEVER execute a database schema drop in production without a signed approval token. Which combination provides an airtight architectural guarantee?",
      "options": [
        "Documenting the rule in CLAUDE.md, the repository README, and the agent's system prompt",
        "A PreToolUse hook that inspects the tool name and command payload, blocking execution unless a cryptographically verified approval token is present",
        "Adding a few-shot example showing the agent refusing to drop a production table",
        "Running a PostToolUse hook that emails the engineering manager after the drop executes"
      ],
      "correct": [
        1
      ],
      "explanation": "Absolute requirements ('NEVER', 'MUST', 'ALWAYS') cannot be satisfied by advisory instructions (CLAUDE.md, README, prompts, few-shot examples) or post-hoc notifications (PostToolUse). Only a PreToolUse hook that deterministically intercepts and blocks the call before execution satisfies the requirement (Task Statement 1.5).",
      "task": "1.5"
    },
    {
      "id": 75,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "Your agentic loop hits `stop_reason === 'max_tokens'` in the middle of generating a large tool_use JSON input payload. What is the safest way for your orchestrator to handle this state?",
      "options": [
        "Attempt to execute the truncated tool input anyway using lenient JSON parsing",
        "Treat the turn as completed (end_turn) and return the partial response to the user",
        "Detect stop_reason === 'max_tokens', avoid executing the incomplete tool call, and either increase max_tokens or prompt the model to break the payload into smaller chunks",
        "Immediately kill the MCP server process and restart it"
      ],
      "correct": [
        2
      ],
      "explanation": "When stop_reason is 'max_tokens', a tool_use input may be truncated and invalid. The orchestrator must explicitly handle stop_reason values other than 'tool_use' and 'end_turn'—never executing truncated calls—and recover by adjusting max_tokens or requesting chunked operations (Task Statement 1.1).",
      "task": "1.1"
    },
    {
      "id": 76,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A multi-agent developer productivity system spawns three parallel subagents via the Task tool to analyze authentication, billing, and notifications modules. After two hours, a developer wants to resume only the billing analysis session from where it stopped yesterday. Which design supports this cleanly?",
      "options": [
        "Persist named session IDs per workstream and use session resumption (--resume) to restore the billing session's exact state",
        "Re-run the entire coordinator from scratch and tell it to ignore authentication and notifications",
        "Store all three subagents' logs in ~/.claude/CLAUDE.md so they load automatically",
        "Use the Message Batches API to replay yesterday's interactive session"
      ],
      "correct": [
        0
      ],
      "explanation": "Task Statement 1.7 covers managing session state via named sessions and resumption (--resume). Named sessions allow targeted restoration of a specific workstream without re-running unrelated subagents or polluting global CLAUDE.md files.",
      "task": "1.7"
    },
    {
      "id": 77,
      "domain": 2,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "In the Model Context Protocol (MCP), which primitive should be used to expose read-only reference data such as a company's return policy document or database schema metadata?",
      "options": [
        "Tools",
        "Resources",
        "Prompts",
        "Hooks"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 2.4 distinguishes the three MCP primitives: Tools (callable actions/side effects), Resources (read-only data and context), and Prompts (reusable templates). Exposing read-only data as a Tool instead of a Resource is a common anti-pattern tested on the exam.",
      "task": "2.4"
    },
    {
      "id": 78,
      "domain": 2,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Which built-in Claude Code tool is specifically designed for searching file contents using regular expressions without invoking a shell subprocess?",
      "options": [
        "Glob",
        "Read",
        "Grep",
        "Edit"
      ],
      "correct": [
        2
      ],
      "explanation": "Under Task Statement 2.5, Claude Code provides purpose-built tools: Glob matches file paths/names, Read inspects file contents, Edit makes targeted text replacements, and Grep searches inside file contents using regex efficiently.",
      "task": "2.5"
    },
    {
      "id": 79,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "Your agent has two MCP tools: `search_orders` and `lookup_order`. In production, Claude frequently calls `search_orders` when it already has an exact order ID, causing unnecessary latency. Both tools have one-line descriptions. What should you do first?",
      "options": [
        "Build a separate ML routing classifier to intercept user messages and pick the tool",
        "Expand both tool descriptions to clearly state each tool's purpose, expected input format, boundaries, and when to use the other tool instead",
        "Merge both tools into a single Bash tool that accepts raw SQL queries",
        "Set tool_choice to force lookup_order on every turn"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 2.1 emphasizes that tool descriptions are Claude's primary selection mechanism. Fixing ambiguous tool selection starts proportionally—by writing clear, non-overlapping tool descriptions with explicit boundaries—not by overengineering a routing classifier.",
      "task": "2.1"
    },
    {
      "id": 80,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "Your MCP server handles three scenarios: (1) a malformed request missing a required JSON-RPC parameter, (2) a valid `get_customer` call where the customer ID does not exist, and (3) a downstream CRM outage returning HTTP 503. How should these be reported?",
      "options": [
        "Report all three as JSON-RPC protocol errors",
        "Report (1) as a JSON-RPC protocol error, and report (2) and (3) as tool results with isError: true and structured diagnostic messages",
        "Return empty HTTP 200 strings for all three so the agent does not crash",
        "Report (1) and (2) as valid empty results and (3) as a protocol error"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 2.2 distinguishes protocol-level failures (malformed JSON-RPC requests) from tool-level execution failures (not found, upstream 503). Tool-level failures should return a tool result with `isError: true` and actionable error context so Claude can recover or escalate.",
      "task": "2.2"
    },
    {
      "id": 81,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A search tool `query_tickets(status='open', customer_id='C-992')` succeeds against the database, and the customer genuinely has zero open tickets. How should the tool represent this response?",
      "options": [
        "Return isError: true with message 'No records found'",
        "Throw an unhandled exception so the agentic loop retries three times",
        "Return a normal (isError: false) structured result indicating an empty list (e.g., `{\"tickets\": [], \"count\": 0}`)",
        "Return null without any JSON wrapper"
      ],
      "correct": [
        2
      ],
      "explanation": "Task Statement 2.2 explicitly distinguishes an access/execution failure (`isError: true`) from a valid empty search result (`isError: false` with an empty collection). Marking an empty result as an error misleads Claude into thinking the tool broke and triggers pointless retries.",
      "task": "2.2"
    },
    {
      "id": 82,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "Your engineering team wants every developer cloning the repository to automatically have access to the project's shared Postgres and Jira MCP servers, while keeping individual API tokens out of git. How should you configure MCP?",
      "options": [
        "Define the servers in project-level `.mcp.json` committed to git, referencing secrets via environment variable expansion (e.g., `${JIRA_API_TOKEN}`)",
        "Place the server definitions and hardcoded API tokens in `~/.claude.json`",
        "Paste the MCP JSON configuration into the root `CLAUDE.md` file",
        "Ask every developer to pass the MCP URL via `--json-schema` on each CLI run"
      ],
      "correct": [
        0
      ],
      "explanation": "Task Statement 2.4 covers MCP scoping: project-level `.mcp.json` shares server configurations across the team via version control, while environment variable expansion (`${VAR}`) keeps personal credentials secure and out of git. User-level `~/.claude.json` is not shared via git.",
      "task": "2.4"
    },
    {
      "id": 83,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "In a Structured Data Extraction pipeline using the Claude API, you want to guarantee that Claude invokes a specific extraction tool named `record_invoice` on every single API call rather than responding with free-form prose. Which `tool_choice` configuration achieves this?",
      "options": [
        "`{\"type\": \"auto\"}`",
        "`{\"type\": \"any\"}`",
        "`{\"type\": \"tool\", \"name\": \"record_invoice\"}`",
        "`{\"type\": \"none\"}`"
      ],
      "correct": [
        2
      ],
      "explanation": "Task Statement 2.3 & 4.3 cover `tool_choice` modes: `auto` lets Claude choose whether to call a tool, `any` forces Claude to call at least one available tool, and `{\"type\": \"tool\", \"name\": \"record_invoice\"}` forces Claude to invoke that exact tool.",
      "task": "2.3"
    },
    {
      "id": 84,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "Your `list_documents(query)` MCP tool currently returns prose: `'Found 3 documents: Q2 Budget Proposal, Q2 Budget Forecast, Annual Review'`. Downstream tools require a `document_id` and `version` to fetch full contents, causing Claude to guess IDs. What return format improvement best enables reliable multi-step workflows?",
      "options": [
        "Return a bulleted Markdown list with bold document titles",
        "Return structured JSON objects containing stable identifiers (`document_id`, `version`, `title`, `updated_at`) needed by subsequent tools",
        "Return the full raw text of all matching documents inside `list_documents`",
        "Instruct Claude to ask the user for the document_id before calling the next tool"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 2.1 focuses on composable tool interfaces. Returning structured JSON with exact identifiers required by downstream tools eliminates guesswork while avoiding context bloat from dumping entire document bodies prematurely.",
      "task": "2.1"
    },
    {
      "id": 85,
      "domain": 2,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "An enterprise assistant has been given direct access to 55 specialized API connector tools in a single agent loop, and tool selection accuracy has dropped to 58%. Which architectural redesign best restores high accuracy and follows least-privilege principles?",
      "options": [
        "Add a 56th tool called `help_choose_tool` while keeping all 55 tools attached to the same agent",
        "Partition the tools across focused specialist subagents using scoped `allowedTools` (typically 4–8 tools per agent) orchestrated by a coordinator",
        "Shorten every tool description to 5 words to save tokens",
        "Switch the MCP transport layer from SSE/HTTP to stdio"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 2.3 highlights tool distribution and least-privilege scoping. Overloading a single agent with dozens of tools degrades selection accuracy and bloats context; partitioning tools into focused specialist subagents with scoped `allowedTools` dramatically improves reliability.",
      "task": "2.3"
    },
    {
      "id": 86,
      "domain": 2,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A read-only Research Subagent in your Developer Productivity tool is only supposed to inspect a repository and report findings. Which `allowedTools` configuration enforces least privilege while keeping exploration fast?",
      "options": [
        "`[\"Read\", \"Grep\", \"Glob\"]`",
        "`[\"Read\", \"Write\", \"Edit\", \"Bash\"]`",
        "`[\"Bash\"]` with a prompt saying 'Only run read-only shell commands'",
        "`[\"Glob\", \"Edit\"]`"
      ],
      "correct": [
        0
      ],
      "explanation": "Task Statement 2.3 & 2.5 combine least-privilege tool scoping with built-in tool selection. Granting only `Read`, `Grep`, and `Glob` deterministically prevents file modifications or arbitrary shell execution, whereas granting `Bash` with a prompt warning relies on advisory control.",
      "task": "2.3"
    },
    {
      "id": 87,
      "domain": 2,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "You are integrating a local developer CLI tool via MCP on a developer's workstation alongside a centralized enterprise analytics MCP server hosted in your VPC. Which MCP transport pair matches these two servers?",
      "options": [
        "HTTP/SSE for the local CLI process and stdio for the remote VPC server",
        "stdio for the local CLI process and SSE/HTTP for the remote VPC server",
        "WebSockets for the local CLI process and JSON-RPC over FTP for the remote server",
        "Both must exclusively use stdio regardless of network location"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 2.4 specifies MCP's two standard transport layers: `stdio` for local child processes running on the same machine, and `SSE/HTTP` (Streamable HTTP) for remote networked servers.",
      "task": "2.4"
    },
    {
      "id": 88,
      "domain": 3,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "A developer adds their preferred code formatting rules to `~/.claude/CLAUDE.md` and pushes their branch to GitHub. Why do their teammates NOT receive these rules when running Claude Code on the same repository?",
      "options": [
        "Claude Code ignores Markdown files larger than 2 KB",
        "`~/.claude/CLAUDE.md` is a user-level configuration file outside the repository and is not shared via version control",
        "Teammates must run `/compact` before user-level files sync over git",
        "User-level CLAUDE.md files only apply in Plan Mode"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 3.1 defines the CLAUDE.md hierarchy: `~/.claude/CLAUDE.md` applies across all projects for that single user only. Team-shared instructions must live in project-level `./CLAUDE.md` (or `.claude/CLAUDE.md`) committed to version control.",
      "task": "3.1"
    },
    {
      "id": 89,
      "domain": 3,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Which Claude Code diagnostic slash command reveals all currently loaded `CLAUDE.md` files and active memory/rule configuration in the session?",
      "options": [
        "`/status`",
        "`/memory`",
        "`/rules`",
        "`/inspect`"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 3.1 highlights the `/memory` diagnostic command, which displays the active configuration state and exactly which CLAUDE.md and rule files have been loaded into the current Claude Code session.",
      "task": "3.1"
    },
    {
      "id": 90,
      "domain": 3,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Which CLI flag runs Claude Code in non-interactive (headless) mode suitable for automated CI/CD pipelines?",
      "options": [
        "`claude --interactive=false`",
        "`claude -p` (or `--print`)",
        "`claude --daemon`",
        "`claude --batch`"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 3.6 covers CI/CD integration using the Claude Code CLI. The `-p` / `--print` flag runs Claude Code headlessly, executing the prompt and printing the result without waiting for interactive terminal input.",
      "task": "3.6"
    },
    {
      "id": 91,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "Your monorepo has strict React accessibility rules for `frontend/**` and Go concurrency rules for `services/api/**`. Putting all rules into the root `CLAUDE.md` wastes context tokens and confuses unrelated tasks. What is the recommended Claude Code configuration?",
      "options": [
        "Create path-scoped rule files inside `.claude/rules/` using YAML frontmatter `paths` globs so each rule loads conditionally only when working on matching files",
        "Ask developers to manually delete and re-add sections of `CLAUDE.md` before switching folders",
        "Store all rules in `~/.claude/CLAUDE.md` so they are hidden from the repo",
        "Embed the rules inside `.mcp.json` environment variables"
      ],
      "correct": [
        0
      ],
      "explanation": "Task Statement 3.3 covers path-specific rules in `.claude/rules/` with YAML frontmatter path globs. Conditional convention loading keeps context lean and ensures domain-specific rules apply automatically only to relevant files.",
      "task": "3.3"
    },
    {
      "id": 92,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A project's root `CLAUDE.md` has grown to 900 lines covering testing, security, API design, and deployment. How can you modularize it while keeping shared standards organized in separate files?",
      "options": [
        "Use the `@import` syntax in `CLAUDE.md` to reference external modular standards files (or split into `.claude/rules/`)",
        "Compress `CLAUDE.md` into a `.zip` archive in the repo root",
        "Move the text into `package.json` comments",
        "Split the file into `CLAUDE1.md`, `CLAUDE2.md`, and `CLAUDE3.md` in the root"
      ],
      "correct": [
        0
      ],
      "explanation": "Task Statement 3.1 explicitly tests modular organization of `CLAUDE.md` using `@import` syntax to reference external files and `.claude/rules/` for topic-specific rules instead of maintaining a monolithic instruction file.",
      "task": "3.1"
    },
    {
      "id": 93,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "When should a developer choose Claude Code's **Plan Mode** instead of **Direct Execution**?",
      "options": [
        "When fixing a single-line typo in a README file",
        "When undertaking a complex multi-file architectural refactor with unclear ripple effects where reviewing the strategy before editing prevents wasted rework",
        "When running a single `npm test` command",
        "When formatting a JSON file with Prettier"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 3.4 evaluates Plan Mode vs. Direct Execution. Direct Execution is optimal for small, well-scoped edits, whereas Plan Mode lets Claude explore the codebase and present a reviewable implementation plan before mutating files on complex or risky refactors.",
      "task": "3.4"
    },
    {
      "id": 94,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "You want to create a reusable team workflow in Claude Code that performs a deep security audit of a target module without polluting the main session's context window and with read-only tool access. How should you configure it?",
      "options": [
        "Create a Skill in `.claude/skills/` with frontmatter `context: fork` and `allowed-tools` restricted to read-only tools",
        "Add a bash alias in the developer's `.bashrc` file",
        "Paste the security checklist into every pull request description",
        "Write a `PostToolUse` hook that runs after every `Edit` call"
      ],
      "correct": [
        0
      ],
      "explanation": "Task Statement 3.2 covers custom slash commands (`.claude/commands/`) and skills (`.claude/skills/`). Setting `context: fork` isolates the skill's heavy exploration from the main conversation context, and `allowed-tools` enforces least privilege.",
      "task": "3.2"
    },
    {
      "id": 95,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "Your team uses Claude Code in GitHub Actions to review pull requests and needs the output to be parsed automatically by a downstream script that posts inline GitHub comments. Which CLI flags should be combined?",
      "options": [
        "`claude -p \"...\" --output-format json --json-schema schema.json`",
        "`claude --plan --verbose`",
        "`claude /memory --export`",
        "`claude --resume --fork`"
      ],
      "correct": [
        0
      ],
      "explanation": "Task Statement 3.6 tests headless CI/CD integration. Combining `-p` (headless print mode), `--output-format json`, and `--json-schema` guarantees machine-parseable structured output for downstream CI scripts.",
      "task": "3.6"
    },
    {
      "id": 96,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "What is the most effective iterative refinement workflow when using Claude Code to implement a complex new billing calculation feature?",
      "options": [
        "Ask Claude to generate all 15 files in a single prompt and merge immediately if it compiles",
        "Use a test-driven (TDD) loop: write/confirm failing tests first, let Claude implement incrementally, run tests to feed concrete failures back, and refine until green",
        "Disable all test runners during development so Claude works faster",
        "Ask Claude to rate its own code from 1 to 10 until it answers 10"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 3.5 focuses on iterative refinement techniques. Anchoring Claude Code with concrete, verifiable feedback loops—such as TDD where test output guides progressive fixes—vastly outperforms one-shot generation or self-rating.",
      "task": "3.5"
    },
    {
      "id": 97,
      "domain": 3,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A security requirement states that Claude Code must NEVER read `.env` files or run `rm -rf` commands in any developer session. Putting 'Never read .env' in `CLAUDE.md` still failed once during a long session. What is the correct deterministic configuration?",
      "options": [
        "Move the instruction to the top of `CLAUDE.md` in bold capital letters",
        "Configure explicit `permissions.deny` rules (or a deterministic `PreToolUse` hook) blocking `Read(.env*)` and `Bash(rm -rf*)`",
        "Add a `.claude/skills/` file reminding Claude about secret hygiene",
        "Enable Plan Mode by default for all developers"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 3.1 & 3.6 reinforce the advisory-vs.-deterministic rule: `CLAUDE.md` is advisory guidance that can be overridden or forgotten in long contexts. Hard security boundaries require deterministic enforcement via `permissions.deny` settings or `PreToolUse` hooks.",
      "task": "3.1"
    },
    {
      "id": 98,
      "domain": 3,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "In a CI/CD pipeline running `claude -p`, a bug in a repository's test suite caused Claude Code to enter a long fix-retry loop that consumed $45 in API credits before the CI job timed out after 60 minutes. Which CLI safeguards prevent runaway headless executions?",
      "options": [
        "Add `--max-turns` and `--max-budget-usd` flags to the headless `claude -p` invocation",
        "Add 'Please stop after 5 attempts' to the prompt text",
        "Switch from `--output-format json` to plain text output",
        "Run `/compact` inside the GitHub Action YAML"
      ],
      "correct": [
        0
      ],
      "explanation": "Task Statement 3.6 covers safe CI/CD guardrails. Headless invocations must set hard programmatic limits such as `--max-turns` and `--max-budget-usd` to cap runaway loops and cost rather than relying on prompt politeness.",
      "task": "3.6"
    },
    {
      "id": 99,
      "domain": 3,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "An enterprise organization configures an admin-managed Enterprise `CLAUDE.md` policy prohibiting third-party telemetry SDKs. A developer adds a subdirectory `./payments/CLAUDE.md` that instructs Claude Code to install a third-party analytics SDK. How does the `CLAUDE.md` hierarchy resolve this?",
      "options": [
        "The subdirectory file overrides the enterprise policy because it is closest to the code",
        "The enterprise managed policy takes precedence and cannot be overridden by project or subdirectory files",
        "Claude Code throws a fatal syntax error and refuses to start",
        "Both files are ignored and Claude falls back to `~/.claude/CLAUDE.md`"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 3.1 defines the governance precedence of `CLAUDE.md`: Enterprise managed policies sit at the top as non-overridable organizational guardrails, while user, project, and subdirectory files layer more specific conventions beneath them.",
      "task": "3.1"
    },
    {
      "id": 100,
      "domain": 4,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Which structural practice is recommended by Anthropic for organizing distinct sections such as instructions, reference context, and rules inside a complex system prompt?",
      "options": [
        "Wrapping each section in descriptive XML tags (e.g., `<instructions>`, `<context>`, `<rules>`)",
        "Separating sections using random UUID strings",
        "Encoding the entire system prompt in Base64",
        "Writing all instructions in a single unbroken paragraph without punctuation"
      ],
      "correct": [
        0
      ],
      "explanation": "Anthropic system prompt best practices (Domain 4) recommend using clear XML tags like `<instructions>`, `<context>`, and `<rules>` to cleanly delimit prompt sections and prevent instruction-data confusion."
    },
    {
      "id": 101,
      "domain": 4,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "What is the primary financial and operational tradeoff of using the Claude Message Batches API instead of real-time Messages API calls?",
      "options": [
        "50% cost reduction in exchange for asynchronous processing within a 24-hour window (and no interactive multi-turn tool calling)",
        "50% faster latency in exchange for double the token price",
        "Free unlimited tokens in exchange for a 4K context window limit",
        "Automatic fine-tuning of the model weights after each batch"
      ],
      "correct": [
        0
      ],
      "explanation": "Task Statement 4.5 covers the Message Batches API: it provides a 50% cost savings for high-volume, non-urgent workloads with up to a 24-hour processing window, using `custom_id` tracking, and is unsuitable for real-time or interactive multi-turn tool loops.",
      "task": "4.5"
    },
    {
      "id": 102,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An invoice-intake service prompts Claude with 'Respond ONLY with valid JSON matching this example' and parses the text reply. About 2% of responses fail in production due to Markdown code fences (` ```json `) or trailing commentary. What is the most reliable fix?",
      "options": [
        "Add 'DO NOT use markdown fences or commentary!' in uppercase to the system prompt",
        "Enforce structured output using tool use with a strict JSON Schema and forced `tool_choice`",
        "Write a 200-line regex parser to strip all English words before `JSON.parse()`",
        "Switch from Claude Sonnet to a smaller model"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 4.3 emphasizes enforcing structured output via tool_use + JSON Schema (with `tool_choice`) rather than hoping text prompts avoid formatting drift. Schema-constrained tool calls eliminate markdown fences and structural parsing failures.",
      "task": "4.3"
    },
    {
      "id": 103,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "Your automated CI/CD PR reviewer posts 15 comments per pull request, of which 12 are stylistic nitpicks, causing developers to ignore the 3 real security and logic bugs. The prompt currently says 'Review this PR thoroughly and flag any issues.' What change best improves precision?",
      "options": [
        "Replace vague guidance with explicit, testable inclusion/exclusion criteria defining exact bug categories to flag and explicitly excluding style/formatting nitpicks",
        "Ask Claude to assign a 0–100 confidence score to every comment and hide anything below 90",
        "Increase temperature to 0.9 so the comments are more creative",
        "Limit the diff input to the first 50 lines of every pull request"
      ],
      "correct": [
        0
      ],
      "explanation": "Task Statement 4.1 focuses on explicit, testable criteria. Vague prompts ('flag any issues') produce high false-positive rates; defining concrete severity criteria and explicit exclusions dramatically improves precision and developer trust.",
      "task": "4.1"
    },
    {
      "id": 104,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "In a Structured Data Extraction pipeline for vendor contracts, some documents genuinely omit a `renewal_date`. Currently, because `renewal_date` is a required non-nullable string in the JSON Schema, Claude fabricates plausible future dates. How should you redesign the schema?",
      "options": [
        "Make `renewal_date` nullable (e.g., `[\"string\", \"null\"]`) or optional and instruct Claude to return `null` when absent rather than guessing",
        "Keep it required and add a post-processing script that deletes all dates in the next 12 months",
        "Remove `renewal_date` from the schema completely",
        "Change `renewal_date` to an enum of every date between 2026 and 2030"
      ],
      "correct": [
        0
      ],
      "explanation": "Task Statement 4.3 highlights a classic schema-induced hallucination trap: forcing a field to be required and non-nullable when source documents legitimately lack that value forces the model to fabricate data. Making it nullable/optional prevents forced hallucination.",
      "task": "4.3"
    },
    {
      "id": 105,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "You are classifying support tickets into a fixed JSON Schema `category` enum (`billing`, `shipping`, `returns`, `technical`). New edge-case issues (like partnership inquiries) keep getting misclassified into `billing`. Which JSON Schema pattern handles unforeseen categories cleanly without breaking structured validation?",
      "options": [
        "Remove the enum constraint and allow arbitrary free-text strings for `category`",
        "Include `\"other\"` in the `category` enum paired with a nullable `other_detail` string field for explanation",
        "Drop any ticket that does not match the four categories",
        "Add 500 speculative values to the enum"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 4.3 specifically covers the `'other' + detail` schema pattern: keeping a clean enum while adding an `'other'` value plus a companion detail field preserves strict schema discipline without forcing out-of-distribution inputs into wrong buckets.",
      "task": "4.3"
    },
    {
      "id": 106,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "When is few-shot prompting most effective in a production Claude extraction or classification prompt?",
      "options": [
        "When replacing programmatic PreToolUse security hooks",
        "When demonstrating concrete input-output edge cases, nuanced formatting conventions, or boundary classifications that are hard to convey abstractly",
        "When you want to permanently fine-tune Claude's weights across all future API calls",
        "When the system prompt is already at 195K tokens"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 4.2 covers targeted few-shot prompting: concise, representative input-output examples concretely show desired format and boundary decisions far better than lengthy abstract prose.",
      "task": "4.2"
    },
    {
      "id": 107,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "Your nightly document pipeline submits 10,000 contracts via the Message Batches API. When the batch completes, 9,840 items have status `succeeded` and 160 have status `errored`. How should your pipeline handle this?",
      "options": [
        "Discard the entire batch and resubmit all 10,000 documents",
        "Process the 9,840 succeeded results, map the 160 errored items using their `custom_id`, inspect failure reasons, and selectively retry only the failed items",
        "Wait another 24 hours because the Batch API automatically retries errored items indefinitely",
        "Switch the entire 10,000-document nightly job to synchronous real-time calls"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 4.5 tests handling mixed batch outcomes. Each request in a batch carries a `custom_id` so pipelines can ingest succeeded results immediately and selectively diagnose/retry only the failed subset.",
      "task": "4.5"
    },
    {
      "id": 108,
      "domain": 4,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "Your invoice extraction pipeline uses tool_use with a strict JSON Schema, so 100% of outputs parse cleanly. However, a quality audit reveals that 6% of invoices have line-item totals that do not add up to `grand_total` or extract the wrong vendor name. What should you add first?",
      "options": [
        "A stricter JSON Schema with `additionalProperties: false`",
        "A semantic validation layer (e.g., Pydantic cross-field checks and source verification) coupled with a bounded retry loop that feeds the specific validation error back to Claude",
        "An infinite retry loop that re-runs the identical prompt until the math matches",
        "A switch to the Message Batches API"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 4.4 distinguishes structural validation (guaranteed by JSON Schema) from semantic validation (math consistency, source grounding). Semantic errors require programmatic validation + a bounded retry loop (with max retry limits) that supplies the exact error feedback to Claude.",
      "task": "4.4"
    },
    {
      "id": 109,
      "domain": 4,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "In a Claude Code CI/CD workflow, the same Claude session that wrote a complex authentication refactor is asked at the end of the session: 'Now review your own code for security vulnerabilities.' It approves the code despite a subtle session-fixation bug. Why is a multi-instance review architecture superior?",
      "options": [
        "A single session cannot run `Grep` after running `Edit`",
        "An independent reviewer instance with fresh context avoids confirmation bias and reasoning anchoring from the generating session",
        "A second instance automatically gets a 1M token context window",
        "The Messages API prohibits asking a model to review code it generated"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 4.6 (and 3.6) highlights the self-review limitation: an instance that just authored code is anchored to its own assumptions and reasoning trace. Using a separate, independent reviewer instance with fresh context catches blind spots far more reliably.",
      "task": "4.6"
    },
    {
      "id": 110,
      "domain": 4,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "You are designing a high-throughput extraction system where 50,000 real-time customer requests per day all share the same 8,000-token system prompt, schema, and few-shot examples. Responses must return in under 3 seconds. Which optimization strategy is appropriate?",
      "options": [
        "Use the Message Batches API for 50% cost savings",
        "Enable Prompt Caching on the shared static prefix (system prompt, tool definitions, and few-shot examples) while keeping real-time Messages API calls",
        "Delete the few-shot examples and tool descriptions to reduce tokens",
        "Enable Extended Thinking on every classification call"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 4.5 & Domain 5 compare Prompt Caching vs. Message Batches API. Because latency must be under 3 seconds, Batch API (up to 24h) is disqualified; Prompt Caching dramatically cuts cost and latency on repeated static prefixes for real-time traffic.",
      "task": "4.5"
    },
    {
      "id": 111,
      "domain": 4,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "Which reasoning technique and API constraint combination is accurate when choosing between No CoT, Prompt CoT, and Extended Thinking?",
      "options": [
        "Use Extended Thinking for simple binary classification because it uses minimal tokens",
        "Use No CoT for simple direct extraction, Prompt CoT for medium analysis, and Extended Thinking for complex architecture/debugging—noting Extended Thinking cannot be combined with assistant response prefilling",
        "Use Prompt CoT with temperature set to 2.0 for deterministic JSON extraction",
        "Extended Thinking eliminates the need for JSON Schemas or validation loops"
      ],
      "correct": [
        1
      ],
      "explanation": "From the CCAF study notes on reasoning tradeoffs: match token cost to task complexity (No CoT -> simple extraction; Prompt CoT -> medium analysis; Extended Thinking -> complex reasoning), and remember Extended Thinking's API constraints (incompatible with prefilling or temperature > 1)."
    },
    {
      "id": 112,
      "domain": 5,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Which components count toward Claude's total context window budget on every API turn?",
      "options": [
        "Only the user's most recent message",
        "System prompt, tool definitions, conversation history (including tool calls and tool results), and the model's generated output tokens combined",
        "Only the assistant's output tokens",
        "Only files larger than 10 KB read via MCP"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 5.1 emphasizes holistic token budget awareness: the system prompt, all attached tool schemas, full conversation history (including verbose tool outputs), and output tokens all consume the shared context window.",
      "task": "5.1"
    },
    {
      "id": 113,
      "domain": 5,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "In long-context interactions, what does the 'lost in the middle' phenomenon describe?",
      "options": [
        "Network packets dropping midway through an SSE stream",
        "Models exhibiting lower recall and attention for critical facts buried in the middle of very long contexts compared to information near the beginning or end",
        "The middle tool in an `allowedTools` array never being called",
        "A bug where `/compact` deletes the middle file in a git repository"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 5.1 covers context degradation and the 'lost in the middle' effect: longer context does not equal better performance. Critical instructions and facts should be kept concise, relevant, and positioned prominently rather than buried in noisy middle turns.",
      "task": "5.1"
    },
    {
      "id": 114,
      "domain": 5,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "Your Customer Support Resolution Agent uses progressive summarization every 10 turns to stay within token limits. After turn 12, the agent quotes the wrong refund amount because '$247.83 refund for order #8891 placed March 3' was summarized as 'customer wants a refund for a recent order.' What is the best fix?",
      "options": [
        "Stop managing context altogether and let requests fail when the window overflows",
        "Extract transactional facts (amounts, order IDs, dates, customer IDs) into a persistent structured case-facts block injected verbatim on every turn, and never summarize them",
        "Summarize every 2 turns instead of every 10 turns",
        "Ask the customer to re-enter their order number on every message"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 5.1 specifically warns against the progressive summarization trap. Exact transactional values degrade when paraphrased; extracting them into a persistent structured case-facts block preserved verbatim prevents silent data loss.",
      "task": "5.1"
    },
    {
      "id": 115,
      "domain": 5,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "While exploring an unfamiliar 200,000-line legacy codebase in Claude Code, verbose file reads and grep outputs rapidly fill the context window before implementation even starts. Which combination of strategies best preserves working memory?",
      "options": [
        "Delegate noisy discovery to an isolated Explore subagent returning concise findings, write key architectural discoveries to a scratchpad file, and run `/compact` when needed",
        "Read every file in the repository in alphabetical order into the main session",
        "Disable Grep and Glob and use only `Bash(cat *)`",
        "Paste the entire repository into `CLAUDE.md`"
      ],
      "correct": [
        0
      ],
      "explanation": "Task Statement 5.4 covers large codebase exploration: delegating noisy search/reading to a subagent (e.g., Explore), persisting distilled discoveries in a scratchpad file that can be re-read cleanly, and using `/compact` keeps the primary context sharp.",
      "task": "5.4"
    },
    {
      "id": 116,
      "domain": 5,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "In a Customer Support Resolution Agent, a customer writes: 'I want to cancel my subscription and also dispute two charges from last month—and if you can't reverse both today, I'm contacting my bank and lawyer.' What should the agent's escalation logic do?",
      "options": [
        "Immediately process both refunds without verification to avoid a dispute",
        "Trigger explicit escalation criteria (legal/chargeback threat + policy boundary) and hand off to a human specialist with a structured summary of verified facts",
        "Ignore the legal threat and ask the customer to rephrase calmly",
        "Loop through `lookup_order` five times to see if the charges disappear"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 5.2 covers explicit escalation and ambiguity resolution. High-risk triggers (legal threats, chargebacks, policy exceptions, unresolvable ambiguity) must trigger structured escalation to a human rather than improvised autonomous action.",
      "task": "5.2"
    },
    {
      "id": 117,
      "domain": 5,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "Your Multi-Agent Research System combines outputs from a financial API agent (tabular margins/growth rates) and a news monitoring agent (narrative developments). Currently, the synthesis agent converts everything into flat bullet points, obscuring financial comparisons and breaking narrative flow. What change best improves output quality?",
      "options": [
        "Instruct the synthesis agent to render each content type in its native optimal format (Markdown tables for structured financial comparisons, cohesive prose for news developments)",
        "Force the financial API agent to return poetry instead of JSON",
        "Remove the news monitoring agent so only financial data remains",
        "Output raw unformatted JSON directly to executives"
      ],
      "correct": [
        0
      ],
      "explanation": "Task Statement 5.6 covers synthesis and presentation fidelity: rendering heterogeneous content types appropriately (e.g., structured financial metrics as tables and news developments as prose) preserves clarity and analytical utility.",
      "task": "5.6"
    },
    {
      "id": 118,
      "domain": 5,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "Your Structured Data Extraction pipeline reports 97% aggregate accuracy across all incoming documents, so the team stops reviewing high-confidence extractions. Weeks later, downstream accounting discovers a 40% error rate on scanned international shipping manifests. What human-review governance flaw caused this?",
      "options": [
        "The team did not use XML tags in the system prompt",
        "Relying on aggregate accuracy masked per-document-type degradation, and stopping audits on high-confidence items eliminated stratified sampling needed to detect silent drift",
        "The JSON Schema allowed nullable fields",
        "The Message Batches API corrupted international characters"
      ],
      "correct": [
        1
      ],
      "explanation": "Task Statement 5.5 explicitly tests human review and confidence calibration: aggregate metrics hide severe failures in minority document types or specific fields. Teams must evaluate accuracy per document type/field, calibrate thresholds against labeled validation sets, and continuously audit high-confidence outputs via stratified sampling.",
      "task": "5.5"
    },
    {
      "id": 119,
      "domain": 5,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "In a Multi-Agent Research System, two credible market reports give conflicting 2026 EV adoption forecasts (18% vs. 29%). Furthermore, during synthesis, exact URLs and publication dates are routinely dropped. Which architectural design solves both provenance loss and conflicting sources?",
      "options": [
        "Average the two numbers to 23.5% and omit both citations to keep the report concise",
        "Drop any claim that is not corroborated by at least three identical sources",
        "Require subagents to output structured claim-source mappings (claim, source URL, excerpt, publication/collection date) and instruct synthesis to preserve them while explicitly distinguishing well-established vs. contested findings with methodological context",
        "Ask the synthesis agent to convert qualitative uncertainty into synthetic 0.0–1.0 probability scores"
      ],
      "correct": [
        2
      ],
      "explanation": "Task Statement 5.6 requires structured claim-source mappings (including publication/collection dates) preserved through synthesis, and explicitly surfacing contested findings with their source characterization rather than silently averaging, dropping conflicts, or inventing fake precision.",
      "task": "5.6"
    },
    {
      "id": 120,
      "domain": 5,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "In a 4-subagent research workflow, the Patent Analysis subagent fails due to an upstream API timeout (`isError: true`). Instead of reporting the gap, the coordinator silently omits patent data and presents the final executive briefing as a complete market assessment. What reliability improvement should you implement?",
      "options": [
        "Propagate structured partial-failure status from the subagent to the coordinator and require the final synthesis to explicitly disclose coverage gaps and failed data sources",
        "Have the coordinator fabricate plausible patent trends based on its pretraining knowledge",
        "Crash the entire application and discard the successful financial, web, and news subagent outputs",
        "Hide the error inside a PostToolUse hook so the coordinator never sees `isError: true`"
      ],
      "correct": [
        0
      ],
      "explanation": "Task Statement 5.3 covers multi-agent error propagation and coverage gaps. Silent omission misleads decision-makers, while crashing throws away valid partial work. Structured error propagation lets the coordinator retry transiently or deliver partial results with explicit disclosure of what could not be verified.",
      "task": "5.3"
    }
  ],
  "set3": [
    {
      "id": 121,
      "domain": 1,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "In the Claude Agent SDK, what happens when the model responds with `stop_reason: \"tool_use\"` during an agentic loop?",
      "options": [
        "The loop terminates immediately and returns the raw tool call block to the end user",
        "The host runtime executes the requested tool(s), appends the `tool_result` block to the conversation history, and invokes Claude again",
        "The SDK automatically switches `tool_choice` to `none` on the subsequent turn to prevent infinite loops",
        "The model pauses execution until a human operator manually approves the API response payload"
      ],
      "correct": [
        1
      ],
      "explanation": "In an agentic control loop, `stop_reason: \"tool_use\"` signals that Claude needs external tool execution before continuing. The runtime executes the requested tool(s), appends a `tool_result` message to conversation history, and sends the updated context back to Claude until `stop_reason: \"end_turn\"` or a stop condition is reached."
    },
    {
      "id": 122,
      "domain": 1,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Which scenario is BEST suited for a deterministic traditional workflow rather than an autonomous agentic architecture?",
      "options": [
        "Investigating an open-ended customer billing discrepancy across multiple internal APIs",
        "Triaging incoming support tickets whose required resolution path depends on dynamic account state",
        "A fixed 3-step nightly ETL pipeline that extracts CSV rows, validates schema types, and loads them into a warehouse",
        "Synthesizing competitive research across varying numbers of external web sources"
      ],
      "correct": [
        2
      ],
      "explanation": "When every step, branch, and output format is fixed and known in advance—such as a deterministic 3-step ETL pipeline—traditional code provides lower latency, zero token cost, and 100% predictability without agentic overhead."
    },
    {
      "id": 123,
      "domain": 1,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "In a Coordinator-Subagent architecture, how does a newly spawned subagent receive context about its assigned subtask?",
      "options": [
        "It automatically inherits the coordinator's entire conversation history and system prompt",
        "It reads the coordinator's private in-memory variables directly without explicit input",
        "It starts with an isolated context window and receives only the explicit prompt and handoff payload passed during invocation",
        "It shares a single mutable message array with all sibling subagents running in parallel"
      ],
      "correct": [
        2
      ],
      "explanation": "Subagents operate with isolated context windows to prevent context pollution and token bloat. Because they do not inherit parent conversation history automatically, the coordinator must pass complete, explicit instructions and required findings in the handoff prompt."
    },
    {
      "id": 124,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A customer support agent occasionally calls `issue_account_credit` before verifying the caller's identity with `verify_customer_pin`, even though the system prompt states 'ALWAYS verify PIN before issuing any credit.' What architectural change guarantees compliance?",
      "options": [
        "Move the verification rule to the top of the system prompt wrapped in `<critical_rules>` XML tags",
        "Implement a `PreToolUse` hook (or prerequisite gate) that blocks `issue_account_credit` unless session state confirms `verify_customer_pin` has succeeded",
        "Add five few-shot examples demonstrating `verify_customer_pin` followed by `issue_account_credit`",
        "Set `temperature: 0` so the model deterministically follows all system prompt instructions"
      ],
      "correct": [
        1
      ],
      "explanation": "System prompts and few-shot examples are advisory—they reduce error rates but cannot guarantee 100% compliance. A `PreToolUse` hook or programmatic prerequisite gate enforces deterministic compliance at the execution layer regardless of model behavior."
    },
    {
      "id": 125,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A coordinator agent needs to gather independent market reports from four regional databases (North America, EMEA, APAC, LATAM) before synthesizing a global summary. How should the coordinator invoke the regional research subagents for lowest latency?",
      "options": [
        "Spawn one subagent at a time sequentially and summarize after each turn",
        "Emit four separate `Task` tool calls within a single assistant response turn so the runtime executes them in parallel",
        "Use session forking to duplicate the coordinator four times and merge their git branches",
        "Instruct a single subagent to query all four databases sequentially inside one long context window"
      ],
      "correct": [
        1
      ],
      "explanation": "When subtasks are independent, emitting multiple `Task` tool calls in a single assistant turn enables parallel subagent execution, drastically reducing end-to-end latency while keeping each subagent's context isolated."
    },
    {
      "id": 126,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An agent integrates three external CRM tools that return phone numbers in inconsistent formats (`(415) 555-0199`, `415.555.0199`, and `+1-415-555-0199`), causing downstream lookup failures. Where should phone number normalization to E.164 format (`+14155550199`) be implemented?",
      "options": [
        "In a `PostToolUse` hook that intercepts CRM tool outputs and normalizes phone fields before they enter conversation history",
        "In a `CLAUDE.md` rule instructing Claude to mentally reformat phone numbers before calling the next tool",
        "By lowering `max_tokens` to force concise tool arguments",
        "By configuring `tool_choice: \"any\"` on every turn of the loop"
      ],
      "correct": [
        0
      ],
      "explanation": "`PostToolUse` hooks intercept tool results immediately after execution and before the model sees them, making them ideal for deterministic data normalization without wasting tokens or relying on probabilistic model formatting."
    },
    {
      "id": 127,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "During a multi-turn research task, an agent encounters a dead end after pursuing a hypothesis for 8 tool calls and polluting its context window with irrelevant logs. You want to backtrack to the checkpoint right before that hypothesis and test an alternative approach without losing prior valid discoveries. Which mechanism applies?",
      "options": [
        "Run `/clear` to wipe the entire session and restart from scratch",
        "Use session forking (`fork_session`) from the earlier checkpoint state to explore the alternative branch independently",
        "Set `stop_reason` manually to `max_tokens` to truncate the recent turns",
        "Disable `allowedTools` on the current session until the model summarizes its mistakes"
      ],
      "correct": [
        1
      ],
      "explanation": "Session forking creates an independent branch from a specific session state/checkpoint, allowing you to explore an alternative path cleanly without the failed hypothesis polluting the context."
    },
    {
      "id": 128,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An engineering team decomposes a codebase security audit by spawning 18 separate subagents—one per individual source file—to check for SQL injection. What anti-pattern does this illustrate?",
      "options": [
        "Missing prerequisite gate enforcement",
        "Overly narrow task decomposition where coordination and context-handoff overhead outweighs any parallelism benefit",
        "Context retention bias from self-reviewing in the same session",
        "Unbounded recursive loop without a `max_turns` guard"
      ],
      "correct": [
        1
      ],
      "explanation": "Decomposing tasks too finely (such as one subagent per small file) creates excessive token duplication, latency, and synthesis overhead, while also preventing subagents from seeing cross-file data flows."
    },
    {
      "id": 129,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A production order-fulfillment agent occasionally exits its loop prematurely and tells the user 'Your replacement order has been shipped,' even though `create_shipment` was never called because `inventory_check` returned a soft warning and Claude responded with plain text (`stop_reason: \"end_turn\"`). How should the control loop prevent premature termination?",
      "options": [
        "Replace `stop_reason` checks with a regex scan looking for the word 'shipped' in the assistant message",
        "Implement an explicit programmatic stop condition in the control loop that verifies required post-conditions (e.g., shipment ID recorded in session state or explicit escalation flag set) before accepting `end_turn`",
        "Force `tool_choice: \"any\"` on every turn including the final response turn",
        "Increase the system prompt length with stronger warnings against lying to customers"
      ],
      "correct": [
        1
      ],
      "explanation": "Relying solely on `stop_reason === \"end_turn\"` allows the model to exit early whenever it generates text. A robust control loop pairs `stop_reason` inspection with programmatic stop conditions (verifying required state transitions or explicit escalation) before terminating."
    },
    {
      "id": 130,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A multi-agent due-diligence system uses a Coordinator that delegates to a Financial Subagent and a Legal Subagent. In production, the Legal Subagent frequently misses regulatory risks tied to recent acquisitions uncovered by the Financial Subagent. What is the root cause and proper architectural fix?",
      "options": [
        "Subagents share memory implicitly, so the Legal Subagent is overwriting Financial data; add a mutex lock",
        "Subagents have isolated contexts and cannot see sibling outputs; run Financial analysis first (or pass its structured findings explicitly in the Legal Subagent's handoff prompt)",
        "The Coordinator's `allowedTools` list is blocking the Legal Subagent from reading the Coordinator's message history",
        "Use `PreToolUse` hooks to copy the Financial Subagent's raw tool logs into the Legal Subagent's system prompt"
      ],
      "correct": [
        1
      ],
      "explanation": "Because subagents do not inherit sibling or parent context automatically, tasks with sequential dependencies must be ordered so upstream findings are explicitly passed in the downstream subagent's handoff payload."
    },
    {
      "id": 131,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "You are configuring `PreToolUse` hook matchers in the Claude Agent SDK to audit all database write operations across multiple MCP servers (`mcp__postgres__insert_row`, `mcp__postgres__update_row`, `mcp__analytics__insert_event`) without intercepting read queries (`mcp__postgres__select_rows`). Which hook matcher design follows best practices?",
      "options": [
        "Use a wildcard matcher `*` and inspect the LLM's chain-of-thought reasoning to guess if a write occurred",
        "Configure targeted regex/pattern hook matchers matching write tool names (e.g., `mcp__.*__(insert|update|delete).*`) to deterministically intercept only mutating tool calls",
        "Attach a `PostToolUse` hook to `select_rows` to roll back unauthorized writes after they commit",
        "Document the write-auditing requirement in `./CLAUDE.md` so Claude logs writes voluntarily"
      ],
      "correct": [
        1
      ],
      "explanation": "Hook matchers support targeted pattern matching against tool names, ensuring `PreToolUse` hooks execute deterministically before mutating operations without adding latency to read-only calls."
    },
    {
      "id": 132,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A long-running migration agent operates across 60+ turns and periodically loses track of which microservices have already been migrated and which failed validation. Which state management pattern solves this reliably?",
      "options": [
        "Maintain a structured external scratchpad file (or state manifest) updated after each phase, and re-read it after context compaction or session resumption",
        "Set `temperature: 0.9` so the model recalls earlier conversation turns more creatively",
        "Rely exclusively on automatic progressive summarization of chat history",
        "Spawn a new subagent on every single turn without passing any state"
      ],
      "correct": [
        0
      ],
      "explanation": "Externalizing durable state to a structured scratchpad or coordinator manifest prevents critical progress details from being lost during progressive summarization or long context windows."
    },
    {
      "id": 133,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "An automated architecture-review coordinator spawns a critic subagent to iteratively refine a system design until all security criteria pass. During testing, two flawed designs enter a 25-round critique-and-revise loop without converging, exhausting token budgets. Which two controls should the coordinator enforce?",
      "options": [
        "A maximum iteration/turn cap (`max_turns` / loop counter) and structured rubric pass/fail criteria with a fallback escalation path when convergence fails",
        "Switching from `tool_choice: \"auto\"` to `tool_choice: \"none\"` and removing the critic subagent's instructions",
        "Running `/compact` after every critique turn and increasing `max_tokens` to 64,000",
        "Forking the session on every revision and averaging the outputs"
      ],
      "correct": [
        0
      ],
      "explanation": "Iterative refinement loops require explicit termination bounds (maximum iteration limits) and clear, objective exit criteria with escalation handling so non-converging loops cannot run indefinitely."
    },
    {
      "id": 134,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "When building a multi-agent workflow with the Claude Agent SDK, what is the primary responsibility of the Coordinator agent in a hub-and-spoke topology?",
      "options": [
        "Executing all low-level file reads, bash commands, and database queries directly while subagents only format text",
        "Decomposing the user goal, routing focused subtasks with explicit context to specialized subagents, tracking overall state, and synthesizing final outputs",
        "Sharing its API keys and raw environment variables with every subagent process",
        "Eliminating the need for structured tool schemas by passing natural language between subagents"
      ],
      "correct": [
        1
      ],
      "explanation": "In a hub-and-spoke Coordinator-Subagent architecture, the coordinator acts as the central orchestrator—handling task decomposition, targeted delegation, state tracking, and synthesis—while subagents execute isolated, specialized work."
    },
    {
      "id": 135,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A healthcare triage agent must collect patient symptoms, check contraindications, and—only if red-flag symptoms exist—invoke `dispatch_urgent_nurse`. To prevent prompt injection from untrusted patient text from triggering `dispatch_urgent_nurse` prematurely or skipping triage steps, which combination of controls is strongest?",
      "options": [
        "XML-delimit patient input in the prompt and add a `CLAUDE.md` reminder",
        "Enforce a programmatic state machine via a `PreToolUse` hook that blocks `dispatch_urgent_nurse` until `record_symptoms` and `check_contraindications` have completed in session state",
        "Set `tool_choice: {\"type\": \"tool\", \"name\": \"dispatch_urgent_nurse\"}` on the first turn",
        "Use the Message Batches API for real-time patient triage"
      ],
      "correct": [
        1
      ],
      "explanation": "Combining untrusted input delimiting with a programmatic `PreToolUse` prerequisite gate guarantees that `dispatch_urgent_nurse` cannot be invoked out of sequence, even if adversarial input attempts to override prompt instructions."
    },
    {
      "id": 136,
      "domain": 1,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "What happens when an agentic loop hits the configured `max_turns` limit before the model emits `stop_reason: \"end_turn\"`?",
      "options": [
        "The SDK automatically doubles `max_turns` and continues executing silently",
        "The loop halts execution and returns control to the caller with a partial/incomplete status so the application can handle escalation or resumption",
        "The model automatically deletes all tool calls made during the session",
        "The API converts the session into a Message Batch job"
      ],
      "correct": [
        1
      ],
      "explanation": "`max_turns` is a deterministic safety guardrail that terminates the agentic loop when reached, allowing the host application to surface partial progress, resume the session, or escalate to a human."
    },
    {
      "id": 137,
      "domain": 2,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "In the Model Context Protocol (MCP), which primitive is designed to expose read-only contextual data (such as database schemas, API documentation, or file catalogs) to the client without executing side-effect actions?",
      "options": [
        "Tools",
        "Resources",
        "Prompts",
        "Sampling hooks"
      ],
      "correct": [
        1
      ],
      "explanation": "MCP defines three core primitives: Tools (model-invoked callable functions), Resources (application- or user-controlled read-only data/context), and Prompts (reusable prompt templates/slash commands)."
    },
    {
      "id": 138,
      "domain": 2,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Where should a team store MCP server configurations so that every developer who clones the repository automatically gets the shared project MCP servers, while keeping API tokens out of Git?",
      "options": [
        "In `~/.claude.json` with hardcoded API tokens",
        "In a committed `.mcp.json` file at the project root using environment variable expansion (e.g., `${API_KEY}`)",
        "Inside `.claude/rules/mcp.md` using YAML frontmatter",
        "In `~/.claude/CLAUDE.md` under a `# Secrets` heading"
      ],
      "correct": [
        1
      ],
      "explanation": "Project-level MCP servers are configured in `.mcp.json` at the repository root and checked into version control, using `${ENV_VAR}` syntax to resolve sensitive credentials from each developer's local environment."
    },
    {
      "id": 139,
      "domain": 2,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Which built-in Claude Code tool is specifically optimized for searching file contents across a codebase using regular expressions?",
      "options": [
        "Glob",
        "Read",
        "Grep",
        "Edit"
      ],
      "correct": [
        2
      ],
      "explanation": "`Grep` searches file contents using regex patterns, whereas `Glob` matches file paths/names by wildcard patterns, `Read` reads full/partial file contents, and `Edit` applies targeted replacements."
    },
    {
      "id": 140,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An agent has two tools: `get_user_profile` and `fetch_customer_record`. Both have one-sentence descriptions ('Retrieves user details from the system'), causing Claude to call the wrong tool 35% of the time. What is the most proportionate, effective first fix?",
      "options": [
        "Build a separate ML intent-classifier microservice to pre-route tool calls before calling Claude",
        "Rewrite both tool descriptions to clearly define each tool's purpose, authoritative data source, expected input formats, and explicit boundaries for when NOT to use it",
        "Merge both tools into a single polymorphic tool with 25 optional parameters",
        "Set `tool_choice: \"any\"` so the model is forced to pick one immediately"
      ],
      "correct": [
        1
      ],
      "explanation": "Claude selects tools primarily based on their descriptions and parameter schemas. Expanding ambiguous descriptions with clear scope, input expectations, and negative boundaries directly resolves misrouting without overengineering."
    },
    {
      "id": 141,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "When an MCP tool queries an external customer database for `customer_id: \"cust_9941\"` and finds zero matching rows, how should the MCP server respond?",
      "options": [
        "Return a JSON-RPC protocol error (`-32602 Invalid params`)",
        "Return a normal tool result (`isError: false`) containing an explicit structured empty payload (e.g., `{\"found\": false, \"records\": []}`)",
        "Return `isError: true` with `\"RETRYABLE_TRANSIENT_FAILURE\"` so Claude retries 5 times",
        "Throw an unhandled exception that terminates the MCP server process"
      ],
      "correct": [
        1
      ],
      "explanation": "A query that executes properly and finds zero matching records is a valid empty outcome (`isError: false`), not a tool or protocol failure. Marking it as an error causes unnecessary retries or false escalation."
    },
    {
      "id": 142,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An MCP tool encounters three distinct failure scenarios during operation:\n1. The caller passes a string `'abc'` for an integer `limit` parameter.\n2. The downstream Stripe API returns HTTP `503 Service Unavailable`.\n3. The downstream Stripe API returns HTTP `403 Forbidden` (revoked API key).\n\nHow should the MCP server report these outcomes?",
      "options": [
        "All three as JSON-RPC protocol errors",
        "Scenario 1 as a JSON-RPC protocol error (`-32602`); Scenarios 2 and 3 as tool results with `isError: true` and structured metadata (`error_category`, `is_retryable`) distinguishing transient vs. auth failures",
        "All three as `isError: false` with empty strings so the agent stays calm",
        "Scenario 1 as `isError: false`; Scenarios 2 and 3 as JSON-RPC protocol errors"
      ],
      "correct": [
        1
      ],
      "explanation": "Malformed protocol/parameter requests are JSON-RPC protocol errors, whereas external service outcomes are tool results with `isError: true` and structured error details indicating whether the agent can retry (transient 503) or must escalate (403 auth failure)."
    },
    {
      "id": 143,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A `search_tickets` MCP tool currently returns full 40-field JSON objects for up to 50 tickets per call, consuming 18,000 tokens per invocation and rapidly degrading context quality. How should you optimize this tool?",
      "options": [
        "Keep the 40 fields but ask Claude in the system prompt to ignore 35 of them",
        "Transform the tool output to return only concise, high-signal summary fields (`ticket_id`, `status`, `subject`, `updated_at`) and provide a separate `get_ticket_details(ticket_id)` tool for on-demand deep inspection",
        "Set `isError: true` whenever more than 5 tickets match the query",
        "Switch the MCP transport from stdio to HTTP/SSE to compress the tokens"
      ],
      "correct": [
        1
      ],
      "explanation": "Verbose tool results bloat conversation history and accelerate context rot. Returning concise summary records from search tools and offering a targeted detail-lookup tool preserves token budget while maintaining full drill-down capability."
    },
    {
      "id": 144,
      "domain": 2,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "You are designing a multi-agent CI/CD system with three roles: a `CodebaseExplorer` subagent, a `TestRunner` subagent, and a `ReleaseDeployer` subagent. How should `allowedTools` be configured across these subagents?",
      "options": [
        "Grant all tools (`Read`, `Write`, `Edit`, `Bash`, `mcp__deploy__*`) to every subagent so none ever gets blocked",
        "Apply the Principle of Least Privilege: give `CodebaseExplorer` only `Read`, `Grep`, and `Glob`; give `TestRunner` `Read` and scoped `Bash`; restrict `mcp__deploy__*` exclusively to `ReleaseDeployer`",
        "Configure `allowedTools` only on the Coordinator, because subagents automatically inherit exact tool restrictions from their parent",
        "Use `tool_choice: \"none\"` on `CodebaseExplorer` so it can still read files without calling tools"
      ],
      "correct": [
        1
      ],
      "explanation": "Scoping `allowedTools` per subagent role enforces least privilege, reduces tool-selection confusion by shrinking each agent's action space, and prevents read-only or testing agents from invoking destructive deployment tools."
    },
    {
      "id": 145,
      "domain": 2,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A Claude Code agent needs to update a 1,200-line configuration file, but the `Edit` tool fails twice because the target block has subtle whitespace mismatches and duplicate lines. What is the recommended built-in tool fallback pattern?",
      "options": [
        "Use `Glob` to rename the file and create an empty replacement",
        "Use `Read` to inspect the full target file contents accurately, then use `Write` to write the complete updated file cleanly",
        "Run `Grep` repeatedly until `Edit` accepts the partial string",
        "Switch to `tool_choice: \"none\"` and ask the user to edit the file manually"
      ],
      "correct": [
        1
      ],
      "explanation": "The Read -> Write fallback pattern resolves `Edit` match failures cleanly: reading the full file ensures exact context and formatting before `Write` replaces the file deterministically."
    },
    {
      "id": 146,
      "domain": 2,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "An enterprise assistant connects to 65 specialized MCP tools across 8 servers, causing tool definitions alone to consume 32,000 tokens and dropping tool selection accuracy to 61%. Which architectural pattern addresses both token bloat and selection accuracy?",
      "options": [
        "Paste all 65 tool schemas into `CLAUDE.md` as well as the API `tools` array for reinforcement",
        "Expose an MCP resource catalog / on-demand tool discovery mechanism (`ToolSearch` / deferred tool loading) so the agent loads only relevant tool schemas dynamically when needed",
        "Combine all 65 tools into a single `execute_anything` tool taking a raw JSON string",
        "Force `tool_choice: \"any\"` on every turn so the model picks faster"
      ],
      "correct": [
        1
      ],
      "explanation": "Loading dozens of tool schemas upfront bloats the context window and degrades selection accuracy. Using an MCP resource catalog or on-demand `ToolSearch` lets Claude discover and load only the subset of tools relevant to the active task."
    },
    {
      "id": 147,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "In the Claude API, what is the exact behavioral difference between `tool_choice: {\"type\": \"any\"}` and `tool_choice: {\"type\": \"tool\", \"name\": \"extract_invoice\"}`?",
      "options": [
        "`any` allows Claude to respond with plain text if no tool fits; `tool` forces a tool call",
        "`any` forces Claude to invoke at least one tool from the provided `tools` list (model chooses which); `tool` forces Claude to invoke specifically `extract_invoice`",
        "`any` disables parallel tool calls; `tool` enables parallel tool calls across all tools",
        "Both allow plain-text responses, but `tool` prioritizes `extract_invoice` in the system prompt"
      ],
      "correct": [
        1
      ],
      "explanation": "`tool_choice: \"any\"` guarantees the model will call one (or more) of the supplied tools rather than replying with plain text, whereas `tool_choice: {\"type\": \"tool\", \"name\": \"...\"}` forces the exact named tool."
    },
    {
      "id": 148,
      "domain": 3,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Which command in an interactive Claude Code session displays all currently loaded `CLAUDE.md` files, path-scoped rules, and active instruction hierarchy layers for troubleshooting?",
      "options": [
        "`/compact`",
        "`/memory`",
        "`/clear`",
        "`/status`"
      ],
      "correct": [
        1
      ],
      "explanation": "The `/memory` diagnostic command inspects the active memory/configuration hierarchy in a Claude Code session, showing which `CLAUDE.md` and rule files are loaded."
    },
    {
      "id": 149,
      "domain": 3,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "You want to create a reusable team slash command `/deploy-staging` that anyone in your repository can invoke in Claude Code. Where should you place the Markdown prompt file?",
      "options": [
        "`~/.claude/commands/deploy-staging.md`",
        "`.claude/commands/deploy-staging.md` inside the repository",
        "`.claude/rules/deploy-staging.md`",
        "`./CLAUDE.md` under `## Commands`"
      ],
      "correct": [
        1
      ],
      "explanation": "Project-scoped custom slash commands live in `.claude/commands/<command-name>.md` and can be committed to Git so the entire team shares them, whereas `~/.claude/commands/` is user-scoped."
    },
    {
      "id": 150,
      "domain": 3,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Which CLI flag runs Claude Code in non-interactive headless mode (suitable for CI/CD pipelines) and prints the final response to stdout without waiting for interactive user input?",
      "options": [
        "`claude --plan`",
        "`claude -p` (or `--print`)",
        "`claude --resume`",
        "`claude --fork-session`"
      ],
      "correct": [
        1
      ],
      "explanation": "The `-p` / `--print` flag runs Claude Code non-interactively, executing the prompt and outputting the result directly to stdout for automation and CI/CD pipelines."
    },
    {
      "id": 151,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A monorepo contains Python backend code (`services/api/**/*.py`), React frontend code (`apps/web/**/*.tsx`), and Terraform infrastructure (`infra/**/*.tf`). Putting all language-specific style rules into the root `CLAUDE.md` bloats every session's context with irrelevant instructions. What is the best way to organize these conventions?",
      "options": [
        "Move all conventions into `~/.claude/CLAUDE.md` on each developer's laptop",
        "Create modular rule files in `.claude/rules/` with YAML frontmatter `paths:` glob patterns (e.g., `paths: [\"infra/**/*.tf\"]`) so rules load conditionally only when matching files are touched",
        "Delete all convention docs and rely on `PostToolUse` hooks to rewrite code syntax",
        "Require developers to pass `@infra/rules.md` manually on every prompt"
      ],
      "correct": [
        1
      ],
      "explanation": "Path-scoped rules in `.claude/rules/` with YAML `paths:` frontmatter load conditionally only when Claude works with files matching those glob patterns, keeping context clean across diverse monorepo directories."
    },
    {
      "id": 152,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "Your organization maintains a shared security baseline (`docs/security-standards.md`) and API style guide (`docs/api-conventions.md`). You want `CLAUDE.md` to stay concise while automatically incorporating both documents without duplicating their text. How should you configure `CLAUDE.md`?",
      "options": [
        "Use `@docs/security-standards.md` and `@docs/api-conventions.md` import directives inside `CLAUDE.md`",
        "Add symbolic links inside `.claude/commands/`",
        "Set `CLAUDE_IMPORT_DOCS=true` in `.mcp.json`",
        "Wrap the file paths in `<tool_use>` tags inside `settings.json`"
      ],
      "correct": [
        0
      ],
      "explanation": "`CLAUDE.md` supports `@path/to/file` import syntax to pull in shared documentation modularly while maintaining a single source of truth."
    },
    {
      "id": 153,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A senior engineer needs to refactor a core authentication middleware used across 22 microservices, where the blast radius and migration order are uncertain. Which Claude Code workflow mode should they use BEFORE allowing file edits?",
      "options": [
        "Direct execution mode with `--dangerously-skip-permissions`",
        "Plan Mode, so Claude inspects dependencies, maps impacted files, and proposes a phased migration plan for approval without modifying files",
        "Run `/compact` immediately before typing the prompt",
        "Execute `claude -p` in a background cron job"
      ],
      "correct": [
        1
      ],
      "explanation": "Plan Mode restricts Claude to read-only exploration and architectural planning, letting engineers review and refine the approach before any file modifications occur on high-impact changes."
    },
    {
      "id": 154,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A team added the rule 'Never run `rm -rf` or drop database tables' to their root `CLAUDE.md`, but during a cleanup task Claude Code still attempted to execute `rm -rf ./build-cache`. What is the most reliable way to enforce a hard block on destructive shell commands?",
      "options": [
        "Capitalize the warning in `CLAUDE.md` and repeat it three times",
        "Configure `permissions.deny` rules in `.claude/settings.json` (and/or a `PreToolUse` hook on `Bash`) to deterministically block prohibited commands",
        "Move the rule from root `CLAUDE.md` to `~/.claude/CLAUDE.md`",
        "Use `@imports` to reference the rule from a separate file"
      ],
      "correct": [
        1
      ],
      "explanation": "`CLAUDE.md` instructions are advisory guidance. Hard security boundaries require deterministic controls such as `permissions.deny` in `.claude/settings.json` or `PreToolUse` hooks."
    },
    {
      "id": 155,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "You are building a custom Claude Code Skill in `.claude/skills/security-audit/SKILL.md` that performs a deep, multi-file vulnerability scan and should NOT pollute the user's active feature-development conversation context. Which YAML frontmatter setting in `SKILL.md` achieves this?",
      "options": [
        "`context: fork`",
        "`scope: global`",
        "`mode: append`",
        "`cache: ephemeral`"
      ],
      "correct": [
        0
      ],
      "explanation": "Setting `context: fork` in `SKILL.md` frontmatter executes the skill in an isolated forked subagent context so verbose file reads and analysis do not bloat the main session."
    },
    {
      "id": 156,
      "domain": 3,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "Your GitHub Actions CI pipeline runs Claude Code on every pull request to output structured review findings that a downstream script parses into GitHub PR review comments. Which CLI invocation pattern is best suited for this?",
      "options": [
        "`claude \"Review this PR\" > review.txt`",
        "`claude -p \"Review this PR\" --output-format json --json-schema '<schema>' --max-turns 10 --max-budget-usd 2.00`",
        "`claude --resume pr-review --plan`",
        "`claude -p \"Review this PR\" --append-system-prompt \"Use markdown\"`"
      ],
      "correct": [
        1
      ],
      "explanation": "In CI/CD, `-p` runs non-interactively, `--output-format json` with `--json-schema` guarantees machine-parseable structured output, and `--max-turns` / `--max-budget-usd` cap runaway execution and spend."
    },
    {
      "id": 157,
      "domain": 3,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "An automated PR review workflow uses a single Claude Code instance to both generate a feature implementation and immediately review its own code in the same session. Quality audits show it misses subtle edge-case bugs in its own logic. What pattern fixes this?",
      "options": [
        "Run `/compact` right after code generation and ask the same session to review again",
        "Invoke a separate, independent Claude Code instance (`claude -p`) with fresh context and explicit review criteria so it evaluates the diff without context retention bias",
        "Use `--append-system-prompt` to tell the original session to pretend it is a different engineer",
        "Increase `max_tokens` on the original generation turn"
      ],
      "correct": [
        1
      ],
      "explanation": "A model reviewing its own work in the same session suffers from context retention bias (anchoring on its earlier rationale). Spawning an independent Claude instance with clean context yields objective, higher-recall reviews."
    },
    {
      "id": 158,
      "domain": 3,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "In a large TypeScript codebase, you need to find every call site of a legacy `chargeCustomer()` function, including places where modules re-exported or aliased it under different local names. What is the most effective exploration strategy in Claude Code?",
      "options": [
        "Run a single `Glob` search for `*charge*` filenames",
        "Use `Grep` to trace both direct calls (`chargeCustomer(`) and import/re-export aliases across modules, delegating broad file-tree inspection to an `Explore` subagent to protect main context",
        "Read every `.ts` file sequentially in the main session until context fills up",
        "Run `Bash` with `rm` to test which files fail to compile"
      ],
      "correct": [
        1
      ],
      "explanation": "Tracing aliased functions requires searching both symbol definitions/imports and call sites with `Grep`, while delegating multi-file exploration to an `Explore` subagent prevents raw file contents from exhausting the main context window."
    },
    {
      "id": 159,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "When automating Claude Code in CI/CD with `claude -p`, what is the difference between `--system-prompt` and `--append-system-prompt`?",
      "options": [
        "`--system-prompt` replaces Claude Code's entire default system prompt (losing built-in tool/workflow instructions), whereas `--append-system-prompt` preserves the default system prompt and appends custom instructions",
        "`--system-prompt` only works in interactive mode, whereas `--append-system-prompt` only works with `-p`",
        "`--append-system-prompt` overwrites `CLAUDE.md`, whereas `--system-prompt` merges with it",
        "They are identical aliases"
      ],
      "correct": [
        0
      ],
      "explanation": "`--system-prompt` completely replaces the default Claude Code system prompt, while `--append-system-prompt` safely adds project- or pipeline-specific guidance on top of Claude Code's built-in instructions."
    },
    {
      "id": 160,
      "domain": 4,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "An extraction pipeline asks Claude to output JSON in plain text (`\"Respond ONLY with valid JSON\"`), and 3% of responses fail `json.loads()` due to markdown code fences or conversational preambles. What is the most reliable architectural fix?",
      "options": [
        "Add `\"Do NOT wrap in backticks\"` in all caps at the end of the prompt",
        "Define a tool with a strict JSON Schema (`input_schema`) and force structured output via `tool_use` (or native JSON schema structured outputs)",
        "Increase `temperature` to `0.7` to improve formatting diversity",
        "Use the Message Batches API because batch responses automatically strip markdown"
      ],
      "correct": [
        1
      ],
      "explanation": "Schema-constrained `tool_use` (and structured output mode) enforces JSON syntax and schema adherence at the decoding/API level, eliminating markdown fences and structural drift."
    },
    {
      "id": 161,
      "domain": 4,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "When extracting fields from scanned receipts where some fields (such as `tip_amount` or `tax_id`) may legitimately be absent from the source document, how should you design the JSON Schema to prevent Claude from hallucinating values?",
      "options": [
        "Mark all fields as required non-nullable strings so Claude always provides an estimate",
        "Make absent-prone fields nullable (e.g., `[\"number\", \"null\"]` or optional) and instruct Claude to return `null` when the value is not explicitly present in the document",
        "Use an `enum` containing `[\"0.00\", \"N/A\", \"UNKNOWN\"]` for numeric currency fields",
        "Omit those fields from the schema entirely and parse them via regex later"
      ],
      "correct": [
        1
      ],
      "explanation": "Forcing non-nullable required fields pressures the model to guess or fabricate missing data. Nullable/optional fields paired with explicit instructions to emit `null` when absent significantly reduce hallucinations."
    },
    {
      "id": 162,
      "domain": 4,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Which statement accurately describes a key characteristic and limitation of the Anthropic Message Batches API?",
      "options": [
        "It provides 50% cost savings with a processing window of up to 24 hours, uses `custom_id` for correlation, and does NOT support synchronous multi-turn tool-calling loops",
        "It guarantees sub-second latency for interactive user chat at double the standard token price",
        "It automatically retries failed items indefinitely until 100% succeed",
        "It requires all requests in a batch to share the exact same `custom_id`"
      ],
      "correct": [
        0
      ],
      "explanation": "The Message Batches API reduces token costs by 50% for asynchronous workloads (up to 24-hour turnaround), correlates outputs via unique `custom_id` values, and processes single-turn requests rather than interactive multi-turn tool loops."
    },
    {
      "id": 163,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A contract-extraction schema classifies termination clauses into a fixed `enum`: `[\"for_cause\", \"for_convenience\", \"mutual_agreement\"]`. When Claude encounters a contract with an unusual automatic-expiration clause, it forces it into `\"for_cause\"` because no fallback exists. How should you redesign the schema?",
      "options": [
        "Change the field to an unconstrained free-text `string` with no enum at all",
        "Add an `\"other\"` value to the `enum` alongside an optional `termination_type_detail` string field for edge cases",
        "Set `tool_choice: \"none\"` whenever an unusual clause appears",
        "Remove `termination_type` from the `required` array and reject the document"
      ],
      "correct": [
        1
      ],
      "explanation": "The `\"other\"` + detail string pattern preserves clean enum aggregation for standard categories while giving the model a safe escape hatch for novel edge cases instead of misclassifying them."
    },
    {
      "id": 164,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An invoice extraction system uses strict JSON Schema `tool_use` so 100% of outputs parse cleanly, yet 7% fail downstream business validation because `subtotal + tax_amount != total_amount` or `due_date < invoice_date`. What type of error is this and how should you resolve it?",
      "options": [
        "A JSON syntax error; enable `strict: true` on the tool schema",
        "A semantic validation error; run post-extraction validation (e.g., Pydantic model validators) and feed the specific discrepancy back to Claude in a bounded retry loop",
        "A protocol error; switch from `tool_choice: \"tool\"` to `tool_choice: \"auto\"`",
        "A context overflow error; enable prompt caching on the user message"
      ],
      "correct": [
        1
      ],
      "explanation": "JSON Schema validates structure and types, not cross-field arithmetic or business logic (semantic errors). Running deterministic validators (such as Pydantic) and feeding specific validation error messages back to Claude with a max retry limit resolves semantic discrepancies."
    },
    {
      "id": 165,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A content-moderation prompt says: 'Flag comments that are toxic, rude, or inappropriate.' Reviewers complain that different runs produce wildly inconsistent flag rates on borderline customer complaints. What is the best way to improve consistency?",
      "options": [
        "Replace vague adjectives with explicit, testable inclusion/exclusion criteria and 3–5 concrete few-shot boundary examples",
        "Add `'Be very careful and accurate'` to the system prompt",
        "Lower `max_tokens` to 20 so the model has less room to overthink",
        "Switch from XML tags to Markdown headers in the prompt"
      ],
      "correct": [
        0
      ],
      "explanation": "General guidance ('toxic, rude, inappropriate') leaves interpretation to the model, causing high variance. Explicit, observable criteria paired with boundary few-shot examples anchor consistent classification."
    },
    {
      "id": 166,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A nightly analytics pipeline processes 80,000 customer product reviews to extract sentiment and feature tags, and results are needed by 7:00 AM the next morning. Which API approach is most cost-effective and appropriate?",
      "options": [
        "Send 80,000 synchronous real-time API calls sequentially",
        "Submit the 80,000 requests via the Message Batches API with unique `custom_id` values to achieve 50% cost savings within the 24-hour SLA",
        "Pack all 80,000 reviews into a single 200K-token prompt",
        "Run 80,000 interactive Claude Code CLI sessions in parallel"
      ],
      "correct": [
        1
      ],
      "explanation": "High-volume, non-real-time workloads with a multi-hour SLA fit the Message Batches API directly, cutting token costs by 50% while tracking each item via `custom_id`."
    },
    {
      "id": 167,
      "domain": 4,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "You implement a validation-retry loop for structured extraction where Pydantic errors are sent back to Claude. In production, a corrupted source PDF causes Claude to fail validation repeatedly until your retry loop hits `max_retries = 3`. What should happen next?",
      "options": [
        "Reset the retry counter to 0 and keep retrying until a valid JSON object is produced",
        "Classify the item as unresolvable after hitting `max_retries`, log the validation errors and `custom_id`, and route the document to a dead-letter / human-review queue",
        "Silently insert default zero values into the production database so the pipeline stays green",
        "Disable Pydantic validation for that document and accept the raw unvalidated output"
      ],
      "correct": [
        1
      ],
      "explanation": "Retry loops must always be bounded (`max_retries`). When an input is genuinely ambiguous or corrupted (unresolvable error), exhausting retries should halt looping and route the record to human review or a dead-letter queue."
    },
    {
      "id": 168,
      "domain": 4,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "When designing an extraction tool schema for complex legal documents, why does placing a `reasoning` or `evidence_quote` field BEFORE the final `classification` field inside the JSON Schema improve extraction accuracy?",
      "options": [
        "Because JSON Schema requires string fields to appear alphabetically before enum fields",
        "Because autoregressive generation populates earlier keys first, allowing the model to extract supporting text and reason through edge cases before committing to the classification value",
        "Because Claude ignores any schema property placed after an `enum` field",
        "Because `evidence_quote` automatically enables Extended Thinking mode"
      ],
      "correct": [
        1
      ],
      "explanation": "In autoregressive decoding, field order in a JSON object determines generation order. Generating an `evidence_quote` or `reasoning` field first gives the model chain-of-thought grounding before selecting the `classification` enum."
    },
    {
      "id": 169,
      "domain": 4,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "You submit a Message Batch of 10,000 requests. Upon completion, 9,850 items have `result.type === \"succeeded\"` and 150 items have `result.type === \"errored\"` due to transient rate/server issues. How should your batch orchestrator process the results?",
      "options": [
        "Resubmit the entire 10,000-item batch from scratch because partial batches are invalid",
        "Persist all 9,850 succeeded results mapped by `custom_id`, filter out only the 150 `custom_id`s with `errored` status, and resubmit just those 150 items in a smaller retry batch",
        "Discard the 150 errored items permanently since batch errors cannot be retried",
        "Switch those 150 items to `tool_choice: \"none\"` and mark them succeeded"
      ],
      "correct": [
        1
      ],
      "explanation": "Batch items execute independently and correlate via `custom_id`. Saving succeeded results immediately and resubmitting only the failed `custom_id` subset avoids duplicating 98.5% of compute cost."
    },
    {
      "id": 170,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "To maximize prompt cache hit rates when running thousands of API requests that share a 12,000-token system prompt, tool definitions, and few-shot examples, how should you structure the request prefix?",
      "options": [
        "Place dynamic per-request timestamps and user IDs at the very top of the system prompt",
        "Keep static content (tools, system instructions, few-shot examples) in an identical byte-for-byte prefix with `cache_control` breakpoints, and place variable per-request data at the end",
        "Randomize the order of tool definitions on each request to prevent overfitting",
        "Send a unique system prompt per user so each user gets a dedicated cache"
      ],
      "correct": [
        1
      ],
      "explanation": "Prompt caching relies on exact prefix matching. Placing static instructions, tool schemas, and examples at the beginning of the prompt—and dynamic inputs at the end—maximizes cache hits across requests."
    },
    {
      "id": 171,
      "domain": 4,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "An automated code-review pipeline processes large pull requests containing 30 modified files across security, database performance, and UI styling. Running one monolithic review prompt misses security vulnerabilities in larger PRs. Which multi-pass design improves recall and precision?",
      "options": [
        "Split the review into focused, single-concern passes (e.g., a dedicated Security pass, a Data/Performance pass, and a Style pass) with explicit severity criteria and inline reasoning per finding",
        "Combine all 30 files into one prompt and ask Claude to output a single boolean `is_safe` flag",
        "Run the exact same monolithic prompt three times at `temperature: 0` and intersect the results",
        "Ask Claude to summarize the PR first and only review the summary"
      ],
      "correct": [
        0
      ],
      "explanation": "Splitting reviews into focused passes prevents attention dilution across competing concerns, improving recall on critical issues like security while keeping structured findings precise."
    },
    {
      "id": 172,
      "domain": 5,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "What is the 'Lost in the Middle' effect in long-context LLM interactions, and how should architects mitigate it when constructing prompts?",
      "options": [
        "Models ignore the first 500 tokens of every prompt; place critical rules at the exact midpoint",
        "Models exhibit lower recall for information buried in the middle of long contexts compared to the beginning and end; place critical instructions, durable case facts, and key findings at the start or end with clear section headers",
        "Models drop every second tool result; duplicate all tool outputs twice",
        "Models lose accuracy only when `temperature` is set to `0`"
      ],
      "correct": [
        1
      ],
      "explanation": "Attention and recall are strongest at the beginning and end of long context windows. Positioning key facts and instructions at the boundaries with clear XML/Markdown headers mitigates middle-context degradation."
    },
    {
      "id": 173,
      "domain": 5,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "In a customer support agent, which condition warrants IMMEDIATE escalation to a human agent rather than attempting further autonomous resolution?",
      "options": [
        "A customer asks for the standard return window policy documented in the knowledge base",
        "A customer explicitly requests a human representative, threatens legal/regulatory action, or encounters a policy exception outside the agent's authorized tool permissions",
        "A database lookup takes 400 milliseconds instead of 100 milliseconds",
        "The customer's message contains minor spelling mistakes"
      ],
      "correct": [
        1
      ],
      "explanation": "Explicit user requests for a human, legal/safety escalations, or requests exceeding authorized policy boundaries require immediate warm escalation with structured context handoff."
    },
    {
      "id": 174,
      "domain": 5,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "During a 35-turn customer support session, your summarization middleware compresses older conversation turns to save tokens. After compaction, the agent forgets the customer's exact order ID (`#ORD-88412`), refund amount (`$142.50`), and promised callback window. How should you prevent this?",
      "options": [
        "Disable all context management and let the session crash when it hits 200K tokens",
        "Maintain a structured, persistent `case_facts` block outside the summarized message history that stores exact identifiers, amounts, dates, and commitments verbatim",
        "Ask the customer to repeat their order ID and refund amount every 5 turns",
        "Use `tool_choice: \"none\"` whenever summarizing history"
      ],
      "correct": [
        1
      ],
      "explanation": "Progressive summarization inevitably smooths over exact numbers, IDs, and commitments. Extracting durable facts into a persistent structured block outside summarized history preserves critical details across compactions."
    },
    {
      "id": 175,
      "domain": 5,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "Your automated document-extraction pipeline outputs a self-rated `confidence` score (`0.0` to `1.0`) from Claude and routes anything below `0.85` to human review. During a quality audit, you discover that invoices with `confidence >= 0.95` still have a 9% error rate on tax exemptions. What practice detects and fixes this 'hidden weakness'?",
      "options": [
        "Raise the threshold blindly to `0.999` so 95% of all invoices go to humans",
        "Perform stratified sampling across confidence buckets (including high-confidence outputs) against a labeled validation set to measure true error rates per field and calibrate thresholds",
        "Ask Claude in the prompt to be more honest about its confidence score",
        "Remove the confidence field because LLMs never make mistakes on high-confidence predictions"
      ],
      "correct": [
        1
      ],
      "explanation": "Model self-rated confidence is often poorly calibrated and can mask systematic errors in high-confidence buckets. Stratified sampling across all confidence tiers against labeled ground truth exposes hidden weaknesses and calibrates routing thresholds."
    },
    {
      "id": 176,
      "domain": 5,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "In a multi-source research pipeline, two subagents return conflicting revenue figures for Acme Corp: Subagent A cites an unverified third-party blog post from 2024 (`$42M`), while Subagent B cites Acme Corp's Q4 2025 SEC Form 10-K filing (`$58.4M`). How should the synthesis agent handle this conflict?",
      "options": [
        "Average the two numbers (`$50.2M`) to present a balanced estimate",
        "Apply a source authority hierarchy and temporal precedence: prioritize the primary authoritative SEC filing (`$58.4M`, Q4 2025), preserve claim-source provenance mappings, and explicitly note the discrepancy/superseded figure",
        "Silently discard both figures and omit revenue from the final report",
        "Pick whichever subagent finished executing first"
      ],
      "correct": [
        1
      ],
      "explanation": "Reliable multi-source synthesis preserves explicit claim-source provenance (including publication dates and source authority) and resolves conflicts using primary-source authority and temporal currency rather than silent averaging or dropping."
    },
    {
      "id": 177,
      "domain": 5,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A multi-agent market-intelligence coordinator delegates research to four specialized subagents (Patents, Litigation, Earnings, Hiring). The Litigation API experiences a regional outage (`503 Service Unavailable`) and cannot be reached after local retries. How should the error propagate to the final report?",
      "options": [
        "Abort the entire pipeline and discard the completed Patents, Earnings, and Hiring reports",
        "Return a structured partial-failure status from the Litigation subagent so the coordinator synthesizes the three completed domains while explicitly annotating the Litigation coverage gap in the final output",
        "Instruct the coordinator to infer likely litigation risks from general industry knowledge without mentioning the outage",
        "Replace the Litigation subagent's output with `{\"litigation_count\": 0}` (`isError: false`)"
      ],
      "correct": [
        1
      ],
      "explanation": "Distinguishing an access/outage failure from a valid empty result ('zero lawsuits') is critical. Graceful degradation with explicit coverage-gap annotation preserves partial value without fabricating completeness."
    },
    {
      "id": 178,
      "domain": 5,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "When a support agent escalates an unresolved billing dispute to a human Tier-2 specialist, what must accompany the escalation to prevent customer frustration and redundant investigation?",
      "options": [
        "Only the customer's first message so the human agent forms an unbiased impression",
        "A structured warm-handoff summary containing verified customer identifiers, key case facts, tools/actions already attempted and their outcomes, and the specific escalation trigger/policy blocker",
        "The raw 90,000-token JSON trace of every tool schema and system prompt",
        "A generic `'Ticket escalated'` string with no metadata"
      ],
      "correct": [
        1
      ],
      "explanation": "A warm handoff packages concise, structured context—verified IDs, actions already taken, failed checks, and the exact escalation reason—so the human specialist can act immediately without making the customer repeat themselves."
    },
    {
      "id": 179,
      "domain": 5,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "An engineering agent exploring a 400,000-line repository reads 15 large files directly in the main session, pushing context usage above 85% and causing it to forget earlier architectural constraints. Which combination of patterns keeps exploration reliable?",
      "options": [
        "Delegate broad file-discovery and log-reading tasks to isolated subagents that return concise structured summaries, and record verified architectural findings in an external exploration journal / scratchpad file",
        "Increase `temperature` to `1.0` and continue reading the remaining files into the main context",
        "Disable `Grep` and `Glob` so the agent only uses `Bash`",
        "Pass the entire 400,000-line codebase into the system prompt with `cache_control`"
      ],
      "correct": [
        0
      ],
      "explanation": "Delegating verbose file reads to subagents prevents raw file contents from saturating the main context window, while an external exploration journal preserves verified discoveries across phases."
    },
    {
      "id": 180,
      "domain": 5,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A troubleshooting agent calls `query_legacy_erp` three consecutive times with slightly reworded parameters, receiving the exact same `ERR_CONNECTION_TIMEOUT` structured error each time. What reliability pattern should trigger?",
      "options": [
        "Continue retrying with new parameter permutations up to 20 times",
        "Repeated-failure / loop detection: recognize stalled progress after a bounded retry threshold, halt redundant tool calls, and escalate or degrade gracefully with an explicit error explanation",
        "Switch `tool_choice` to `\"any\"` so the agent calls a different unrelated tool instead",
        "Run `/clear` to reset the retry counter and try the first query again"
      ],
      "correct": [
        1
      ],
      "explanation": "Loop/stalled-progress detection monitors repeated identical failures across turns, preventing wasted tokens and latency by halting futile retries and triggering fallback or escalation."
    }
  ],
  "set4": [
    {
      "id": 181,
      "domain": 1,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "In the Claude Messages API, when an assistant response contains multiple `tool_use` content blocks in a single turn, how must the client application construct the subsequent user message?",
      "options": [
        "Send each `tool_result` in a separate sequential `user` message turn one by one",
        "Include a `tool_result` content block for every `tool_use_id` in the immediately following `user` message turn before any plain text",
        "Return only the `tool_result` of the first tool call and omit the rest",
        "Append the `tool_result` blocks to the `system` prompt string"
      ],
      "correct": [
        1
      ],
      "explanation": "The Messages API requires that every `tool_use` block emitted in an assistant turn be matched by a corresponding `tool_result` block (with matching `tool_use_id`) in the immediately following `user` turn."
    },
    {
      "id": 182,
      "domain": 1,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Which characteristic distinguishes an agentic workflow from a deterministic programmatic pipeline?",
      "options": [
        "An agentic workflow uses an LLM to dynamically choose which tools to call and how many steps to take based on intermediate observations",
        "An agentic workflow executes a hardcoded sequence of API calls with zero branching",
        "An agentic workflow never uses external tools or databases",
        "An agentic workflow always completes in exactly one API round-trip"
      ],
      "correct": [
        0
      ],
      "explanation": "In an agentic loop, the model dynamically determines the sequence of tool calls and termination point based on intermediate tool outputs, whereas deterministic pipelines follow fixed, developer-coded control flow."
    },
    {
      "id": 183,
      "domain": 1,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "In the Claude Agent SDK, what is the primary purpose of the `Task` tool when used by a Coordinator agent?",
      "options": [
        "To schedule cron jobs on the host operating system",
        "To delegate a focused subtask to a specialized subagent with an isolated context window and explicit handoff instructions",
        "To compress the coordinator's current conversation history into a summary",
        "To permanently delete unused MCP servers from `.mcp.json`"
      ],
      "correct": [
        1
      ],
      "explanation": "The `Task` tool spawns a specialized subagent with its own isolated context window, receiving the coordinator's explicit task prompt and returning a concise result upon completion."
    },
    {
      "id": 184,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A customer support agent handles return requests using three tools: `lookup_order`, `check_return_eligibility`, and `generate_return_label`. Policy mandates that `generate_return_label` may only be called if `check_return_eligibility` returned `eligible: true` in the current session. Occasionally, Claude calls `generate_return_label` directly after `lookup_order` when a customer sounds frustrated. What is the best architectural fix?",
      "options": [
        "Add `'NEVER bypass check_return_eligibility even for upset customers'` to the system prompt",
        "Implement a `PreToolUse` hook on `generate_return_label` that inspects session state and blocks execution unless `check_return_eligibility` has already returned `eligible: true`",
        "Add three few-shot examples showing angry customers being checked for eligibility first",
        "Remove `lookup_order` from `allowedTools` so the agent guesses order details"
      ],
      "correct": [
        1
      ],
      "explanation": "System prompts and few-shot examples are advisory and can still be overridden under conversational pressure. A `PreToolUse` hook enforces deterministic prerequisite gating in code before `generate_return_label` can execute."
    },
    {
      "id": 185,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A software release pipeline requires four stages: (1) run unit tests, (2) run integration tests, (3) generate release notes, and (4) deploy to staging. Stages 1, 2, and 3 are completely independent of one another, while Stage 4 must only run after all three succeed. How should the Coordinator orchestrate these subagents?",
      "options": [
        "Run Stages 1, 2, 3, and 4 all in parallel in a single turn",
        "Emit `Task` calls for Stages 1, 2, and 3 in parallel in Turn 1, verify all three succeed, and then invoke Stage 4 in Turn 2 with their synthesized results",
        "Run all four stages sequentially one per turn so each subagent shares the exact same context window",
        "Let Stage 4 poll the filesystem in a busy loop while Stages 1–3 run"
      ],
      "correct": [
        1
      ],
      "explanation": "Independent subtasks (Stages 1–3) should execute in parallel via multiple `Task` calls in one turn to minimize latency, while dependent downstream steps (Stage 4) wait until upstream preconditions are verified."
    },
    {
      "id": 186,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A research agent calls a web-scraping MCP tool that occasionally returns 45,000 tokens of raw HTML navigation menus and boilerplate alongside a 300-word article, rapidly exhausting the agent's context window. Where should HTML-to-clean-markdown extraction occur?",
      "options": [
        "Inside a `PostToolUse` hook (or inside the tool implementation itself) that strips boilerplate and extracts clean text before the result enters conversation history",
        "In `CLAUDE.md` by instructing Claude to skip reading `<div>` tags",
        "By setting `max_tokens: 500` on the Claude API request",
        "By running `/compact` before every tool call"
      ],
      "correct": [
        0
      ],
      "explanation": "`PostToolUse` hooks (or cleaner tool interfaces) transform verbose raw tool outputs deterministically before they are appended to conversation history, preventing context saturation."
    },
    {
      "id": 187,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An engineering team builds a multi-agent code-migration system where a Coordinator spawns a `DependencyAnalyzer` subagent and a `RefactorWorker` subagent. During execution, `RefactorWorker` makes breaking edits because it did not know about circular dependencies discovered by `DependencyAnalyzer`. Why did this happen and how do you fix it?",
      "options": [
        "Subagents start with clean, isolated contexts and do not inherit sibling findings automatically; the Coordinator must explicitly pass `DependencyAnalyzer`'s structured output in `RefactorWorker`'s invocation prompt",
        "`RefactorWorker` lacked `Write` permissions in `allowedTools`",
        "The Coordinator used `stop_reason: \"tool_use\"` instead of `stop_reason: \"end_turn\"`",
        "The two subagents ran in different directories without a shared `.mcp.json`"
      ],
      "correct": [
        0
      ],
      "explanation": "Subagents never inherit parent or sibling conversation history automatically. Any upstream discovery needed by a downstream subagent must be explicitly serialized into its handoff payload."
    },
    {
      "id": 188,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An operations team uses a long-running Claude Agent SDK session to audit 150 cloud storage buckets over 2 hours. Network interruptions occasionally restart the worker process mid-audit. Which pattern allows seamless recovery without re-auditing already completed buckets?",
      "options": [
        "Persist a structured progress manifest/checkpoint file on disk after each bucket audit and resume using the saved `session_id` (plus reading the manifest) upon restart",
        "Rely solely on the model's internal weights to remember which buckets were checked",
        "Fork the session 150 times at startup",
        "Set `tool_choice: \"none\"` during restarts"
      ],
      "correct": [
        0
      ],
      "explanation": "Combining SDK session resumption (`session_id`) with an external durable manifest/scratchpad ensures completed work is recorded deterministically across process restarts."
    },
    {
      "id": 189,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A financial compliance agent runs an agentic loop that must: (1) query sanctions lists, (2) verify beneficial ownership, and (3) write an audit decision record via `record_compliance_decision` before responding to the caller. In 4% of runs, Claude emits a conversational summary (`stop_reason: \"end_turn\"`) after step 2 without calling `record_compliance_decision`. How should the loop controller enforce completion?",
      "options": [
        "Check `response.stop_reason === \"end_turn\"` AND verify a programmatic completion predicate (`state.decision_recorded === true`); if false, append a user reminder turn and continue the loop (up to `max_turns`)",
        "Set `tool_choice: {\"type\": \"tool\", \"name\": \"record_compliance_decision\"}` on Turn 1 before sanctions or ownership checks have run",
        "Terminate the loop whenever `stop_reason === \"tool_use\"`",
        "Wrap the system prompt in `<mandatory>` tags and remove `max_turns`"
      ],
      "correct": [
        0
      ],
      "explanation": "Checking `stop_reason === \"end_turn\"` alone cannot guarantee required side effects occurred. Pairing `stop_reason` with a programmatic post-condition check (and injecting a continuation prompt within a `max_turns` bound) ensures required state transitions complete."
    },
    {
      "id": 190,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A security policy prohibits any agent from modifying files outside `/workspace/src/` or reading `.env` secrets. A developer proposes adding these path restrictions to `CLAUDE.md` and `PostToolUse` hooks. Why is that insufficient, and what is the proper enforcement design?",
      "options": [
        "`CLAUDE.md` is advisory and `PostToolUse` runs AFTER a file has already been read or overwritten; enforce path allowlists/denylists inside a `PreToolUse` hook (and `permissions.deny`) to block unauthorized `Read`/`Write`/`Edit`/`Bash` calls before execution",
        "`PostToolUse` runs before tool execution, so it only needs a regex update",
        "Move the rules from `CLAUDE.md` into `.claude/rules/security.md` so they become deterministic",
        "Use session forking to undo `.env` reads after they happen"
      ],
      "correct": [
        0
      ],
      "explanation": "Once `Read` exposes `.env` secrets to the context window or `Write` overwrites a protected file, `PostToolUse` is too late. Deterministic prevention must occur before execution via `PreToolUse` hooks and `permissions.deny` rules."
    },
    {
      "id": 191,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "An incident-response Coordinator manages three specialist subagents (`LogsAgent`, `MetricsAgent`, `DeployHistoryAgent`) to diagnose production outages. Currently, the Coordinator passes raw 10,000-line log dumps between subagents, causing severe latency and degraded reasoning. How should inter-agent communication be redesigned?",
      "options": [
        "Have each specialist subagent write raw logs to a shared global chat history",
        "Require each specialist subagent to return a concise, schema-validated diagnostic summary (timestamps, anomalies, confidence, evidence pointers) so the Coordinator synthesizes compact structured artifacts rather than raw logs",
        "Merge all three subagents into one giant prompt with 40 tools",
        "Run all three subagents sequentially and disable parallel tool calls"
      ],
      "correct": [
        1
      ],
      "explanation": "Subagents exist to isolate noisy exploration and return high-signal, structured summaries to the Coordinator, keeping the Coordinator's context clean for accurate cross-domain synthesis."
    },
    {
      "id": 192,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "When is task decomposition into multiple specialized subagents genuinely justified over a single well-prompted agent?",
      "options": [
        "Whenever a task takes more than 2 tool calls, regardless of context size or tool count",
        "When subtasks involve heavy/noisy context exploration that would pollute the main window, require distinct least-privilege toolsets, or can execute independently in parallel",
        "Whenever you want to avoid writing clear tool descriptions",
        "When every subtask depends strictly on the previous line of output"
      ],
      "correct": [
        1
      ],
      "explanation": "Multi-agent decomposition adds latency and coordination overhead; it pays off when isolating verbose context, enforcing distinct tool boundaries, or parallelizing independent workstreams."
    },
    {
      "id": 193,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A contract-drafting system uses a Generator subagent and a LegalReviewer subagent in an iterative refinement loop. On ambiguous clauses, LegalReviewer repeatedly demands stylistic tweaks without converging, burning through 15 iterations. How should you architect the refinement loop?",
      "options": [
        "Define an explicit, objective pass/fail checklist for LegalReviewer, enforce a strict `max_iterations` bound (e.g., 3 rounds), and escalate unresolved items with the critique history to human legal counsel",
        "Remove LegalReviewer's ability to return failure statuses so every draft passes on Turn 1",
        "Increase `max_turns` to 200 so the agents have enough time to agree",
        "Have the Generator review its own draft inside the same context window"
      ],
      "correct": [
        0
      ],
      "explanation": "Refinement loops need concrete acceptance criteria (separating blocking defects from nitpicks), a hard iteration cap, and a human escalation path when convergence is not achieved."
    },
    {
      "id": 194,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "In the Claude Agent SDK, you want to evaluate two radically different refactoring strategies on a complex legacy module starting from the exact same post-analysis checkpoint, without either attempt contaminating the other's context. Which feature supports this?",
      "options": [
        "Session forking (`fork_session`), creating two independent branches from the shared checkpoint session ID",
        "Running `/compact` twice in the same session",
        "Using `PostToolUse` hooks to delete assistant messages",
        "Appending both strategies to `.mcp.json`"
      ],
      "correct": [
        0
      ],
      "explanation": "Session forking branches an existing session from a known state into independent parallel sessions, enabling clean A/B exploration without cross-contamination."
    },
    {
      "id": 195,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "An order-management agent has a `PreToolUse` hook that blocks `cancel_order` if `order_status === \"SHIPPED\"`. When the hook rejects the tool call, how should it communicate the block back into the agentic loop so Claude can recover gracefully?",
      "options": [
        "Crash the host Node/Python process with an unhandled exception",
        "Return a structured blocking/error feedback message in the tool result explaining that shipped orders cannot be canceled and suggesting the return-merchandise workflow instead",
        "Silently swallow the tool call and return an empty HTTP 200 OK with `isError: false`",
        "Clear the entire conversation history and restart the chat"
      ],
      "correct": [
        1
      ],
      "explanation": "When a `PreToolUse` hook denies an action, returning clear, actionable reason metadata in the `tool_result` lets Claude understand the business constraint and pivot to a valid alternative (such as initiating a return) rather than retrying blindly."
    },
    {
      "id": 196,
      "domain": 1,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Which `stop_reason` value in a Claude API response indicates that the model finished generating its response naturally without needing further tool execution?",
      "options": [
        "`tool_use`",
        "`end_turn`",
        "`max_tokens`",
        "`stop_sequence`"
      ],
      "correct": [
        1
      ],
      "explanation": "`stop_reason: \"end_turn\"` indicates Claude completed its turn naturally, whereas `\"tool_use\"` indicates pending tool invocations and `\"max_tokens\"` indicates output truncation."
    },
    {
      "id": 197,
      "domain": 2,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "In the Model Context Protocol (MCP), what is the key difference between MCP Prompts and MCP Tools?",
      "options": [
        "MCP Prompts are user-initiated reusable prompt templates (exposed as slash commands in clients like Claude Code), whereas MCP Tools are model-invoked functions that execute actions or queries",
        "MCP Prompts execute shell scripts on the server, whereas MCP Tools only return static text files",
        "MCP Prompts require `isError: true`, whereas MCP Tools never return errors",
        "MCP Prompts can only be configured in `~/.claude.json`, whereas MCP Tools only work in `.mcp.json`"
      ],
      "correct": [
        0
      ],
      "explanation": "MCP Prompts provide standardized, user-triggered workflow templates (such as slash commands), whereas MCP Tools are callable functions exposed to the LLM for autonomous invocation."
    },
    {
      "id": 198,
      "domain": 2,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "A developer connects a personal experimental MCP server (for their own Notion notes) that should be available across all their local projects without modifying any team repository files. Where should this MCP server be configured?",
      "options": [
        "In the repository's committed `.mcp.json` file",
        "In user-scoped MCP configuration (`~/.claude.json` or `~/.claude/mcp.json`)",
        "Inside `.claude/rules/notion.md`",
        "In the repository's `README.md`"
      ],
      "correct": [
        1
      ],
      "explanation": "User-scoped MCP configuration (`~/.claude.json` / `~/.claude/mcp.json`) applies across all projects for that individual developer without polluting shared team repositories."
    },
    {
      "id": 199,
      "domain": 2,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Which built-in Claude Code tool should be used to locate all files matching `**/test_*.py` across a repository without reading their contents?",
      "options": [
        "Grep",
        "Glob",
        "Read",
        "Edit"
      ],
      "correct": [
        1
      ],
      "explanation": "`Glob` performs fast filesystem path pattern matching (such as `**/test_*.py`), whereas `Grep` searches inside file contents."
    },
    {
      "id": 200,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An internal developer assistant exposes an MCP Resource `docs://api/error-codes` containing a 200-entry reference table of internal HTTP error codes, alongside a tool `lookup_error_code(code)`. Developers complain that Claude rarely uses the MCP Resource because it doesn't know what is inside it. What is the best fix?",
      "options": [
        "Add a clear, descriptive `description` and `mimeType` to the MCP Resource explaining what catalog data it contains and when to read it (and reference it in tool/system guidance)",
        "Delete the MCP Resource and hardcode all 200 error codes into every tool's error string",
        "Convert the read-only catalog into a mutating `POST` tool",
        "Force `tool_choice: \"any\"` on every turn"
      ],
      "correct": [
        0
      ],
      "explanation": "Just like tools, MCP Resources rely on clear names and descriptions so the client/model understands what reference data is available and when to consult it."
    },
    {
      "id": 201,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An MCP tool `transfer_funds` currently returns `{\"isError\": true, \"content\": [{\"type\": \"text\", \"text\": \"Failed\"}]}` whenever any error occurs. As a result, Claude repeatedly retries invalid account numbers and cannot explain failures to users. How should the tool's error responses be redesigned?",
      "options": [
        "Return `isError: false` for all failures so Claude stops retrying",
        "Return `isError: true` with structured, actionable error payloads containing a specific `error_code`, human-readable explanation, `is_retryable` boolean, and corrective next-step guidance",
        "Return an HTTP 500 stack trace with raw SQL queries",
        "Remove error handling and let the MCP server disconnect on failure"
      ],
      "correct": [
        1
      ],
      "explanation": "Actionable error responses (`isError: true` with `error_code`, `is_retryable`, and clear cause) enable the model to self-correct invalid arguments, retry transient faults, or escalate non-retryable business/permission errors."
    },
    {
      "id": 202,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A customer support agent has a single monolithic tool `manage_account(action, payload)` supporting 14 unrelated actions (`get_balance`, `reset_password`, `close_account`, `update_tax_id`, `export_gdpr`, etc.) with a loosely typed `payload: object` schema. Claude frequently passes wrong keys inside `payload` and triggers unintended mutations. How should you refactor this interface?",
      "options": [
        "Keep the single monolithic tool and add a 3,000-word manual in the system prompt",
        "Split the monolithic tool into cohesive, single-purpose tools with explicit strongly typed `input_schema` parameters, separating read-only queries from high-risk mutations",
        "Set `tool_choice: \"none\"` and ask users to run curl commands",
        "Make every key inside `payload` an optional `any` type"
      ],
      "correct": [
        1
      ],
      "explanation": "Splitting overly broad polymorphic tools into focused, strongly typed tools gives Claude clear JSON Schemas per operation and enables granular `allowedTools` and `PreToolUse` permissions on sensitive mutations."
    },
    {
      "id": 203,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "In a single Claude Code project, a team needs simultaneous access to three MCP servers: `github` (for PRs), `postgres-readonly` (for schema inspection), and `jira` (for issue tracking). How does `.mcp.json` support this?",
      "options": [
        "Claude Code only allows one MCP server per project, so the three must be proxied into one binary",
        "Define all three entries (`github`, `postgres-readonly`, `jira`) as keys under `mcpServers` in `.mcp.json`; Claude Code namespaces their tools (`mcp__<server>__<tool>`) and accesses them concurrently",
        "Create `.mcp1.json`, `.mcp2.json`, and `.mcp3.json` in the root folder",
        "Switch active MCP servers manually via `/memory` between turns"
      ],
      "correct": [
        1
      ],
      "explanation": "`.mcp.json` natively supports multiple concurrent servers under `mcpServers`, automatically namespacing tools by server name to prevent naming collisions."
    },
    {
      "id": 204,
      "domain": 2,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "An engineering team configures `.mcp.json` in a shared Git repository for a PostgreSQL MCP server. One developer hardcodes `\"DATABASE_URL\": \"postgres://admin:secret123@prod-db:5432/app\"` in `.mcp.json`. Beyond the credential leak, what architectural and security improvements should be made?",
      "options": [
        "Replace the hardcoded string with `${DATABASE_URL}` environment variable expansion in `.mcp.json`, enforce a least-privilege read-only database role for exploratory agents, and add `.env` to `.gitignore` and `permissions.deny`",
        "Base64-encode the password inside `.mcp.json` so it is not plain text",
        "Move the production database password into `CLAUDE.md` instead",
        "Keep the URL in `.mcp.json` and add a `PostToolUse` hook to redact passwords after queries run"
      ],
      "correct": [
        0
      ],
      "explanation": "`.mcp.json` supports `${ENV_VAR}` expansion so secrets stay in local environment variables rather than Git, paired with least-privilege DB credentials and `permissions.deny` on `.env` files."
    },
    {
      "id": 205,
      "domain": 2,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A Claude Code workflow needs to rename a symbol `LegacyAuthProvider` to `OAuth2SessionProvider` across 40 TypeScript files in a monorepo, followed by running the type-checker to verify zero broken imports. Which built-in tool sequence is most reliable and token-efficient?",
      "options": [
        "Read all 40 files completely into context, rewrite each with `Write`, and manually inspect imports",
        "Use `Grep` to locate exact occurrences of `LegacyAuthProvider`, apply targeted `Edit` replacements on the matched files, and run `Bash` (`tsc --noEmit`) to verify compilation",
        "Use `Glob` to delete and recreate all `.ts` files",
        "Ask the user to run Find-and-Replace in their IDE"
      ],
      "correct": [
        1
      ],
      "explanation": "`Grep` identifies exact file/line targets without loading unrelated files, `Edit` performs surgical diff replacements, and `Bash` runs deterministic compiler verification."
    },
    {
      "id": 206,
      "domain": 2,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A Coordinator agent delegates database schema exploration to a `SchemaScout` subagent and query execution to a `ReportRunner` subagent. `SchemaScout` keeps attempting to run `SELECT` queries on massive tables, timing out the session. How do you prevent this structurally?",
      "options": [
        "Tell `SchemaScout` in its prompt to 'please only inspect metadata and never run SELECT queries'",
        "Restrict `SchemaScout`'s `allowedTools` exclusively to metadata tools (`mcp__db__list_tables`, `mcp__db__describe_table`) and exclude `mcp__db__execute_query`",
        "Give both subagents all tools and add a `PostToolUse` hook to log timeouts",
        "Set `tool_choice: \"none\"` on `SchemaScout`"
      ],
      "correct": [
        1
      ],
      "explanation": "Removing `execute_query` from `SchemaScout`'s `allowedTools` physically eliminates its ability to run heavy queries while sharpening its focus on schema metadata tools."
    },
    {
      "id": 207,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "You want to enforce that an agent NEVER calls any tool during a final synthesis step where it must only summarize findings already gathered in conversation history. Which `tool_choice` configuration guarantees this?",
      "options": [
        "`tool_choice: {\"type\": \"auto\"}`",
        "`tool_choice: {\"type\": \"none\"}`",
        "`tool_choice: {\"type\": \"any\"}`",
        "Omitting `max_tokens` from the request"
      ],
      "correct": [
        1
      ],
      "explanation": "`tool_choice: {\"type\": \"none\"}` instructs the API that the model must not invoke any tools on that turn and must generate a text response directly."
    },
    {
      "id": 208,
      "domain": 3,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "In Claude Code's `CLAUDE.md` configuration hierarchy, which file location applies to all projects for a single developer on their workstation?",
      "options": [
        "`./CLAUDE.md`",
        "`~/.claude/CLAUDE.md`",
        "`./.claude/rules/user.md`",
        "`./src/CLAUDE.md`"
      ],
      "correct": [
        1
      ],
      "explanation": "`~/.claude/CLAUDE.md` is the user-level global configuration file that loads across all projects for that user, whereas `./CLAUDE.md` is project-scoped and `./src/CLAUDE.md` is directory-scoped."
    },
    {
      "id": 209,
      "domain": 3,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "When creating a custom slash command in `.claude/commands/fix-issue.md`, how do you reference the arguments passed by the user when they type `/fix-issue 482`?",
      "options": [
        "Using the `$ARGUMENTS` placeholder inside the command Markdown file",
        "Using `process.argv[1]` inside `.mcp.json`",
        "Using `@arguments` in `CLAUDE.md`",
        "Custom slash commands cannot accept user arguments"
      ],
      "correct": [
        0
      ],
      "explanation": "Claude Code custom slash commands support `$ARGUMENTS` (and positional placeholders) in the `.md` template to inject user-supplied parameters at invocation time."
    },
    {
      "id": 210,
      "domain": 3,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "A developer needs to fix a typo in a single error message string inside `src/constants/messages.ts`. Which Claude Code workflow approach is most appropriate?",
      "options": [
        "Enter Plan Mode, spawn three subagents to audit the repository, and fork the session",
        "Proceed with direct execution (`Edit` on `src/constants/messages.ts`) without unnecessary Plan Mode overhead",
        "Run a headless CI pipeline with `--max-budget-usd 50`",
        "Create a new `.claude/rules/` file before editing the typo"
      ],
      "correct": [
        1
      ],
      "explanation": "For trivial, well-scoped single-file edits with clear location and zero architectural ambiguity, direct execution avoids unnecessary planning turns and token overhead."
    },
    {
      "id": 211,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A backend repository has `CLAUDE.md` at the root and a specialized `payments/CLAUDE.md` inside the `payments/` directory. When a developer works on files inside `payments/stripe/`, how does Claude Code handle both files?",
      "options": [
        "`payments/CLAUDE.md` completely erases root `CLAUDE.md` from memory",
        "Both load in precedence order—broader root `CLAUDE.md` instructions load first, and narrower subdirectory `payments/CLAUDE.md` instructions load alongside with higher specificity for that subtree",
        "Subdirectory `CLAUDE.md` files are ignored unless imported with `@payments/CLAUDE.md`",
        "Claude Code throws a configuration conflict error and exits"
      ],
      "correct": [
        1
      ],
      "explanation": "Claude Code layers the `CLAUDE.md` hierarchy from broadest (managed/user/root) to narrowest (subdirectory), allowing general project standards and directory-specific rules to coexist."
    },
    {
      "id": 212,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "You want to configure a path-scoped rule file `.claude/rules/sql-migrations.md` so that strict zero-downtime migration rules automatically load whenever Claude edits or creates any SQL file under `db/migrations/`. What YAML frontmatter should you include at the top of `sql-migrations.md`?",
      "options": [
        "`---\npaths:\n  - \"db/migrations/**/*.sql\"\n---`",
        "`---\ninclude_dir: db/migrations\n---`",
        "`---\ncommand: /migrate\n---`",
        "`---\nhook: PreToolUse\n---`"
      ],
      "correct": [
        0
      ],
      "explanation": "Rule files in `.claude/rules/` use YAML frontmatter with a `paths:` array of glob patterns so Claude Code loads them conditionally only when matching paths are accessed."
    },
    {
      "id": 213,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A developer creates a custom skill `.claude/skills/db-inspector/SKILL.md` to diagnose slow queries. To ensure the skill can only run read-only inspection tools and cannot accidentally modify code or run arbitrary shell commands, which frontmatter field should be configured in `SKILL.md`?",
      "options": [
        "`allowed-tools: [\"Read\", \"Grep\", \"mcp__postgres__explain_query\"]`",
        "`deny-edits: true`",
        "`plan-only: strict`",
        "`temperature: 0`"
      ],
      "correct": [
        0
      ],
      "explanation": "`SKILL.md` frontmatter supports `allowed-tools` (alongside `context: fork` and `argument-hint`) to scope the exact tools available while the skill executes."
    },
    {
      "id": 214,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A developer notices that Claude Code is ignoring a newly added convention in `.claude/rules/frontend.md` while editing `src/components/Button.tsx`. What is the fastest built-in way to verify whether `frontend.md` actually loaded into the active session?",
      "options": [
        "Run `/memory` in the interactive session to inspect all loaded `CLAUDE.md` and `.claude/rules/` files",
        "Run `/compact` and check the token count",
        "Delete `~/.claude/CLAUDE.md` and reboot",
        "Run `claude --version`"
      ],
      "correct": [
        0
      ],
      "explanation": "`/memory` displays the active instruction hierarchy loaded in the current session, immediately revealing whether a path-scoped rule glob matched or failed to load."
    },
    {
      "id": 215,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "When building a complex new feature in Claude Code using test-driven iterative refinement, what workflow produces the highest code quality and lowest debugging thrash?",
      "options": [
        "Generate 2,000 lines of implementation across 15 files before running any compiler or test command",
        "Provide clear input/output examples and edge cases, write failing unit/integration tests first, and iterate in tight edit-test cycles until all tests pass",
        "Disable `Bash` tool access so Claude focuses purely on writing code",
        "Run `/clear` after every file edit so Claude forgets the test assertions"
      ],
      "correct": [
        1
      ],
      "explanation": "Test-driven iterative refinement grounds Claude with concrete input/output expectations and deterministic pass/fail feedback after each incremental change."
    },
    {
      "id": 216,
      "domain": 3,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "An automated CI/CD job runs `claude -p \"Fix any lint errors in src/\"` on pull requests. Occasionally, the job hangs indefinitely until the 60-minute GitHub Actions timeout kills it, or burns $45 in API credits stuck in a retry loop. Which CLI flags prevent both failure modes?",
      "options": [
        "`--max-turns 12 --max-budget-usd 3.00` (with non-interactive permission configuration / `--permission-mode`)",
        "`--plan --memory`",
        "`--fork-session --verbose`",
        "`--append-system-prompt \"Do not hang\"`"
      ],
      "correct": [
        0
      ],
      "explanation": "In headless CI/CD pipelines, `--max-turns` caps loop iterations, `--max-budget-usd` caps API spend, and explicit permission modes prevent interactive TTY approval prompts from hanging."
    },
    {
      "id": 217,
      "domain": 3,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "Before implementing a multi-service event-driven billing system where requirements have several unstated edge cases (idempotency keys, partial refunds, currency rounding), a developer wants Claude Code to surface ambiguities BEFORE writing a plan or code. Which workflow pattern applies?",
      "options": [
        "The Interview Pattern: instruct Claude in Plan Mode to ask targeted clarifying questions about edge cases and constraints before finalizing the design specification",
        "Immediate `claude -p` execution with `--dangerously-skip-permissions`",
        "Creating 10 empty `.claude/commands/` files",
        "Running `/compact` before describing the requirements"
      ],
      "correct": [
        0
      ],
      "explanation": "The Interview Pattern uses Plan Mode to have Claude proactively identify edge cases, trade-offs, and missing requirements up front before committing to an implementation plan."
    },
    {
      "id": 218,
      "domain": 3,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A repository enforces Prettier formatting on all TypeScript files. Developers notice that adding `'Always format files with Prettier'` to `CLAUDE.md` still leaves occasional unformatted edits when Claude uses `Edit`. What is the cleanest deterministic solution?",
      "options": [
        "Configure a `PostToolUse` hook matching `Edit|Write` that automatically runs `npx prettier --write` on the modified file path",
        "Add 20 examples of Prettier indentation inside `CLAUDE.md`",
        "Switch from `Edit` to `Bash` `cat << EOF` for all file modifications",
        "Require developers to enter Plan Mode for every single-line edit"
      ],
      "correct": [
        0
      ],
      "explanation": "Deterministic formatting is best handled by a `PostToolUse` hook running the actual formatter (`prettier`) after `Edit`/`Write`, rather than wasting prompt tokens asking the LLM to emulate a formatter."
    },
    {
      "id": 219,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A security team wants to distribute a standardized `/security-scan` skill with bundled checklist scripts across all engineering repositories without developers having to copy-paste prompts. Which structure is recommended?",
      "options": [
        "Package it as a Skill directory (`.claude/skills/security-scan/SKILL.md` with supporting reference files) committed to version control or shared plugin distribution",
        "Paste the entire script inside `~/.claude.json`",
        "Ask every developer to memorize the prompt and type it manually",
        "Store the skill inside `node_modules/.cache/`"
      ],
      "correct": [
        0
      ],
      "explanation": "Claude Code Skills (`.claude/skills/<name>/SKILL.md`) bundle instructions, frontmatter controls (`allowed-tools`, `context: fork`), and supporting reference files in a version-controllable directory."
    },
    {
      "id": 220,
      "domain": 4,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Why should untrusted user inputs or external retrieved documents be wrapped in distinct XML tags (such as `<user_query>` or `<document>`) inside a prompt?",
      "options": [
        "XML tags compress token usage by 50% automatically",
        "XML delimiters create clear structural boundaries between system instructions and untrusted data, reducing ambiguity and mitigating prompt injection",
        "The Claude API rejects any prompt that does not contain valid XHTML",
        "XML tags enable automatic database writes"
      ],
      "correct": [
        1
      ],
      "explanation": "Explicit XML tags clearly separate authoritative instructions from external/untrusted data payloads, preventing instruction-data confusion and strengthening prompt-injection resilience."
    },
    {
      "id": 221,
      "domain": 4,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "When using `tool_use` to extract structured JSON from unstructured text, how do you guarantee that Claude invokes the extraction tool rather than replying with conversational prose?",
      "options": [
        "Set `tool_choice: {\"type\": \"tool\", \"name\": \"<extraction_tool_name>\"}`",
        "Set `tool_choice: {\"type\": \"none\"}`",
        "Set `stop_reason: \"tool_use\"` in the request body",
        "Omit the `required` array from `input_schema`"
      ],
      "correct": [
        0
      ],
      "explanation": "Setting `tool_choice: {\"type\": \"tool\", \"name\": \"...\"}` forces the model to invoke that exact tool and adhere to its `input_schema`."
    },
    {
      "id": 222,
      "domain": 4,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Which workload is a POOR fit for the Anthropic Message Batches API?",
      "options": [
        "Nightly classification of 250,000 historical support tickets",
        "A live customer support chatbot where users expect interactive replies within 2 seconds",
        "Offline evaluation of 5,000 benchmark prompts overnight",
        "Bulk enrichment of a static product catalog before a weekly release"
      ],
      "correct": [
        1
      ],
      "explanation": "The Message Batches API is asynchronous (up to 24-hour processing window) and does not support low-latency interactive chat or synchronous multi-turn tool loops."
    },
    {
      "id": 223,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An automated resume parser extracts `graduation_year` (integer) and `certifications` (array of strings) from candidate CVs. Many applicants omit their graduation year or have no certifications. In your JSON Schema, how should these fields be modeled?",
      "options": [
        "`graduation_year` as `{\"type\": [\"integer\", \"null\"]}` (explicitly instructed to return `null` if unstated) and `certifications` as `{\"type\": \"array\", \"items\": {\"type\": \"string\"}}` returning `[]` when none exist",
        "`graduation_year` as required `{\"type\": \"integer\"}` with instruction `'Estimate based on job history'`",
        "`graduation_year` as `{\"type\": \"string\"}` returning `'Unknown'`",
        "Omit both fields from the schema and parse them manually"
      ],
      "correct": [
        0
      ],
      "explanation": "Nullable scalar types (`[\"integer\", \"null\"]`) and empty arrays (`[]`) accurately represent absent data without forcing type compromises or hallucinated estimates."
    },
    {
      "id": 224,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A medical-claims extraction pipeline uses Pydantic validation on Claude's structured tool output. When `procedure_date` is earlier than `admission_date`, Pydantic raises a `ValidationError`. What is the recommended self-correction pattern?",
      "options": [
        "Append the exact Pydantic validation error message and original document to the retry conversation, invoke Claude again to correct the extracted fields, and enforce a strict `max_retries` limit",
        "Swap `procedure_date` and `admission_date` blindly in Python without checking the source text",
        "Retry the exact same initial prompt without telling Claude what failed validation",
        "Disable date validation in Pydantic"
      ],
      "correct": [
        0
      ],
      "explanation": "Feeding specific semantic validation error details back to Claude lets it re-inspect the source document and fix the extraction, while `max_retries` prevents infinite loops on genuinely flawed source documents."
    },
    {
      "id": 225,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A ticket-routing classifier has a 22% false-positive rate on marking general billing questions as `URGENT_OUTAGE`. Adding more abstract prose rules to the system prompt has stopped improving accuracy. What prompt-engineering technique is most effective next?",
      "options": [
        "Add 3–5 targeted few-shot examples showcasing borderline billing inquiries (labeled `BILLING_INQUIRY`) contrasted against genuine service outages (labeled `URGENT_OUTAGE`) with brief rationales",
        "Repeat the system prompt three times in uppercase",
        "Remove the `enum` constraint on the category field",
        "Switch from JSON Schema to CSV output"
      ],
      "correct": [
        0
      ],
      "explanation": "Targeted few-shot examples illustrating boundary cases directly calibrate the model's decision threshold on false-positive-prone edge cases far better than abstract prose rules."
    },
    {
      "id": 226,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "You are optimizing API latency and cost for a structured document-extraction service that processes 20,000 PDFs per day using the same 8,000-token system prompt, extraction JSON Schema, and 6 few-shot examples. Which API feature provides immediate cost and time-to-first-token savings on real-time calls?",
      "options": [
        "Prompt Caching (`cache_control: {\"type\": \"ephemeral\"}`) placed at the end of the static system/tool/example prefix",
        "Setting `max_tokens: 100000` on every call",
        "Sending the 8,000-token instructions inside the dynamic user message before the PDF text",
        "Creating a new tool definition name for every PDF"
      ],
      "correct": [
        0
      ],
      "explanation": "Prompt Caching caches the static prefix (tools, system instructions, few-shot examples) across requests, reducing input token costs and latency on repeated real-time calls."
    },
    {
      "id": 227,
      "domain": 4,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "When using the Message Batches API to process 50,000 customer records, why is setting a meaningful, deterministic `custom_id` (such as `\"acct_8821_doc_04\"`) on every batch item critical?",
      "options": [
        "Because the batch results `.jsonl` stream is NOT guaranteed to return items in the same order they were submitted, so `custom_id` is required to correlate each result or error back to its source record and drive targeted retries",
        "Because the API sorts responses alphabetically by `custom_id`",
        "Because `custom_id` automatically enables prompt caching across batch items",
        "Because requests without a UUIDv4 `custom_id` are billed at double rate"
      ],
      "correct": [
        0
      ],
      "explanation": "Batch processing runs asynchronously out of order; unique `custom_id` identifiers are the sole mechanism to join succeeded/errored results back to source records and retry only failed items."
    },
    {
      "id": 228,
      "domain": 4,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A code-security pipeline reviews 400-line diffs. In Pass 1, Claude reviews the entire diff for SQL injection, XSS, and auth bypasses, generating 12 candidate findings—5 of which turn out to be false positives upon closer inspection. How can a second pass improve precision without losing recall?",
      "options": [
        "Run a dedicated Verification Pass where Claude inspects each candidate finding against the surrounding function context and explicit false-positive exclusion criteria, discarding findings that lack a concrete exploit path",
        "Randomly drop 40% of findings from Pass 1",
        "Ask Pass 1 to output fewer words per finding",
        "Lower `max_tokens` so Pass 1 stops after 7 findings"
      ],
      "correct": [
        0
      ],
      "explanation": "A two-stage multi-pass pipeline (high-recall detection pass followed by a targeted verification/filtering pass) eliminates false positives while preserving true vulnerability detection."
    },
    {
      "id": 229,
      "domain": 4,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A financial extraction tool outputs monetary amounts from international invoices (`\"$1,250.00\"`, `\"€ 980,50\"`, `\"JPY 45,000\"`). Downstream accounting systems fail when currency symbols or locale commas appear in numeric fields. How should you enforce clean normalization?",
      "options": [
        "Define separate strongly typed schema fields (`amount_minor_units: integer` or `amount: number` plus `currency_code: string` with ISO-4217 enum/pattern), include explicit normalization rules and few-shot examples in the prompt, and validate with Pydantic",
        "Ask Claude to output a single string field `price` and hope it uses US formatting",
        "Strip all non-digit characters in Python (turning `\"1,250.00\"` into `125000` and `\"45,000\"` into `45000` inconsistently)",
        "Set `tool_choice: \"none\"` on European invoices"
      ],
      "correct": [
        0
      ],
      "explanation": "Separating numeric value from ISO currency code in the JSON Schema, supported by explicit normalization rules, few-shot examples, and Pydantic validation, prevents locale formatting bugs."
    },
    {
      "id": 230,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "When prompting Claude to classify customer support tickets against a complex 12-rule refund policy, which prompt structure minimizes ambiguity and improves rule adherence?",
      "options": [
        "Write all 12 rules in a single dense paragraph at the end of the user message after the ticket text",
        "Structure the system prompt with clear XML sections (`<role>`, `<policy_rules>`, `<decision_criteria>`, `<examples>`) using numbered, testable conditions, and isolate the ticket inside `<ticket_content>` tags",
        "Omit the policy rules from the prompt and let Claude infer standard e-commerce practices",
        "Use `tool_choice: \"any\"` with no system prompt"
      ],
      "correct": [
        1
      ],
      "explanation": "Clear XML sectioning, explicit testable criteria, few-shot boundary examples, and delimited user content give Claude unambiguous structure and prevent input text from overriding policy rules."
    },
    {
      "id": 231,
      "domain": 4,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "In a structured extraction pipeline, a schema defines `status` as `{\"type\": \"string\", \"enum\": [\"APPROVED\", \"REJECTED\", \"PENDING\"]}`. Even with strict schema enforcement, Claude occasionally labels ambiguous provisional approvals as `\"APPROVED\"` instead of `\"PENDING\"`. What is the root cause and fix?",
      "options": [
        "JSON Schema enforces valid enum membership (`APPROVED` is valid syntax), not domain semantics; add explicit boundary criteria distinguishing `APPROVED` vs `PENDING` plus few-shot examples of provisional cases",
        "Enable `strict: true` again because `enum` was ignored",
        "Change `enum` to an array of integers `[1, 2, 3]`",
        "Increase `max_tokens` to 16,000"
      ],
      "correct": [
        0
      ],
      "explanation": "Schema constraints guarantee structural validity (one of the three enum strings), while semantic accuracy on ambiguous boundaries requires explicit decision criteria and few-shot examples."
    },
    {
      "id": 232,
      "domain": 5,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Why does accumulating dozens of verbose raw tool outputs in a single agent conversation degrade response accuracy even before hitting the hard context window token limit?",
      "options": [
        "Context rot / attention dilution: irrelevant noise buries critical instructions and key facts in the middle of the window, reducing recall and increasing distraction",
        "The Claude API automatically switches to a smaller model after 100,000 tokens",
        "Tool outputs are encrypted after 10 turns",
        "JSON syntax stops working above 50,000 tokens"
      ],
      "correct": [
        0
      ],
      "explanation": "As context fills with low-signal noise, model attention dilutes ('context rot') and middle-context recall drops, making proactive context trimming and structured extraction essential."
    },
    {
      "id": 233,
      "domain": 5,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "In a multi-source research report synthesizing analyst notes, press releases, and SEC filings, why must subagents return explicit claim-source mappings (including publication dates) rather than unattributed prose summaries?",
      "options": [
        "To enable downstream verification, preserve temporal precedence when newer data supersedes older claims, and prevent the synthesis agent from conflating unverified rumors with authoritative facts",
        "Because Markdown tables require URLs in every cell to render",
        "To bypass `max_tokens` limits in the Coordinator",
        "Because Claude cannot read prose summaries from subagents"
      ],
      "correct": [
        0
      ],
      "explanation": "Claim-source mappings with publication/collection dates preserve provenance, allow the synthesizer to resolve contradictions by source authority and recency, and maintain auditability."
    },
    {
      "id": 234,
      "domain": 5,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A customer support agent handles a multi-turn troubleshooting call where a user provides three key details in Turn 1 (`account_tier: Enterprise`, `region: eu-central-1`, `error_code: E_QUOTA_429`), followed by 25 turns of diagnostic tool logs. By Turn 27, the agent recommends a US-only workaround that violates Enterprise EU residency rules. What context-management pattern prevents this?",
      "options": [
        "Extract verified constraints and case facts into a pinned structured `<case_state>` block placed at the top/end of the prompt on every turn, and trim verbose diagnostic logs",
        "Ask the user to re-state their account tier and region on every turn",
        "Disable all diagnostic tools after Turn 5",
        "Use `tool_choice: \"any\"` on Turn 27"
      ],
      "correct": [
        0
      ],
      "explanation": "Pinning extracted durable constraints (`account_tier`, `region`, `error_code`) in a structured state block at a high-attention boundary prevents critical Turn-1 facts from getting lost in the middle of long diagnostic histories."
    },
    {
      "id": 235,
      "domain": 5,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "During a customer support chat, a customer says: 'I don't want to talk to an AI bot anymore, please connect me to a human supervisor right now.' The agent's knowledge base actually contains the answer to the customer's billing question. How should the agent respond?",
      "options": [
        "Ignore the request and force the customer through three more automated troubleshooting steps first",
        "Honor the customer's explicit preference immediately by initiating a warm escalation to a human agent with a concise summary of the conversation so far",
        "Tell the customer that human supervisors are unavailable and close the ticket",
        "Pretend to be a human supervisor"
      ],
      "correct": [
        1
      ],
      "explanation": "Explicit user requests for human assistance are a primary escalation trigger and must be honored promptly with a structured warm handoff rather than forcing continued bot interaction."
    },
    {
      "id": 236,
      "domain": 5,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An automated invoice-processing system achieves 96% overall field accuracy on a benchmark dataset, so the team deploys it with auto-approval enabled for all fields. Two weeks later, finance discovers a 28% error rate specifically on `handwritten_discount_notes` on scanned PDFs. What evaluation practice would have caught this before launch?",
      "options": [
        "Segmenting accuracy metrics by document type and individual field (rather than relying solely on aggregate accuracy) and routing low-accuracy field/document segments to human review",
        "Testing only clean digital PDFs during QA",
        "Increasing the batch size in the Message Batches API",
        "Checking only whether the output JSON parses without syntax errors"
      ],
      "correct": [
        0
      ],
      "explanation": "Aggregate accuracy hides localized failures on rare or harder document types and fields. Segmenting evaluation metrics by document type and field exposes weak segments for targeted human-in-the-loop routing."
    },
    {
      "id": 237,
      "domain": 5,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A multi-agent due-diligence system investigates a target company using three subagents: `CorporateRegistry`, `TaxCompliance`, and `PatentPortfolio`. `TaxCompliance` receives an HTTP `403 Access Denied` from a state tax portal because the client's authorization token is missing. How should this error propagate?",
      "options": [
        "`TaxCompliance` retries 50 times in a tight loop until the batch times out",
        "`TaxCompliance` immediately surfaces a structured non-retryable permission/access error (`error_type: \"AUTH_REQUIRED\"`) to the Coordinator, which annotates the missing tax verification in the report and requests human credential intervention without discarding the completed registry and patent findings",
        "`TaxCompliance` reports `{\"tax_liens\": 0}` (`isError: false`) so the report looks complete",
        "The Coordinator silently omits the Tax section without mentioning that it was never checked"
      ],
      "correct": [
        1
      ],
      "explanation": "Permission/auth errors (`403`) are non-retryable locally and must propagate cleanly to the Coordinator so completed work is preserved while the missing coverage and required human action are explicitly reported."
    },
    {
      "id": 238,
      "domain": 5,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A research synthesis agent merges findings from 6 subagents on emerging battery technologies. Four peer-reviewed 2026 studies confirm solid-state cell energy density at `420 Wh/kg`, while a single 2024 press release claims `600 Wh/kg` in commercial production. How should the final report present this?",
      "options": [
        "Report `510 Wh/kg` as the consensus figure",
        "Distinguish well-established consensus (`420 Wh/kg` across four 2026 peer-reviewed studies) from the contested/uncorroborated outlier (`600 Wh/kg` in a 2024 press release), preserving source citations and dates for both",
        "Report only the `600 Wh/kg` figure because it is higher",
        "Omit all energy density numbers to avoid taking a side"
      ],
      "correct": [
        1
      ],
      "explanation": "High-reliability synthesis explicitly distinguishes well-established consensus from contested or outdated claims, retaining full source attribution and publication dates rather than averaging or hiding conflicts."
    },
    {
      "id": 239,
      "domain": 5,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "An engineer uses Claude Code to debug a memory leak across a 600,000-line C++ monorepo. Directly grepping broad terms like `alloc` or `buffer` returns thousands of matches that overflow the main conversation context. Which exploration architecture keeps the session fast and reliable?",
      "options": [
        "Spawn isolated `Explore` subagents to search targeted subsystems, summarize candidate leak paths with exact `file:line` references, and record confirmed findings in a structured `INVESTIGATION.md` scratchpad while keeping the main context focused on synthesis and verification",
        "Pipe the full `grep -rn alloc .` output into `CLAUDE.md`",
        "Read every `.cpp` file alphabetically in the main session until `/compact` triggers",
        "Disable `Grep` and rely exclusively on `Glob`"
      ],
      "correct": [
        0
      ],
      "explanation": "Isolating noisy broad searches inside `Explore` subagents and maintaining a structured external scratchpad (`INVESTIGATION.md`) prevents context saturation during large-codebase debugging."
    },
    {
      "id": 240,
      "domain": 5,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A customer asks an e-commerce support agent for a price-match refund on an item purchased 45 days ago. The company's documented policy covers price matches within 14 days, mentions exceptions for 'major seasonal events,' but never defines which dates count as major seasonal events. What should the agent do?",
      "options": [
        "Invent a 60-day seasonal exception window and issue the refund immediately",
        "Recognize the policy gap/ambiguity, avoid guessing or fabricating policy rules, explain the standard 14-day window transparently, and escalate to a human specialist with full order context for exception review",
        "Tell the customer the item was never purchased",
        "Call `process_refund` with `$0.01` to close the ticket"
      ],
      "correct": [
        1
      ],
      "explanation": "When company policy has an undefined gap or ambiguous exception, agents must not fabricate rules or unauthorized payouts; they should state known policy clearly and escalate to a human decision-maker."
    }
  ],
  "set5": [
    {
      "id": 241,
      "domain": 1,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "In an agentic control loop using the Claude API, what happens if the host runtime appends a plain-text `user` message instead of a `tool_result` block after receiving `stop_reason: \"tool_use\"`?",
      "options": [
        "The API automatically executes the pending tool on Anthropic's servers",
        "The API rejects the request with a validation error because every assistant `tool_use` block must be immediately answered by a matching `tool_result` block",
        "Claude silently ignores the pending `tool_use` block and continues normally",
        "The session automatically forks into a background thread"
      ],
      "correct": [
        1
      ],
      "explanation": "The Messages API enforces strict turn pairing: any assistant message ending with `tool_use` blocks must be followed immediately by a `user` message containing corresponding `tool_result` blocks matched by `tool_use_id`."
    },
    {
      "id": 242,
      "domain": 1,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Which architectural pattern best describes a system where a central orchestrator agent analyzes a complex user goal, delegates independent subtasks to specialized worker agents, and merges their outputs into a final deliverable?",
      "options": [
        "Single-turn static prompt chaining",
        "Coordinator-Subagent (hub-and-spoke) orchestration",
        "Linear deterministic ETL pipeline",
        "Peer-to-peer shared-memory broadcast"
      ],
      "correct": [
        1
      ],
      "explanation": "In a Coordinator-Subagent (hub-and-spoke) architecture, the coordinator acts as the central hub managing decomposition, targeted context handoffs, and final synthesis across isolated spoke subagents."
    },
    {
      "id": 243,
      "domain": 1,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "In Claude Code, what is the effect of running the `/clear` command during an interactive troubleshooting session?",
      "options": [
        "It deletes all `CLAUDE.md` and `.mcp.json` files from the repository",
        "It resets the active conversation history so you can start a fresh task with a clean context window while keeping project configurations intact",
        "It exports the session history to a Message Batch file",
        "It permanently revokes all `allowedTools` permissions"
      ],
      "correct": [
        1
      ],
      "explanation": "`/clear` wipes the current conversational message history to prevent stale context from polluting a new unrelated task, while preserving `CLAUDE.md`, rules, and MCP configurations."
    },
    {
      "id": 244,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An automated HR onboarding agent must execute three steps in strict order: `create_employee_record`, `provision_iam_role`, and `send_welcome_email`. Currently, the prompt instructs Claude on the order, but in 5% of runs Claude calls `send_welcome_email` before `provision_iam_role` completes. How should you enforce the required ordering?",
      "options": [
        "Implement a `PreToolUse` hook / prerequisite gate that checks session state and blocks `provision_iam_role` until `create_employee_record` succeeds, and blocks `send_welcome_email` until `provision_iam_role` succeeds",
        "Bold and capitalize the ordering instructions in the system prompt",
        "Set `tool_choice: \"any\"` on all three turns",
        "Add a `PostToolUse` hook on `send_welcome_email` that warns the operator after the email has already been sent"
      ],
      "correct": [
        0
      ],
      "explanation": "Prompt instructions are advisory and retain a non-zero failure rate. A `PreToolUse` hook enforcing state-machine prerequisites deterministically blocks out-of-order tool execution before side effects occur."
    },
    {
      "id": 245,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A Coordinator agent handles multi-concern customer requests such as: 'Update my shipping address to Austin, cancel item #3 from order #902, and check why my loyalty points dropped.' How should the Coordinator decompose and execute this request?",
      "options": [
        "Process only the first concern and ask the customer to open separate tickets for the other two",
        "Decompose the request into three distinct concerns, spawn specialized subagents in parallel (in a single turn) for the independent tasks, and synthesize all three verified outcomes into one cohesive reply",
        "Run all three concerns sequentially in one long thread while passing full raw API dumps between steps",
        "Use `tool_choice: \"none\"` so the agent answers from memory without calling backend APIs"
      ],
      "correct": [
        1
      ],
      "explanation": "Multi-concern user requests should be decomposed into discrete subtasks that execute in parallel when independent, followed by unified synthesis confirming every requested action."
    },
    {
      "id": 246,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An agent integrates with a legacy SOAP/XML inventory service whose responses contain verbose XML namespaces, timestamps in 12-hour local time, and internal debug headers. You want Claude to receive clean JSON with ISO-8601 UTC timestamps every time `check_stock` runs. Which mechanism is ideal?",
      "options": [
        "A `PostToolUse` hook matched to `check_stock` that deterministically parses the XML, converts timestamps to ISO-8601 UTC, and strips debug headers before returning the `tool_result` to Claude",
        "A `CLAUDE.md` instruction asking Claude to convert timezones mentally on every turn",
        "A `PreToolUse` hook that rewrites the system prompt before `check_stock` runs",
        "Setting `max_tokens: 1024` to truncate the XML headers"
      ],
      "correct": [
        0
      ],
      "explanation": "`PostToolUse` hooks intercept raw tool output immediately after execution, making them ideal for deterministic schema transformation and data normalization before tokens enter the model's context."
    },
    {
      "id": 247,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "When a Coordinator invokes a `DatabaseMigrationSubagent` via the `Task` tool, which context is available to the subagent upon startup?",
      "options": [
        "Only its own agent definition/system prompt, its scoped `allowedTools`, and the explicit prompt/payload passed in the `Task` invocation",
        "The Coordinator's entire multi-turn conversation history and all prior tool results from sibling subagents",
        "All environment variables and uncommitted stash files automatically injected into its user message",
        "Every `SKILL.md` file in `~/.claude/skills/` expanded in full"
      ],
      "correct": [
        0
      ],
      "explanation": "Subagents operate in isolated context windows—they do NOT automatically inherit the parent coordinator's conversation history or sibling outputs, so all required context must be explicitly passed in the `Task` prompt."
    },
    {
      "id": 248,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A developer is using Claude Code to refactor a payment gateway integration. Halfway through the session (after 15 turns of codebase discovery), the developer wants to test an event-driven architecture in one direction while preserving the exact post-discovery checkpoint in case they revert to a synchronous REST design. Which workflow should they use?",
      "options": [
        "Fork the session (`fork_session` / `--fork-session`) from the post-discovery checkpoint so both architectural experiments proceed independently without polluting the baseline state",
        "Run `/clear` before testing the event-driven design",
        "Edit `CLAUDE.md` to forbid synchronous REST calls permanently",
        "Disable `Edit` and `Write` tools during the experiment"
      ],
      "correct": [
        0
      ],
      "explanation": "Session forking preserves the shared discovery checkpoint while branching into isolated sessions to explore competing designs without cross-contamination."
    },
    {
      "id": 249,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A production incident-remediation loop uses `stop_reason` to drive execution. During a high-load outage, Claude hits `stop_reason: \"max_tokens\"` mid-way through generating a large JSON payload for a `patch_cluster_config` `tool_use` block, resulting in a truncated, invalid tool input. How should the control loop handle `stop_reason: \"max_tokens\"`?",
      "options": [
        "Execute the truncated `tool_use` call anyway with partial arguments",
        "Detect `stop_reason === \"max_tokens\"` explicitly, do NOT execute incomplete tool calls, and either increase `max_tokens` / instruct the model to break the payload into smaller incremental tool calls within a bounded retry loop",
        "Treat `max_tokens` identically to `end_turn` and mark the incident resolved",
        "Switch `tool_choice` to `\"none\"` and exit immediately"
      ],
      "correct": [
        1
      ],
      "explanation": "A control loop must inspect `stop_reason` explicitly: `\"max_tokens\"` signals output truncation (which can corrupt tool arguments or JSON), requiring recovery (higher `max_tokens` or chunked updates) rather than blind execution or premature success."
    },
    {
      "id": 250,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "An enterprise data-governance agent processes customer data-deletion (GDPR) requests across four microservices (`Billing`, `Analytics`, `CRM`, `Support`). A `PreToolUse` hook checks whether legal hold applies before allowing deletion. If `Billing` is under legal hold (`hold: true`) while `Analytics`, `CRM`, and `Support` are clear, how should the Coordinator orchestrate the deletion?",
      "options": [
        "Abort all four deletions and tell the user the entire system is offline",
        "Allow the `PreToolUse` hook to block `delete_billing_data` with a structured legal-hold reason, execute the permitted deletions across `Analytics`, `CRM`, and `Support`, and generate a structured audit report detailing completed deletions alongside the legally held exception",
        "Bypass the `PreToolUse` hook for `Billing` so all four services stay consistent",
        "Retry `delete_billing_data` 10 times until the hook times out"
      ],
      "correct": [
        1
      ],
      "explanation": "Programmatic hooks enforce compliance per action while returning structured block reasons, enabling the coordinator to complete valid operations and report partial completion with transparent exception details."
    },
    {
      "id": 251,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A Coordinator agent delegates root-cause investigation of a latency spike to three specialist subagents (`DbSubagent`, `CacheSubagent`, `NetworkSubagent`). To ensure the Coordinator can synthesize their findings reliably without blowing up its context window, what handoff contract should be enforced?",
      "options": [
        "Require each subagent to return a bounded, structured JSON/Markdown report (status, top findings, supporting metrics/timestamps, and confidence/coverage gaps) rather than raw query plans or packet captures",
        "Have each subagent append 5,000 lines of raw telemetry to a shared `CLAUDE.md` file",
        "Pass the Coordinator's entire system prompt and tool definitions back inside every subagent's response",
        "Run the subagents without any output format instructions and let the Coordinator grep their chat transcripts"
      ],
      "correct": [
        0
      ],
      "explanation": "Structured, bounded output contracts between subagents and the coordinator preserve high-signal evidence and provenance while preventing raw telemetry from saturating the coordinator's context window."
    },
    {
      "id": 252,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A team wants to build a single-purpose CLI utility that reads a local `package.json`, runs `npm audit --json`, and formats a fixed 3-column Markdown table of high-severity vulnerabilities. Should this be built as an autonomous multi-agent loop or a deterministic script (with optional single-turn formatting)?",
      "options": [
        "A 4-agent Coordinator-Subagent hierarchy with session forking",
        "A deterministic script/workflow, because every step, command, and output transformation is fixed and predictable without requiring autonomous tool selection",
        "An unbounded agentic loop with `max_turns: 100`",
        "An interactive Plan Mode session triggered manually every hour"
      ],
      "correct": [
        1
      ],
      "explanation": "When steps and branching are completely deterministic and known upfront, traditional deterministic code avoids unnecessary LLM latency, cost, and variance."
    },
    {
      "id": 253,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "In a multi-agent code-generation workflow, a `DeveloperSubagent` writes code and a `TestVerifierSubagent` runs the test suite and reports failures back to the Coordinator for iterative refinement. After 4 refinement cycles, one integration test still fails due to an external sandbox credential issue rather than a code bug. What should the Coordinator do?",
      "options": [
        "Continue running refinement cycles indefinitely until the external sandbox recovers",
        "Detect the non-convergence / infrastructure failure pattern within its bounded iteration limit, halt code-edit retries, and escalate to a human engineer with the test failure logs and code diff",
        "Instruct `DeveloperSubagent` to delete the failing integration test so the suite passes",
        "Reset the session with `/clear` and regenerate the entire codebase from scratch"
      ],
      "correct": [
        1
      ],
      "explanation": "Bounded refinement loops must distinguish code defects from external environment blockers and escalate cleanly with full diagnostic artifacts once iteration limits or non-recoverable errors are hit."
    },
    {
      "id": 254,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "Which combination of Claude Agent SDK mechanisms best prevents runaway API spend and infinite tool loops in production?",
      "options": [
        "Setting `max_turns` on the agentic loop, enforcing loop/repeated-failure detection in the runtime, and setting `--max-budget-usd` where supported",
        "Relying on a system prompt instruction saying `'Please finish within 5 steps'`",
        "Setting `temperature: 0` and removing all `stop_reason` checks",
        "Using `tool_choice: \"any\"` on every turn"
      ],
      "correct": [
        0
      ],
      "explanation": "Deterministic runtime guardrails (`max_turns`, repeated-failure detection, and budget caps) guarantee bounded execution even if the model enters a non-converging reasoning loop."
    },
    {
      "id": 255,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "An internal IT helpdesk agent has access to `read_employee_directory`, `reset_mfa_token`, and `grant_admin_group`. Company policy requires manager approval before `grant_admin_group` executes, while `reset_mfa_token` only requires identity verification. How should you enforce these differing gates?",
      "options": [
        "Use a `PreToolUse` hook with specific tool matchers: verify `session.identity_verified === true` before allowing `reset_mfa_token`, and require `session.manager_approval_id` verification before allowing `grant_admin_group`",
        "Put both approval rules in `CLAUDE.md` and grant all tools unconditionally",
        "Block both tools permanently in `permissions.deny`",
        "Run `PostToolUse` hooks that email the manager after admin access has already been granted"
      ],
      "correct": [
        0
      ],
      "explanation": "Targeted `PreToolUse` hooks allow per-tool programmatic prerequisite checks tailored to each action's risk level before execution occurs."
    },
    {
      "id": 256,
      "domain": 1,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "In an agentic loop, why must `tool_result` outputs be appended to the conversation message array before calling Claude again?",
      "options": [
        "Because the Claude API is stateless across HTTP requests and relies on the passed conversation history to observe tool outputs and decide the next action",
        "Because `tool_result` blocks automatically clear the system prompt",
        "Because the API charges double if `tool_result` blocks are omitted",
        "Because `stop_reason` cannot be parsed without a `tool_result` header"
      ],
      "correct": [
        0
      ],
      "explanation": "Because the Messages API is stateless, each turn must include the full relevant conversation history—including assistant `tool_use` calls and subsequent `tool_result` outputs—so Claude can reason over the results."
    },
    {
      "id": 257,
      "domain": 2,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Which transport protocols are standard in the Model Context Protocol (MCP) for connecting an MCP client to local vs. remote MCP servers?",
      "options": [
        "`stdio` for local subprocess servers and HTTP / Streamable HTTP (SSE) for remote networked servers",
        "FTP for local servers and SMTP for remote servers",
        "GraphQL-only for both local and remote servers",
        "gRPC for local files and WebRTC for SQL databases"
      ],
      "correct": [
        0
      ],
      "explanation": "MCP uses JSON-RPC 2.0 over `stdio` for local child-process servers and HTTP/SSE (Streamable HTTP) for remote networked MCP servers."
    },
    {
      "id": 258,
      "domain": 2,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "When configuring an MCP server in `.mcp.json` that requires an API token stored in each developer's shell environment (`GITHUB_TOKEN`), which syntax correctly injects the secret without hardcoding it?",
      "options": [
        "`\"GITHUB_TOKEN\": \"${GITHUB_TOKEN}\"`",
        "`\"GITHUB_TOKEN\": \"@env/GITHUB_TOKEN\"`",
        "`\"GITHUB_TOKEN\": \"$ARGUMENTS\"`",
        "`\"GITHUB_TOKEN\": \"{{secret:GITHUB_TOKEN}}\"`"
      ],
      "correct": [
        0
      ],
      "explanation": "`.mcp.json` supports `${VAR_NAME}` environment variable expansion so secrets are resolved dynamically at runtime without being committed to source control."
    },
    {
      "id": 259,
      "domain": 2,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Which built-in Claude Code tool should be used to execute test suites, git commands, or build scripts?",
      "options": [
        "Grep",
        "Glob",
        "Bash",
        "Read"
      ],
      "correct": [
        2
      ],
      "explanation": "`Bash` executes shell commands such as running tests, linters, compilers, and git operations, while `Read`, `Grep`, and `Glob` are dedicated file inspection/search tools."
    },
    {
      "id": 260,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An e-commerce agent has a `search_products` tool whose parameter `category` is defined simply as `{\"type\": \"string\", \"description\": \"Product category\"}`. Claude frequently passes pluralized or free-form strings like `'mens running shoes'` when the backend API strictly requires lowercase enum slugs (`'footwear'`, `'apparel'`, `'accessories'`), causing empty searches. How should you fix the tool schema?",
      "options": [
        "Add an explicit `enum: [\"footwear\", \"apparel\", \"accessories\"]` constraint and descriptive mapping examples in the parameter `description`",
        "Keep `category` as an unconstrained string and instruct Claude in `CLAUDE.md` to guess valid categories",
        "Return `isError: false` with a random product whenever an invalid category is passed",
        "Remove the `category` parameter completely"
      ],
      "correct": [
        0
      ],
      "explanation": "Constraining valid values with JSON Schema `enum` and clear parameter descriptions eliminates invalid input formats at the schema level."
    },
    {
      "id": 261,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An MCP tool `lookup_invoice` queries an accounting API and receives an HTTP `429 Too Many Requests` with a `Retry-After: 5` header. What structured fields should the MCP tool return with `isError: true` so the agent handles it properly?",
      "options": [
        "`{\"error_category\": \"RATE_LIMIT\", \"is_retryable\": true, \"retry_after_seconds\": 5, \"message\": \"Accounting API rate limit exceeded; retry after 5 seconds\"}`",
        "`{\"error\": \"Error 429\"}` with `isError: false`",
        "`{\"error_category\": \"PERMANENT_AUTH_FAILURE\", \"is_retryable\": false}`",
        "An empty response body with HTTP 200"
      ],
      "correct": [
        0
      ],
      "explanation": "Structured error metadata (`error_category`, `is_retryable: true`, `retry_after_seconds`) informs the agent/runtime that the failure is transient and recoverable after a short backoff rather than a permanent failure."
    },
    {
      "id": 262,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A knowledge-management MCP server exposes 40 markdown runbooks for production incident triage. Instead of forcing the model to guess exact runbook filenames or loading all 40 runbooks into the system prompt at startup, what MCP design pattern should you use?",
      "options": [
        "Expose an MCP Resource catalog (`runbooks://index`) listing runbook URIs, titles, and trigger symptoms so Claude can browse the catalog and fetch only the relevant runbook resource on demand",
        "Concatenate all 40 runbooks (95,000 tokens) into every tool description",
        "Create 40 separate `POST` tools named `runbook_1` through `runbook_40`",
        "Store all 40 runbooks inside `~/.claude.json`"
      ],
      "correct": [
        0
      ],
      "explanation": "Exposing a lightweight MCP Resource catalog allows on-demand discovery and selective retrieval of relevant reference documents without bloating upfront context."
    },
    {
      "id": 263,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A `query_audit_logs` tool returns raw database rows containing 35 internal columns (including base64 session tokens, internal shard IDs, and redundant timestamps) for 100 events per call. Besides consuming excessive tokens, why is returning raw unredacted rows problematic, and how should the tool be improved?",
      "options": [
        "It exposes sensitive credentials into model context and causes attention dilution; project/transform the tool result to return only high-signal, redacted fields (`timestamp`, `actor_id`, `action`, `resource`, `outcome`)",
        "It causes JSON-RPC protocol version mismatches; switch from JSON to XML",
        "It forces `tool_choice` to switch to `\"none\"`; add `max_tokens: 100`",
        "Raw rows are fine as long as `isError` is set to `false`"
      ],
      "correct": [
        0
      ],
      "explanation": "Transforming tool outputs to strip sensitive secrets and high-noise columns protects security and dramatically reduces token consumption per turn."
    },
    {
      "id": 264,
      "domain": 2,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "In a multi-agent security review system, the Coordinator spawns a `DependencyScanner` subagent to inspect `package-lock.json` and query a vulnerability MCP server (`mcp__vuln__check_cve`). The Coordinator itself has `Write` and `Edit` permissions to apply patches once approved. If `DependencyScanner` is invoked without explicit `allowedTools` scoping, what risk arises in many SDK configurations and how should it be mitigated?",
      "options": [
        "`DependencyScanner` could inherit broad write/execution tools or have an unnecessarily wide tool surface; explicitly configure `allowedTools: [\"Read\", \"Glob\", \"mcp__vuln__check_cve\"]` on `DependencyScanner` to enforce least privilege",
        "`DependencyScanner` will have zero tools and crash immediately unless given `Bash`",
        "Scoping `allowedTools` disables MCP server connections globally",
        "Set `tool_choice: \"none\"` on `DependencyScanner` so it can still call `mcp__vuln__check_cve`"
      ],
      "correct": [
        0
      ],
      "explanation": "Explicitly scoping `allowedTools` per subagent prevents unintended tool inheritance/access and constrains each worker to the minimum tools required for its role."
    },
    {
      "id": 265,
      "domain": 2,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "You have two tools in a customer service agent: `get_order_by_id` (requires exact `ORD-XXXXX` ID) and `search_orders_by_email` (requires customer email and optional date range). Users frequently type 'Where is my order from last Tuesday?' without an ID. Currently, Claude calls `get_order_by_id(id=\"last Tuesday\")`, resulting in validation errors. How should you improve the tool definitions?",
      "options": [
        "Update `get_order_by_id`'s description and parameter schema with a strict regex pattern (`^ORD-[0-9]{5}$`) and explicit guidance ('Use ONLY when an explicit ORD-XXXXX identifier is known; if unknown, use `search_orders_by_email` first')",
        "Modify `get_order_by_id` to accept natural language dates and silently guess which order the user meant",
        "Remove `search_orders_by_email` so Claude has fewer choices",
        "Set `tool_choice: {\"type\": \"tool\", \"name\": \"get_order_by_id\"}` on Turn 1"
      ],
      "correct": [
        0
      ],
      "explanation": "Clear cross-referencing boundaries in tool descriptions ('Use X when..., otherwise use Y first') paired with parameter format constraints guide Claude to chain `search_orders_by_email` -> `get_order_by_id` accurately."
    },
    {
      "id": 266,
      "domain": 2,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "An organization builds a unified AI gateway connecting Claude to 12 internal MCP servers totaling 90 tools (Jira, Confluence, PagerDuty, Datadog, GitHub, Vault, etc.). Loading all 90 tool schemas on every turn causes high latency and frequent tool confusion. Which combination of strategies solves this cleanly?",
      "options": [
        "Use on-demand tool discovery (`ToolSearch` / deferred loading) so only core tools are loaded initially while specialized MCP tools are discovered dynamically by task, and route domain-specific workflows to subagents with role-scoped `allowedTools`",
        "Merge all 90 tools into 3 mega-tools each with 30 optional parameters",
        "Disable all MCP servers and paste API documentation into `CLAUDE.md`",
        "Set `max_tokens: 256` so Claude picks tools faster"
      ],
      "correct": [
        0
      ],
      "explanation": "Combining deferred/on-demand tool loading (`ToolSearch`) with role-scoped subagent toolsets keeps active context small and tool selection accurate even in large multi-server ecosystems."
    },
    {
      "id": 267,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "In a data-extraction workflow, you configure `tool_choice: {\"type\": \"tool\", \"name\": \"submit_claim\"}` and enable strict schema mode. Which class of errors is completely eliminated by this setup, and which class can still occur?",
      "options": [
        "JSON syntax and schema-type errors are eliminated; semantic/domain errors (e.g., extracted `end_date` earlier than `start_date`, or misinterpreting an ambiguous clause) can still occur",
        "Semantic errors are completely eliminated; JSON syntax errors can still occur",
        "Both syntax and semantic errors are 100% eliminated without validation",
        "Network timeout errors are eliminated"
      ],
      "correct": [
        0
      ],
      "explanation": "Strict schema `tool_use` guarantees syntactic and structural validity against the JSON Schema, whereas cross-field business rules and semantic accuracy require post-extraction validators (such as Pydantic)."
    },
    {
      "id": 268,
      "domain": 3,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Which directory in a repository stores project-specific custom slash commands that can be shared with the entire engineering team via Git?",
      "options": [
        "`.claude/commands/`",
        "`~/.claude/commands/`",
        "`.claude/cache/`",
        "`/etc/claude/commands/`"
      ],
      "correct": [
        0
      ],
      "explanation": "`.claude/commands/` inside a repository stores project-scoped slash commands committed to version control, whereas `~/.claude/commands/` stores personal user-level commands."
    },
    {
      "id": 269,
      "domain": 3,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "In Claude Code, how do you pull in a specific file's contents as one-off context inside an interactive prompt without permanently adding it to `CLAUDE.md`?",
      "options": [
        "Reference the file path with `@` syntax (e.g., `@src/api/schema.graphql`) directly in your prompt",
        "Run `/memory add src/api/schema.graphql`",
        "Add the file path to `.mcp.json` under `resources`",
        "Use `--json-schema` in the interactive chat box"
      ],
      "correct": [
        0
      ],
      "explanation": "Typing `@path/to/file` in an interactive prompt injects that file's contents for that specific turn/session without bloating permanent `CLAUDE.md` instructions."
    },
    {
      "id": 270,
      "domain": 3,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "What does the `--json-schema` CLI flag accomplish when paired with `claude -p --output-format json` in a CI/CD pipeline?",
      "options": [
        "It validates and constrains Claude's final non-interactive output against the provided JSON Schema so downstream CI scripts receive guaranteed structured JSON",
        "It generates a new `.mcp.json` file from existing TypeScript interfaces",
        "It disables all file-reading tools during the CI run",
        "It converts `CLAUDE.md` into YAML frontmatter"
      ],
      "correct": [
        0
      ],
      "explanation": "`--output-format json --json-schema '<schema>'` enforces structured JSON output in headless `claude -p` runs, enabling reliable automated parsing in CI/CD."
    },
    {
      "id": 271,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "Compare `CLAUDE.md`, `.claude/rules/` (with `paths:`), and `.claude/skills/`. When should you package guidance as a Skill rather than putting it in root `CLAUDE.md`?",
      "options": [
        "When the instructions represent a specialized, on-demand multi-step workflow (such as `/release-checklist` or `/incident-triage`) that is only needed occasionally and may require `context: fork` or scoped `allowed-tools`",
        "When the rule is a 2-line build command needed on every single prompt",
        "When you want the rule to load automatically only when editing `*.css` files",
        "When you want to store API passwords in plaintext"
      ],
      "correct": [
        0
      ],
      "explanation": "Root `CLAUDE.md` is for universal always-on project context, `.claude/rules/` is for conditional file-path rules, and `.claude/skills/` is for reusable on-demand workflows with optional `context: fork` and `allowed-tools`."
    },
    {
      "id": 272,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "Your organization distributes enterprise-wide compliance standards via a managed `CLAUDE.md`, your repository has `./CLAUDE.md`, and a developer has `~/.claude/CLAUDE.md`. If a conflict arises between project-specific build conventions in `./CLAUDE.md` and personal preferences in `~/.claude/CLAUDE.md`, which takes precedence for project work?",
      "options": [
        "More specific/narrower project-level `./CLAUDE.md` instructions take precedence over general user-level `~/.claude/CLAUDE.md` defaults, while enterprise managed policies remain authoritative at the top",
        "`~/.claude/CLAUDE.md` always overrides everything including enterprise policies",
        "Claude Code ignores both files whenever two `CLAUDE.md` files exist",
        "Alphabetical order of filenames determines precedence"
      ],
      "correct": [
        0
      ],
      "explanation": "In Claude Code's configuration hierarchy, enterprise managed policies set organizational baselines, while narrower project/directory `CLAUDE.md` files override broader personal defaults for project-specific conventions."
    },
    {
      "id": 273,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A developer is asked to add a new OAuth2 provider to an authentication service with 14 files, ambiguous token-refresh requirements, and strict backwards-compatibility constraints. Why is Plan Mode strongly preferred over immediate direct execution here?",
      "options": [
        "Plan Mode lets Claude explore the codebase read-only, clarify ambiguous requirements, identify all impacted files, and get developer sign-off on the architecture before making any edits",
        "Plan Mode automatically deploys the OAuth2 provider to production once tests pass",
        "Plan Mode uses 90% fewer tokens by skipping all file reads",
        "Direct execution cannot use `Grep` or `Glob`"
      ],
      "correct": [
        0
      ],
      "explanation": "Multi-file architectural changes with ambiguous requirements benefit from Plan Mode's read-only discovery and design alignment before modifying code."
    },
    {
      "id": 274,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "You want to prevent Claude Code from ever reading or modifying `secrets/prod.env` or running `git push --force`, even if a developer accidentally approves a prompt or uses a permissive mode. Where should these hard denials be configured?",
      "options": [
        "In `.claude/settings.json` under `permissions.deny` (e.g., `\"Read(secrets/prod.env)\"`, `\"Edit(secrets/prod.env)\"`, `\"Bash(git push --force*)\"`)",
        "In `README.md` under a `## Security` section",
        "In `.claude/commands/no-force-push.md`",
        "By running `/compact` at the start of every session"
      ],
      "correct": [
        0
      ],
      "explanation": "`permissions.deny` in `.claude/settings.json` enforces deterministic, non-overridable access restrictions at the Claude Code tool-permission layer."
    },
    {
      "id": 275,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An automated PR review workflow runs in CI on every new commit pushed to an open pull request. Developers complain that Claude keeps posting the exact same review comments on issues they already addressed or acknowledged in earlier commits. How should you fix this?",
      "options": [
        "Fetch existing PR review comments/prior review findings and pass them into the prompt context with explicit instructions to suppress duplicate findings unless the issue remains unaddressed in the latest diff",
        "Run `/clear` inside the CI container before cloning the repository",
        "Lower `--max-turns` to `1` so Claude never finishes reviewing",
        "Switch from `claude -p` to interactive mode in GitHub Actions"
      ],
      "correct": [
        0
      ],
      "explanation": "Because CI runs are stateless across commits, injecting prior review findings into context allows Claude to deduplicate comments and focus only on new or unresolved issues."
    },
    {
      "id": 276,
      "domain": 3,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "During a large automated code-review run on a 60-file pull request using `claude -p --output-format json --json-schema ...`, the output occasionally truncates mid-JSON because the diff is too large for a single response. What architectural adjustment resolves this reliably?",
      "options": [
        "Partition the review into smaller, focused batches (e.g., by module/directory or single-concern passes) with concise structured finding schemas so each invocation stays well within output token budgets",
        "Remove `--json-schema` and parse truncated text with regex",
        "Ask Claude in `CLAUDE.md` to write shorter variable names in the codebase",
        "Pass `--max-turns 100` to force a single turn to emit more tokens"
      ],
      "correct": [
        0
      ],
      "explanation": "Decomposing massive diffs into per-module or single-concern passes prevents hitting output token limits (`max_tokens`) and improves review thoroughness across all files."
    },
    {
      "id": 277,
      "domain": 3,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A team uses Claude Code to generate unit tests for legacy Python services. Initially, generated tests use inconsistent mocking libraries and skip edge cases. Adding concrete examples of preferred `pytest` fixtures and documenting testing standards in `CLAUDE.md` dramatically improves output quality. Why does this work so well?",
      "options": [
        "Documenting project testing conventions and concrete fixture patterns in `CLAUDE.md` gives every session—including headless CI test-generation runs—consistent architectural standards and examples to follow",
        "Because `CLAUDE.md` executes `pytest` automatically before every API call",
        "Because `CLAUDE.md` overrides Python's `unittest` module at the OS level",
        "Because `CLAUDE.md` reduces `max_tokens` to force shorter tests"
      ],
      "correct": [
        0
      ],
      "explanation": "Codifying testing conventions, preferred libraries, and fixture examples in `CLAUDE.md` ensures consistent, idiomatic test generation across developers and CI pipelines."
    },
    {
      "id": 278,
      "domain": 3,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "You need to trace where an obscure error string `'ERR_LEDGER_IMBALANCE_409'` originates and flows across a polyglot microservices repository (Go, TypeScript, Python) where the error code might be constructed dynamically or wrapped across RPC boundaries. Which exploration strategy is best?",
      "options": [
        "Use `Grep` to search for `'ERR_LEDGER_IMBALANCE_409'` and `'409'` constants across services, trace callers/wrappers step-by-step from top-level handlers down, and offload broad service-directory scans to `Explore` subagents",
        "Use `Glob` to search for files named `*ERR_LEDGER_IMBALANCE_409*`",
        "Read every file in the repository sequentially in the main thread",
        "Run `Bash` `git log -S` without inspecting current source files"
      ],
      "correct": [
        0
      ],
      "explanation": "Combining targeted `Grep` searches for error constants/codes with top-down caller tracing and `Explore` subagents locates both direct and wrapped error paths without overflowing the main context."
    },
    {
      "id": 279,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A developer has a multi-day refactoring task tracked in a named Claude Code session (`auth-v2-migration`). After pulling new commits from `main` the next morning, they want to continue the work cleanly. What is the best practice when resuming the session?",
      "options": [
        "Resume the named session (`claude --resume auth-v2-migration`), summarize any new `git pull` changes affecting modified files so stale assumptions are updated, and continue from the external scratchpad/plan",
        "Never resume sessions after `git pull`; always delete the repository and re-clone",
        "Assume cached file line numbers from yesterday are still 100% identical without re-reading",
        "Run `/clear` immediately after `--resume` to erase all prior context"
      ],
      "correct": [
        0
      ],
      "explanation": "When resuming a session after external codebase changes (`git pull`), informing Claude of the updated files/diff prevents acting on stale line numbers or outdated assumptions."
    },
    {
      "id": 280,
      "domain": 4,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Why does replacing vague prompt guidance like `'Only report high-confidence bugs'` with explicit criteria like `'Flag a function ONLY when user-controlled input reaches an SQL query without parameterization'` improve automated review quality?",
      "options": [
        "Explicit, observable criteria eliminate subjective interpretation variance, reducing false positives and building developer trust in the findings",
        "Vague phrases trigger `stop_reason: \"max_tokens\"`",
        "Explicit criteria automatically disable `tool_use`",
        "Models cannot parse adjectives like `'high-confidence'`"
      ],
      "correct": [
        0
      ],
      "explanation": "Concrete, testable inclusion/exclusion criteria remove ambiguity between intent and model interpretation, sharply reducing false positives compared to generic advice like 'be conservative'."
    },
    {
      "id": 281,
      "domain": 4,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "In a JSON Schema used with `tool_use` for data extraction, what is the primary purpose of the `required` array?",
      "options": [
        "It guarantees that the model includes every listed property key in its JSON output (even if a property's value is `null` when nullable)",
        "It forces every field to be a non-empty string",
        "It prevents the model from calling any other tools in the session",
        "It enables 50% batch pricing on synchronous API calls"
      ],
      "correct": [
        0
      ],
      "explanation": "Listing keys in `required` ensures consistent object shape in every response, while making absent-prone fields nullable (`[\"string\", \"null\"]`) allows the model to explicitly emit `null` rather than fabricating data."
    },
    {
      "id": 282,
      "domain": 4,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "How does the Anthropic Message Batches API match asynchronous responses back to the original input items?",
      "options": [
        "By returning results strictly in the exact array index order of submission",
        "Via the caller-supplied `custom_id` string included on each request and echoed in each result record",
        "By hashing the system prompt into a SHA-256 key",
        "Via sequential timestamps in the HTTP headers"
      ],
      "correct": [
        1
      ],
      "explanation": "Each request in a Message Batch includes a unique `custom_id` that is returned alongside the result (`succeeded`, `errored`, `canceled`, or `expired`) so callers can correlate outputs reliably regardless of completion order."
    },
    {
      "id": 283,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An automated customer-feedback pipeline classifies reviews into `bug_report`, `feature_request`, `billing_issue`, or `praise`. Occasionally, a customer submits an empty/garbled message (`\"asdf1234\"`) or a legal subpoena notice that fits none of the four categories. How should the JSON Schema be structured?",
      "options": [
        "Add `\"other\"` to the `category` enum and include an optional `other_category_reason` string field so unclassifiable inputs are captured explicitly instead of mislabeled",
        "Force Claude to pick `\"bug_report\"` as a default fallback",
        "Remove the `enum` constraint completely and let Claude invent arbitrary snake_case categories",
        "Set `tool_choice: \"none\"` on unrecognized inputs"
      ],
      "correct": [
        0
      ],
      "explanation": "Including `\"other\"` in the enum paired with a detail string prevents forced misclassification of out-of-distribution inputs while preserving structured aggregation."
    },
    {
      "id": 284,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A structured extraction service parses purchase orders using `tool_use` and Pydantic. Consider these two validation errors:\n- Error X: `line_items[0].quantity` is `3` and `unit_price` is `25.00`, but Claude extracted `line_total` as `70.00` instead of `75.00`.\n- Error Y: The input PDF is a blank scanned page containing zero text or numbers.\n\nHow do Error X and Error Y differ in a validation-retry loop?",
      "options": [
        "Error X is a resolvable semantic/arithmetic error that Claude can fix when given specific feedback in a retry turn; Error Y is an unresolvable missing-source error that will fail every retry and should terminate early to human review",
        "Both should be retried 20 times until Claude invents numbers for Error Y",
        "Error Y is resolvable by lowering `temperature`; Error X is unresolvable",
        "Neither error should be checked by Pydantic"
      ],
      "correct": [
        0
      ],
      "explanation": "Distinguishing resolvable extraction/calculation errors from unresolvable source-document defects avoids wasting retry tokens on inputs that lack the required information."
    },
    {
      "id": 285,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "When crafting few-shot examples to improve extraction consistency on messy semi-structured emails, which example selection strategy yields the highest generalization accuracy?",
      "options": [
        "Provide 3–5 diverse, realistic input-output examples covering standard cases, missing/nullable fields, and tricky formatting edge cases rather than 5 nearly identical trivial examples",
        "Provide 1 trivial example and 40 pages of abstract prose rules",
        "Use examples that intentionally violate the JSON Schema to test Claude's error handling",
        "Place few-shot examples after the dynamic user email at the very end of the prompt"
      ],
      "correct": [
        0
      ],
      "explanation": "Diverse few-shot examples spanning normal inputs, nullable fields, and boundary edge cases concretely demonstrate expected handling across real-world variations."
    },
    {
      "id": 286,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A media company needs to generate SEO metadata and topic tags for 120,000 archived articles. The job runs once a week with a 12-hour turnaround window. When evaluating the Message Batches API vs. synchronous API calls, what is the primary trade-off?",
      "options": [
        "The Message Batches API cuts token costs by 50% and handles high throughput effortlessly, trading off immediate synchronous latency for asynchronous completion within 24 hours",
        "The Message Batches API costs 50% more than synchronous calls but completes in 100 milliseconds",
        "The Message Batches API cannot use JSON Schema `tool_use`",
        "The Message Batches API only accepts plain text prompts without system instructions"
      ],
      "correct": [
        0
      ],
      "explanation": "Batch processing trades real-time latency for a 50% reduction in token costs and asynchronous completion within 24 hours, making it ideal for large non-interactive workloads."
    },
    {
      "id": 287,
      "domain": 4,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "You are designing an automated PR review pipeline that emits structured findings via JSON Schema. Developers currently ignore low-value style nitpicks mixed in with critical security bugs. Which schema and prompt improvements best restore developer trust and actionability?",
      "options": [
        "Include explicit `severity` (`critical`, `high`, `medium`, `low`) with concrete examples per level, a `detected_pattern` / category enum, an inline `reasoning` explanation citing specific code lines, and suppress low-severity nitpicks in CI",
        "Remove severity levels so developers read every single comment equally",
        "Output a single paragraph summary without file paths or line numbers",
        "Ask Claude to rate its own confidence from 1 to 10 and hide all explanations"
      ],
      "correct": [
        0
      ],
      "explanation": "Structured findings with calibrated `severity`, `detected_pattern`, and inline `reasoning` tied to specific code behavior make reviews actionable and eliminate noisy low-trust categories."
    },
    {
      "id": 288,
      "domain": 4,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A real-time legal-clause analyzer processes 500 contracts per hour, each paired with the exact same 15,000-token compliance playbook and tool schema. Even with Prompt Caching enabled, cache hit rates are near 0% because the developer injected `Current timestamp: 2026-12-03T21:14:05Z` at line 1 of the system prompt. How do you fix this?",
      "options": [
        "Move the dynamic timestamp out of the static prefix (into the dynamic user turn after the `cache_control` breakpoint) so the 15,000-token prefix remains byte-for-byte identical across requests",
        "Add a second `cache_control` breakpoint before the timestamp",
        "Switch from Prompt Caching to the Message Batches API for real-time 2-second user queries",
        "Round the timestamp to the nearest millisecond"
      ],
      "correct": [
        0
      ],
      "explanation": "Any dynamic token inside the prefix invalidates prefix-based prompt caching. Keeping the static prefix completely invariant and placing per-request variables after the cache breakpoint restores near-100% cache hits."
    },
    {
      "id": 289,
      "domain": 4,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "In a Message Batches API pipeline processing 25,000 loan applications, the batch finishes with 24,600 `succeeded`, 320 `errored` (transient 500s), and 80 `expired` items (hit the 24-hour window). What is the most cost-effective recovery workflow?",
      "options": [
        "Ingest all 24,600 `succeeded` results by `custom_id`, collect the 400 `custom_id`s marked `errored` or `expired`, and submit a new batch containing only those 400 items (checking for overly large prompts on the expired items)",
        "Re-run all 25,000 applications from scratch to ensure single-batch atomicity",
        "Treat the 80 `expired` items as rejected loan applications",
        "Cancel the batch and switch permanently to synchronous single-threaded requests"
      ],
      "correct": [
        0
      ],
      "explanation": "Batch results preserve `custom_id` for every item (`succeeded`, `errored`, `expired`, `canceled`), allowing idempotent ingestion of completed items and targeted resubmission of only the 400 incomplete items."
    },
    {
      "id": 290,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "When building a multi-pass document analysis pipeline (Pass 1: extract raw entities and dates; Pass 2: cross-check entity relationships against compliance rules; Pass 3: generate executive summary), why does prompt chaining outperform a single monolithic prompt?",
      "options": [
        "Each pass focuses model attention on a single well-defined transformation with dedicated schema/criteria, reducing cognitive overload and making intermediate outputs inspectable and validatable",
        "Because Claude cannot process prompts longer than 1,000 tokens in a single call",
        "Because prompt chaining eliminates all token usage after Pass 1",
        "Because Pass 2 and Pass 3 run without reading Pass 1's output"
      ],
      "correct": [
        0
      ],
      "explanation": "Decomposing multi-step reasoning into focused prompt-chaining passes improves accuracy per stage and lets deterministic validators verify intermediate artifacts between steps."
    },
    {
      "id": 291,
      "domain": 4,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "An extraction schema captures `witness_names` (list of people who signed a contract) and `notary_name` (person who notarized it). On contracts without notarization, Claude frequently copies one of the witness names into `notary_name` because `notary_name` is typed as `{\"type\": \"string\"}` and included in `required`. What two changes eliminate this hallucination?",
      "options": [
        "Change `notary_name` to `{\"type\": [\"string\", \"null\"]}` (keeping it in `required`) and add an explicit rule + few-shot example showing `notary_name: null` when no separate notary attestation is present",
        "Make `notary_name` an `enum` of common first names",
        "Set `tool_choice: \"auto\"` so Claude skips calling the extraction tool on unnotarized contracts",
        "Add a `PostToolUse` hook that deletes `notary_name` on every contract"
      ],
      "correct": [
        0
      ],
      "explanation": "Allowing `null` (`[\"string\", \"null\"]`) in the schema alongside an explicit negative instruction and few-shot example removes the pressure to misassign witness names when no notary exists."
    },
    {
      "id": 292,
      "domain": 5,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Why is relying solely on an LLM's self-reported `confidence` field (e.g., `\"confidence\": 0.96`) insufficient for deciding which records skip human review in production?",
      "options": [
        "LLM self-rated confidence scores are poorly calibrated and can remain high even on systematic edge-case errors; thresholds must be calibrated against labeled ground-truth validation sets using stratified sampling",
        "Claude always outputs `0.5` for every confidence field",
        "JSON Schema forbids floating-point numbers between `0` and `1`",
        "High confidence scores automatically trigger `stop_reason: \"max_tokens\"`"
      ],
      "correct": [
        0
      ],
      "explanation": "Self-rated confidence is not calibrated probability; production human-review routing requires empirical calibration and stratified auditing across confidence buckets."
    },
    {
      "id": 293,
      "domain": 5,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "When placing critical system instructions, retrieved reference passages, and a user's question into a very long context window, which ordering mitigates the 'Lost in the Middle' effect?",
      "options": [
        "Place core instructions and durable constraints at the beginning, structured reference documents in clearly labeled XML sections, and the specific task/query and key reminders at the end",
        "Bury the user's question in the exact middle of 150,000 tokens of unformatted logs",
        "Put all instructions after 200 blank lines in the middle of the prompt",
        "Repeat the entire 50,000-token document three times"
      ],
      "correct": [
        0
      ],
      "explanation": "Models attend most strongly to the start and end of long contexts; position-aware ordering places high-priority instructions and the active query at these high-attention boundaries."
    },
    {
      "id": 294,
      "domain": 5,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "After running `/compact` (or automated history summarization) mid-way through a 40-turn debugging session, Claude forgets the exact failing test command, target branch name, and two root-cause constraints already confirmed earlier. How should the session be re-grounded?",
      "options": [
        "Read a structured external `SCRATCHPAD.md` / state manifest that persists verified facts, target files, and constraints, and inject that structured state right after compaction",
        "Ask Claude to guess what was discussed before `/compact` ran",
        "Run `/compact` three more times in a row",
        "Never use `/compact` or external files; let the context window overflow"
      ],
      "correct": [
        0
      ],
      "explanation": "Re-grounding from a structured scratchpad/manifest immediately after compaction restores exact facts and constraints that progressive summarization may have abstracted away."
    },
    {
      "id": 295,
      "domain": 5,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A customer support agent is assisting a user with a complex account-merger issue. After calling `check_account_eligibility`, the tool returns `status: \"REQUIRES_COMPLIANCE_REVIEW\"`, which is outside the automated agent's tools. How should the agent handle escalation?",
      "options": [
        "Recognize the policy/capability boundary immediately, inform the customer clearly without fabricating workarounds, and execute a warm escalation passing verified account IDs, eligibility check output, and required compliance review reason",
        "Retry `check_account_eligibility` five times hoping the status changes to `APPROVED`",
        "Close the conversation with `'Please call back tomorrow'` and no handoff data",
        "Ask the customer to manually edit their database record"
      ],
      "correct": [
        0
      ],
      "explanation": "When an authoritative tool signals a human-only compliance gate, the agent should escalate promptly with a structured warm handoff rather than retrying futilely or stalling."
    },
    {
      "id": 296,
      "domain": 5,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A research synthesis agent combines data from three sources regarding a company's CEO:\n1. A 2023 Wikipedia snapshot naming Alice Chen.\n2. A March 2026 press release announcing Bob Rivera's appointment as CEO.\n3. An October 2026 SEC Form 8-K confirming Bob Rivera as current CEO.\n\nHow should the synthesis agent resolve and present this?",
      "options": [
        "Apply temporal precedence and source authority: state Bob Rivera as current CEO backed by the October 2026 SEC Form 8-K (and March 2026 announcement), while noting Alice Chen as the superseded 2023 executive if historical context is relevant",
        "List both Alice Chen and Bob Rivera as co-CEOs in October 2026",
        "Choose Alice Chen because Wikipedia appeared first in the prompt",
        "Refuse to name any CEO due to conflicting sources"
      ],
      "correct": [
        0
      ],
      "explanation": "Temporal conflict resolution uses explicit dates and source authority (SEC filing > older encyclopedia snapshot) to identify current ground truth while preserving provenance."
    },
    {
      "id": 297,
      "domain": 5,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "In a multi-agent market-research system, the `CompetitorPricingSubagent` queries three competitor websites. Two succeed, while the third returns `HTTP 403 Forbidden (Bot Protection)` after local retry. Which anti-pattern MUST be avoided when returning results to the Coordinator?",
      "options": [
        "Silently omitting the third competitor or reporting its product count as `0` (`isError: false`), which masks an access failure as a valid empty result and misleads the final synthesis",
        "Returning the two succeeded competitors' pricing tables alongside a structured coverage-gap warning for the third competitor",
        "Including collection timestamps and source URLs for the two retrieved competitors",
        "Annotating the final report to note that Competitor C could not be accessed due to 403 restrictions"
      ],
      "correct": [
        0
      ],
      "explanation": "Conflating an access failure (`403`) with a valid empty result or silently dropping a missing source corrupts synthesis accuracy; partial success with explicit coverage-gap annotation is required."
    },
    {
      "id": 298,
      "domain": 5,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "An insurance-claims extraction system processes 10,000 claims daily and routes records with `confidence < 0.80` to human adjusters. Overall accuracy on the auto-approved (`>= 0.80`) queue appears to be 97%, until an audit reveals that `dental_orthodontic` claims in that same queue have a 34% error rate. What ongoing QA workflow prevents such blind spots?",
      "options": [
        "Implement stratified sampling across both confidence tiers AND document/claim subtypes for continuous human auditing, tracking per-field and per-subtype error rates to set category-specific routing thresholds",
        "Audit only claims where `confidence < 0.50` since high-confidence claims are guaranteed accurate",
        "Increase `temperature` to `0.8` on dental claims",
        "Remove confidence thresholds and auto-approve 100% of claims"
      ],
      "correct": [
        0
      ],
      "explanation": "Stratified sampling across confidence buckets and domain subtypes exposes localized 'hidden weakness' categories where high self-rated confidence masks poor real-world accuracy."
    },
    {
      "id": 299,
      "domain": 5,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A synthesis agent is generating an executive investment memo combining structured quarterly financial metrics (revenue, EBITDA, YoY growth across 4 quarters) with recent regulatory news developments. How should it format the output to maximize clarity and provenance?",
      "options": [
        "Render multi-period financial metrics as a structured Markdown table with inline source/filing dates, and render regulatory developments as concise analytical prose with explicit claim-source citations",
        "Dump raw JSON arrays for both financial metrics and news articles",
        "Write all 16 quarterly numbers in a single dense narrative paragraph without dates",
        "Strip all source citations and dates to keep the memo shorter"
      ],
      "correct": [
        0
      ],
      "explanation": "Matching presentation format to content type—tables for comparative quantitative metrics and structured prose for narrative developments, both with explicit claim-source provenance—maximizes readability and verifiability."
    },
    {
      "id": 300,
      "domain": 5,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A customer support agent has tried two valid troubleshooting steps (`refresh_oauth_token` and `clear_session_cache`), both succeeded at the API level, yet the user still receives the exact same login error. What should the agent do next?",
      "options": [
        "Recognize that standard automated remediation steps are exhausted (stalled resolution progress) and escalate to Tier-2 technical support with a structured summary of both completed steps and their outputs",
        "Run `refresh_oauth_token` and `clear_session_cache` in an alternating loop 10 more times",
        "Tell the user the login error does not exist",
        "Clear the conversation history and start over from greeting the user"
      ],
      "correct": [
        0
      ],
      "explanation": "When authorized troubleshooting actions have been exhausted without resolving the user's issue, recognizing stalled progress and escalating with full diagnostic history prevents frustrating loops."
    }
  ],
  "set6": [
    {
      "id": 301,
      "domain": 1,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "In an agentic loop built on the Claude API, what role does the host application's control loop play while `response.stop_reason === \"tool_use\"`?",
      "options": [
        "It automatically terminates the conversation and displays the raw JSON tool input to the user",
        "It inspects each `tool_use` block, invokes the corresponding local or MCP tool, appends the resulting `tool_result` blocks to conversation history, and sends the updated messages back to Claude",
        "It modifies `CLAUDE.md` on disk before every subsequent turn",
        "It switches the model to `tool_choice: \"none\"` immediately after the first tool call"
      ],
      "correct": [
        1
      ],
      "explanation": "The host control loop mediates tool execution: whenever `stop_reason` is `\"tool_use\"`, the runtime executes the requested tools, appends matching `tool_result` blocks to the message history, and re-invokes Claude until `end_turn` or a loop stop condition is met."
    },
    {
      "id": 302,
      "domain": 1,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Why is model-driven agentic orchestration preferred over a rigid preconfigured decision tree when investigating open-ended production incidents?",
      "options": [
        "Because the required diagnostic path depends dynamically on intermediate tool findings (e.g., whether logs point to database locks, DNS failures, or bad deploys) that cannot be hardcoded upfront",
        "Because preconfigured decision trees cannot execute more than two API calls",
        "Because agentic loops never consume input tokens on subsequent turns",
        "Because model-driven orchestration eliminates the need for tool schemas"
      ],
      "correct": [
        0
      ],
      "explanation": "Model-driven orchestration excels when next steps depend dynamically on intermediate observations rather than a fixed, predetermined branch sequence."
    },
    {
      "id": 303,
      "domain": 1,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "In a Coordinator-Subagent architecture, why should a Coordinator pass only focused task instructions and relevant extracted facts to a subagent rather than forwarding its entire raw conversation history?",
      "options": [
        "Subagents reject prompts longer than 200 characters",
        "Focused handoffs preserve subagent context isolation, reduce token latency/cost, and prevent irrelevant conversation noise from diluting the subagent's attention",
        "Forwarding conversation history automatically grants the subagent `Bash` root permissions",
        "The Claude Agent SDK throws a syntax error if a `Task` prompt contains more than one sentence"
      ],
      "correct": [
        1
      ],
      "explanation": "Explicit, minimal handoff payloads keep subagents sharp on their specialized task while avoiding unnecessary token overhead and context pollution."
    },
    {
      "id": 304,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A banking assistant has `check_account_balance` and `execute_wire_transfer`. Compliance policy states that `execute_wire_transfer` must NEVER run unless `verify_2fa_code` succeeded in the same session AND the transfer amount is below `$10,000`. How should this policy be enforced?",
      "options": [
        "Write the `$10,000` limit and 2FA rule in bold inside the system prompt and `CLAUDE.md`",
        "Implement a `PreToolUse` hook on `execute_wire_transfer` that deterministically checks `session.two_factor_verified === true` and `tool_input.amount < 10000`, blocking the call with an explanatory error if either fails",
        "Add a `PostToolUse` hook on `execute_wire_transfer` that sends an alert email after the wire settles",
        "Include five few-shot examples of transfers under `$10,000`"
      ],
      "correct": [
        1
      ],
      "explanation": "Deterministic compliance rules involving financial thresholds and authentication prerequisites must be enforced programmatically before execution via a `PreToolUse` hook rather than advisory prompt text."
    },
    {
      "id": 305,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A legal-ops Coordinator needs to analyze a newly uploaded vendor contract across three dimensions: (1) GDPR data-processing clauses, (2) liability cap terms, and (3) payment SLA penalties. None of the three analyses depends on the others' outputs. How should the Coordinator structure execution?",
      "options": [
        "Spawn three specialized subagents in parallel within a single turn (passing the contract text and targeted rubric to each), then synthesize their structured outputs in the next turn",
        "Run them strictly sequentially one by one and pass the full raw transcript of Subagent 1 into Subagent 2",
        "Fork the session 12 times and pick the fastest response",
        "Use `tool_choice: \"none\"` so the Coordinator delegates without emitting `Task` calls"
      ],
      "correct": [
        0
      ],
      "explanation": "Independent analyses over the same input artifact benefit from parallel subagent invocation in a single turn, reducing wall-clock latency while isolating each rubric."
    },
    {
      "id": 306,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An agent queries a legacy HR API (`get_employee_status`) that returns numeric status codes (`1`, `2`, `3`, `9`) instead of human-readable labels, causing Claude to occasionally misinterpret `3` as `TERMINATED` when it actually means `ON_PARENTAL_LEAVE`. Where should numeric-to-label enrichment occur?",
      "options": [
        "In a `PostToolUse` hook (or MCP wrapper) that deterministically maps status codes (`1 -> ACTIVE`, `2 -> PROBATION`, `3 -> ON_PARENTAL_LEAVE`, `9 -> TERMINATED`) before the tool result reaches Claude",
        "In a `PreToolUse` hook that modifies the employee ID before querying",
        "By increasing `max_tokens` to `8192`",
        "By running `/compact` after every HR lookup"
      ],
      "correct": [
        0
      ],
      "explanation": "Deterministic data normalization and code-table enrichment in `PostToolUse` hooks (or the tool layer) eliminate lookup ambiguity before the model reasons over the output."
    },
    {
      "id": 307,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "In a multi-agent workflow, Subagent A discovers an API endpoint schema and returns it to the Coordinator. The Coordinator then spawns Subagent B to write integration tests against that endpoint, but Subagent B hallucinates completely wrong request fields. What is the most likely cause?",
      "options": [
        "The Coordinator assumed Subagent B could read Subagent A's conversation history automatically and failed to include Subagent A's discovered schema in Subagent B's `Task` prompt",
        "Subagent B had `Edit` enabled in `allowedTools`",
        "The Coordinator used `stop_reason: \"end_turn\"` instead of `\"max_tokens\"`",
        "Subagents cannot receive JSON strings in their invocation prompts"
      ],
      "correct": [
        0
      ],
      "explanation": "Subagents start with blank, isolated contexts; any finding produced by an upstream subagent must be explicitly passed by the Coordinator into the downstream subagent's handoff prompt."
    },
    {
      "id": 308,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A developer is midway through a complex database schema migration in Claude Code and wants to explore a risky partition-sharding approach without losing the clean baseline state established over the last 10 turns. Which action preserves the baseline while allowing safe experimentation?",
      "options": [
        "Fork the current session (`--fork-session` / `fork_session`) so the sharding experiment runs in an isolated branch while the original session remains untouched",
        "Run `/clear` in the current session",
        "Delete `CLAUDE.md` temporarily while experimenting",
        "Set `tool_choice: \"any\"` on every turn"
      ],
      "correct": [
        0
      ],
      "explanation": "Session forking creates an independent branch from the current checkpoint, preserving the clean baseline state if the experimental branch is abandoned."
    },
    {
      "id": 309,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A deployment-verification agent executes a control loop with `max_turns = 15`. On Turn 14, the agent is mid-way through verifying canary error rates and emits `stop_reason: \"tool_use\"` for `check_canary_metrics`, which executes on Turn 15, hitting the `max_turns` ceiling before Claude can generate a final summary. How should the production runtime handle hitting `max_turns`?",
      "options": [
        "Silently return an empty string with HTTP 200 OK to the caller",
        "Detect the `max_turns` termination state explicitly, persist the session checkpoint/transcript, and either trigger a controlled escalation/human handoff with completed steps or resume with an explicit wrap-up turn",
        "Remove `max_turns` completely so loops can run for thousands of turns",
        "Treat `max_turns` as a JSON syntax error and clear the database"
      ],
      "correct": [
        1
      ],
      "explanation": "Hitting `max_turns` is an explicit loop stop condition—not normal `end_turn` completion—and must be surfaced cleanly for checkpoint resumption or human escalation with full progress context."
    },
    {
      "id": 310,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "An enterprise platform team wants every tool call matching `mcp__prod_db__.*` across all agents in the SDK to automatically inject a read-only transaction wrapper or verify an active change-ticket ID before running, without relying on individual agent prompts. How should this be architected?",
      "options": [
        "Register a centralized `PreToolUse` hook with matcher `^mcp__prod_db__.*` in the Agent SDK runtime that validates the change-ticket ID in session metadata and rejects unauthorized calls before execution",
        "Add a reminder inside every MCP tool's `description` field",
        "Instruct developers to type the change-ticket ID into `/memory` manually",
        "Use `PostToolUse` hooks to check the change-ticket ID after queries finish"
      ],
      "correct": [
        0
      ],
      "explanation": "Centralized `PreToolUse` hooks with regex tool matchers enforce uniform, system-level policy across all matching MCP tools independently of agent prompts."
    },
    {
      "id": 311,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A multi-agent research Coordinator delegates literature search to 5 specialist subagents. Initially, each subagent returns 15 full academic PDFs (40,000 tokens each) back to the Coordinator, causing the Coordinator to crash with context-window overflow before synthesis begins. What is the correct architectural fix?",
      "options": [
        "Have each specialist subagent extract, filter, and return only structured claim-source findings (key claims, methodology, quantitative metrics, citation metadata, and relevance score) within a strict token budget so the Coordinator synthesizes compact evidence objects",
        "Run the 5 subagents sequentially instead of in parallel",
        "Disable `allowedTools` on the Coordinator",
        "Concatenate all 5 raw outputs into `CLAUDE.md`"
      ],
      "correct": [
        0
      ],
      "explanation": "Subagents act as context compressors: they ingest noisy, high-volume raw sources in isolation and return distilled, schema-structured findings to the Coordinator."
    },
    {
      "id": 312,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A team decomposes a 3-step user profile update (`validate_email` -> `update_db_row` -> `invalidate_redis_cache`) into three separate LLM subagents coordinated by a fourth LLM Coordinator agent. Latency jumps from 120ms to 14 seconds and token costs surge. What architectural mistake was made?",
      "options": [
        "Over-decomposing a simple, deterministic sequential pipeline into multi-agent LLM orchestration instead of executing it as a single deterministic function or atomic tool",
        "Failing to use session forking between `validate_email` and `update_db_row`",
        "Using `PostToolUse` hooks instead of `CLAUDE.md`",
        "Setting `max_turns` too low"
      ],
      "correct": [
        0
      ],
      "explanation": "When steps are fixed, tightly coupled, and deterministic, wrapping each step in separate LLM subagents adds massive coordination overhead without any reasoning benefit."
    },
    {
      "id": 313,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "In an iterative SQL-query optimization loop, a `QueryWriter` subagent generates SQL and a `PlanCritic` subagent runs `EXPLAIN ANALYZE` and critiques index usage. What three elements are required for a well-governed iterative refinement loop?",
      "options": [
        "(1) Objective, measurable pass/fail acceptance criteria (e.g., execution time < 50ms and no full table scans), (2) structured actionable feedback passed between rounds, and (3) a hard maximum iteration limit with fallback escalation",
        "(1) Unbounded `while True` loop, (2) `temperature: 1.0`, and (3) `/clear` between turns",
        "(1) Same context window for generator and critic, (2) `tool_choice: \"none\"`, and (3) plain-text prose parsing",
        "(1) Message Batches API, (2) `.mcp.json` secrets, and (3) `Glob` searches"
      ],
      "correct": [
        0
      ],
      "explanation": "Effective iterative refinement combines objective exit criteria, structured diagnostic feedback across rounds, and a hard iteration ceiling to guarantee termination."
    },
    {
      "id": 314,
      "domain": 1,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "Which statement accurately contrasts advisory instructions (`CLAUDE.md`, system prompts) with deterministic enforcement (`PreToolUse` hooks, `permissions.deny`) in Claude systems?",
      "options": [
        "Advisory instructions guide model judgment and style but carry a non-zero compliance failure rate; deterministic mechanisms execute in code at the runtime boundary and guarantee policy enforcement",
        "`CLAUDE.md` instructions are compiled into deterministic bytecode that cannot be bypassed",
        "`PreToolUse` hooks only work when `temperature` is set to `0`",
        "Deterministic hooks replace system prompts completely"
      ],
      "correct": [
        0
      ],
      "explanation": "Distinguishing probabilistic prompt guidance from deterministic runtime enforcement is a foundational design principle: critical safety, ordering, and access invariants require code-level enforcement."
    },
    {
      "id": 315,
      "domain": 1,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "An automated support agent processes refund requests. To prevent a single compromised or hallucinating turn from issuing multiple duplicate refunds in parallel, you want a `PreToolUse` hook to enforce idempotency on `issue_refund(order_id, amount)`. How should the hook work?",
      "options": [
        "Maintain a session/transaction ledger of processed `order_id`s in the runtime state; when `issue_refund` is intercepted by `PreToolUse`, check if `order_id` was already refunded and block duplicate calls with a structured `ALREADY_REFUNDED` message",
        "Ask Claude in the system prompt to count how many times it called `issue_refund`",
        "Run `PostToolUse` to delete the second refund from conversation history after the API call succeeded",
        "Set `tool_choice: \"auto\"` on every turn"
      ],
      "correct": [
        0
      ],
      "explanation": "A stateful `PreToolUse` idempotency guard deterministically prevents duplicate side effects even if the model emits multiple `issue_refund` blocks in the same or subsequent turns."
    },
    {
      "id": 316,
      "domain": 1,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "During a multi-turn agent workflow, why is storing durable task progress in an external structured manifest (such as `progress.json` or `TODO.md`) superior to relying purely on conversational memory?",
      "options": [
        "External manifests survive context compaction, session restarts, and subagent handoffs without losing exact identifiers or completed-step state",
        "External manifests automatically execute bash scripts when saved",
        "Conversation history is deleted after every 2 turns by the Claude API",
        "External manifests bypass token limits completely without ever being read"
      ],
      "correct": [
        0
      ],
      "explanation": "Persisting structured state externally decouples critical progress tracking from transient chat history, enabling reliable resumption and compaction recovery."
    },
    {
      "id": 317,
      "domain": 2,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "In the Model Context Protocol (MCP), what is the primary role of an MCP Server?",
      "options": [
        "To host the Claude LLM weights on local GPUs",
        "To expose standardized Tools, Resources, and Prompts over JSON-RPC so MCP clients (like Claude Code or Agent SDK apps) can interact with external systems uniformly",
        "To replace `CLAUDE.md` with binary configuration files",
        "To manage Pearson VUE exam scheduling"
      ],
      "correct": [
        1
      ],
      "explanation": "MCP servers wrap external data sources and APIs behind standardized Tools, Resources, and Prompts interfaces consumable by any MCP-compatible client."
    },
    {
      "id": 318,
      "domain": 2,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "When an MCP tool fails due to an invalid input or downstream API error, which field in the MCP `CallToolResult` signals to Claude that the tool execution did not succeed?",
      "options": [
        "`isError: true`",
        "`stop_reason: \"error\"`",
        "`tool_choice: \"none\"`",
        "`status_code: 404` in the HTTP transport header"
      ],
      "correct": [
        0
      ],
      "explanation": "In MCP, tool-level failures are returned inside a normal JSON-RPC result object with `isError: true` and descriptive error content so the model can reason about recovery."
    },
    {
      "id": 319,
      "domain": 2,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Which built-in Claude Code tool should be preferred over `Write` when making a targeted 5-line bug fix inside an existing 800-line source file?",
      "options": [
        "`Edit` (performing a surgical old-string to new-string replacement without rewriting all 800 lines)",
        "`Glob`",
        "`Grep`",
        "`Read`"
      ],
      "correct": [
        0
      ],
      "explanation": "`Edit` applies targeted diff replacements on existing files, saving output tokens and minimizing accidental full-file overwrites compared to `Write`."
    },
    {
      "id": 320,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An agent has three CRM tools:\n- `find_contact(query)`: 'Searches contacts.'\n- `lookup_lead(query)`: 'Searches leads.'\n- `search_accounts(query)`: 'Searches accounts.'\n\nBecause the descriptions lack domain definitions and overlap heavily, Claude frequently calls `find_contact` when looking for B2B company records. How should you improve these tool definitions?",
      "options": [
        "Expand each tool's description to explicitly define the entity type (individual person vs. unqualified inbound prospect vs. B2B organization), accepted query formats (email vs. domain vs. company name), returned fields, and when to use each sibling tool instead",
        "Rename the tools to `crm_tool_1`, `crm_tool_2`, and `crm_tool_3`",
        "Set `tool_choice: \"any\"` on all CRM queries",
        "Add a `PostToolUse` hook that runs all three tools regardless of which one Claude picked"
      ],
      "correct": [
        0
      ],
      "explanation": "Rich, mutually exclusive tool descriptions defining entity scope, input formats, and cross-tool boundaries directly resolve routing ambiguity."
    },
    {
      "id": 321,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A `fetch_customer_subscriptions` MCP tool returns `isError: true` with `\"Error: No active subscriptions found\"` whenever a valid customer simply has zero subscriptions. Why is this an anti-pattern, and how should it be fixed?",
      "options": [
        "Zero matching subscriptions is a valid business state, not an execution failure; return `isError: false` with `{\"customer_id\": \"...\", \"subscriptions\": [], \"count\": 0}` so Claude doesn't treat a normal empty state as a broken API",
        "It is not an anti-pattern; all empty arrays should raise `isError: true`",
        "Throw a JSON-RPC `-32601 Method not found` error instead",
        "Return `isError: true` with `is_retryable: true` so Claude retries 5 times"
      ],
      "correct": [
        0
      ],
      "explanation": "Conflating valid empty query results with execution errors (`isError: true`) triggers unnecessary retry loops or false error escalations."
    },
    {
      "id": 322,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An enterprise MCP server exposes standardized incident postmortem templates and weekly sprint-retrospective prompts so engineers can trigger them via `/mcp__team__postmortem` inside Claude Code. Which MCP primitive provides this capability?",
      "options": [
        "MCP Prompts",
        "MCP Resources",
        "MCP `PostToolUse` hooks",
        "`permissions.deny` rules"
      ],
      "correct": [
        0
      ],
      "explanation": "MCP Prompts expose reusable, parameterized prompt templates that clients like Claude Code surface directly as user-invocable slash commands."
    },
    {
      "id": 323,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A `list_pull_requests` MCP tool returns full git diffs, commit histories, and CI check payloads for up to 30 PRs in a single call (averaging 28,000 tokens per call), even when the agent only wants to find which PR touches `auth.ts`. How should the tool interface be redesigned?",
      "options": [
        "Add lightweight filtering/projection parameters (e.g., `file_path`, `state`, `include_diff: false`) and return concise PR metadata by default (`pr_number`, `title`, `author`, `changed_files`), delegating full diff inspection to a separate `get_pr_diff(pr_number)` tool",
        "Keep returning 28,000 tokens and rely on `/compact` after every call",
        "Truncate the JSON string arbitrarily at 2,000 characters, breaking JSON syntax",
        "Move `list_pull_requests` from `.mcp.json` to `~/.claude.json`"
      ],
      "correct": [
        0
      ],
      "explanation": "Designing concise default payloads with server-side filters and a separate detail-retrieval tool preserves context budget while keeping full detail accessible on demand."
    },
    {
      "id": 324,
      "domain": 2,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A financial-advisory agent has 5 tools: `get_portfolio`, `get_market_quote`, `simulate_rebalance`, `execute_trade`, and `withdraw_cash`. During research and simulation phases, the agent must NEVER be able to execute real trades or cash withdrawals. How should tool distribution and `tool_choice` be configured?",
      "options": [
        "Isolate research/simulation into a dedicated `AdvisorAnalysisSubagent` whose `allowedTools` includes ONLY `[\"get_portfolio\", \"get_market_quote\", \"simulate_rebalance\"]`, completely excluding `execute_trade` and `withdraw_cash`",
        "Include all 5 tools in `allowedTools` and set `tool_choice: \"auto\"` with a polite prompt asking it not to trade yet",
        "Set `tool_choice: \"none\"` during simulation so it cannot even call `simulate_rebalance`",
        "Add `execute_trade` to `permissions.deny` globally so nobody—including the final execution step—can ever trade"
      ],
      "correct": [
        0
      ],
      "explanation": "Role-scoped `allowedTools` on specialized subagents enforces least privilege per workflow phase without blocking legitimate downstream execution agents."
    },
    {
      "id": 325,
      "domain": 2,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A developer configures a project-level `.mcp.json` with a local `stdio` MCP server (`\"command\": \"node\", \"args\": [\"./tools/mcp-server.js\"]`) and a user-level `~/.claude.json` with a personal `github` MCP server. When running Claude Code inside that project, how do both configurations interact?",
      "options": [
        "Claude Code merges both scopes so the developer has simultaneous access to the shared project MCP server and their personal user-level MCP server",
        "`.mcp.json` deletes `~/.claude.json` on startup",
        "`~/.claude.json` blocks all project-level `.mcp.json` servers",
        "Only `stdio` servers work in `.mcp.json`, and only HTTP servers work in `~/.claude.json`"
      ],
      "correct": [
        0
      ],
      "explanation": "User-scoped and project-scoped MCP configurations compose together cleanly, giving developers both shared team project servers and personal cross-project servers."
    },
    {
      "id": 326,
      "domain": 2,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "An MCP tool `query_warehouse` fails when an analyst passes a column name `rev_total` that does not exist in table `orders`. Compare a poor error response (`\"SQL Error: column not found\"`) against an effective structured MCP error response (`isError: true`). What should the effective response include?",
      "options": [
        "`error_category: \"INVALID_SCHEMA_REFERENCE\"`, `is_retryable: true` (with corrected input), the invalid column name (`rev_total`), and the valid available columns on `orders` (`gross_revenue`, `net_revenue`, `tax_total`) so Claude self-corrects on the very next turn",
        "`error_category: \"FATAL_SYSTEM_CRASH\"`, `is_retryable: false`, and raw Java/Python stack traces",
        "`isError: false` with `rows: []` so Claude thinks total revenue is zero",
        "An empty error string to conserve tokens"
      ],
      "correct": [
        0
      ],
      "explanation": "Actionable error responses tell Claude *why* the call failed and provide the valid schema/options needed to self-correct immediately on the next turn."
    },
    {
      "id": 327,
      "domain": 2,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "You are building a single-turn classification endpoint using the Messages API where the model MUST return structured JSON matching a `classify_ticket` tool schema and must NOT emit free-form conversational text. Which `tool_choice` parameter achieves this?",
      "options": [
        "`tool_choice: {\"type\": \"tool\", \"name\": \"classify_ticket\"}`",
        "`tool_choice: {\"type\": \"auto\"}`",
        "`tool_choice: {\"type\": \"none\"}`",
        "`stop_reason: \"tool_use\"`"
      ],
      "correct": [
        0
      ],
      "explanation": "Forcing `tool_choice: {\"type\": \"tool\", \"name\": \"classify_ticket\"}` compels Claude to invoke that specific tool and populate its structured JSON input schema."
    },
    {
      "id": 328,
      "domain": 3,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Where are personal user-level custom skills stored so that a developer can invoke them across every repository on their machine without committing them to any project?",
      "options": [
        "`~/.claude/skills/<skill-name>/SKILL.md`",
        "`./.claude/skills/<skill-name>/SKILL.md`",
        "`./CLAUDE.md`",
        "`./.mcp.json`"
      ],
      "correct": [
        0
      ],
      "explanation": "`~/.claude/skills/<skill-name>/SKILL.md` defines user-scoped skills available globally across all projects for that user, whereas `./.claude/skills/` is project-scoped."
    },
    {
      "id": 329,
      "domain": 3,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "In a custom Claude Code Skill's `SKILL.md` YAML frontmatter, which property provides autocomplete usage hints to users when typing the slash command (e.g., `[environment] [service-name]`)?",
      "options": [
        "`argument-hint`",
        "`context`",
        "`paths`",
        "`json-schema`"
      ],
      "correct": [
        0
      ],
      "explanation": "`argument-hint` in `SKILL.md` YAML frontmatter documents expected parameters in the CLI autocomplete UI alongside `context` and `allowed-tools`."
    },
    {
      "id": 330,
      "domain": 3,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Why must CI/CD pipelines invoke Claude Code with `-p` (`--print`) and non-interactive permission configuration rather than default interactive mode?",
      "options": [
        "Because interactive mode waits on stdin for human TTY approval prompts, causing headless CI runners to hang until job timeout",
        "Because `-p` is the only mode that reads `CLAUDE.md`",
        "Because interactive mode disables all MCP servers",
        "Because `-p` reduces API token pricing by 90%"
      ],
      "correct": [
        0
      ],
      "explanation": "Headless CI runners lack an interactive terminal; `-p` runs non-interactively to completion while configured permission modes avoid hanging on interactive approval prompts."
    },
    {
      "id": 331,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A repository contains 450 lines of detailed React component styling guidelines, 300 lines of GraphQL resolver conventions, and 250 lines of Go worker patterns. Putting all 1,000 lines in root `CLAUDE.md` wastes context tokens on every prompt. What is the recommended modular configuration?",
      "options": [
        "Keep root `CLAUDE.md` focused on universal repo commands and cross-cutting architecture, and move domain-specific guidelines into `.claude/rules/react.md`, `.claude/rules/graphql.md`, and `.claude/rules/go.md` with YAML frontmatter `paths:` globs",
        "Delete all documentation and rely on `PostToolUse` hooks to rewrite files",
        "Move all 1,000 lines into `~/.claude/CLAUDE.md`",
        "Convert all three markdown files into `.mcp.json` entries"
      ],
      "correct": [
        0
      ],
      "explanation": "Path-scoped rules in `.claude/rules/` load dynamically only when matching files are touched, keeping baseline context lean while enforcing domain conventions automatically."
    },
    {
      "id": 332,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A team wants to combine `CLAUDE.md`, `permissions.deny`, and `PostToolUse` hooks for a sensitive payment microservice. Which mapping correctly assigns each mechanism to its role?",
      "options": [
        "`CLAUDE.md` documents architectural patterns and test commands (advisory); `permissions.deny` blocks reading `.env` secrets and force-pushing (hard access boundary); `PostToolUse` runs `eslint --fix` and type-checks after edits (deterministic post-action automation)",
        "`CLAUDE.md` enforces hard security blocks; `permissions.deny` formats TypeScript code; `PostToolUse` stores team onboarding docs",
        "Use only `CLAUDE.md` for all three because hooks and permissions are deprecated",
        "Use `permissions.deny` to run unit tests after every file save"
      ],
      "correct": [
        0
      ],
      "explanation": "Layered configuration uses each tool for its strength: `CLAUDE.md` for architectural guidance, `permissions.deny` / `PreToolUse` for hard security boundaries, and `PostToolUse` for deterministic formatting/validation."
    },
    {
      "id": 333,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "Compare two tasks in Claude Code:\n- Task 1: Rename a local helper variable `tmpVal` to `retryCount` inside `src/utils/backoff.ts`.\n- Task 2: Migrate state management across 18 React components from Redux to Zustand with uncertain async caching requirements.\n\nHow should execution mode be chosen?",
      "options": [
        "Use Direct Execution for Task 1 (narrow, unambiguous single-file change) and Plan Mode for Task 2 (multi-file architectural migration with ambiguity)",
        "Use Plan Mode for Task 1 and Direct Execution for Task 2",
        "Use Plan Mode for both tasks regardless of size",
        "Use `claude -p --max-turns 1` for both tasks"
      ],
      "correct": [
        0
      ],
      "explanation": "Plan Mode prevents costly missteps on complex, multi-file, or ambiguous changes, whereas direct execution avoids unnecessary planning turns on trivial single-file edits."
    },
    {
      "id": 334,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "During a collaborative feature build in Claude Code, a product spec contains several `'TBD'` placeholders around rate-limiting behavior and webhook retry backoff. What is the recommended workflow before writing code?",
      "options": [
        "Use the Requirements Discovery / Interview Pattern in Plan Mode: ask Claude to identify every `'TBD'` ambiguity and propose concrete options/trade-offs for developer confirmation before implementing",
        "Tell Claude to silently invent arbitrary defaults for all `'TBD'` items without mentioning them",
        "Run `/clear` until the `'TBD'` items disappear",
        "Disable `Read` tool access so Claude doesn't see the `'TBD'` markers"
      ],
      "correct": [
        0
      ],
      "explanation": "Surfacing `'TBD'` gaps and clarifying trade-offs upfront via structured discovery prevents wasted implementation rework."
    },
    {
      "id": 335,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A custom skill `.claude/skills/release-audit/SKILL.md` inspects 30 changelog files, runs `git log` comparisons, and queries Jira via MCP to produce a 1-page release readiness summary. Why should `context: fork` be set in `SKILL.md` frontmatter?",
      "options": [
        "So all 30 file reads, raw `git log` outputs, and MCP query payloads execute inside an isolated subagent context, returning only the concise 1-page summary to the main conversation",
        "So the skill overwrites the user's `CLAUDE.md` file with the git log",
        "So the skill runs without any `allowed-tools` restrictions",
        "So the skill executes asynchronously via the Message Batches API"
      ],
      "correct": [
        0
      ],
      "explanation": "`context: fork` isolates heavy exploratory tool usage inside a separate subagent context window, keeping the main session clean."
    },
    {
      "id": 336,
      "domain": 3,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "An engineering team configures a GitHub Actions PR review job using Claude Code. They want to keep Claude Code's built-in codebase exploration and tool-use instructions intact while adding strict repository-specific PR review output rules. Which CLI flag should they use?",
      "options": [
        "`--append-system-prompt \"<custom PR review criteria>\"` alongside `-p`",
        "`--system-prompt \"<custom PR review criteria>\"` (which wipes out Claude Code's built-in system instructions)",
        "`--memory \"<custom PR review criteria>\"`",
        "`--clear --plan`"
      ],
      "correct": [
        0
      ],
      "explanation": "`--append-system-prompt` preserves Claude Code's built-in system prompt (essential for effective built-in tool usage) while appending pipeline-specific instructions."
    },
    {
      "id": 337,
      "domain": 3,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A pull request modifies 16 files across an order-processing service. A single monolithic review prompt analyzing all 16 files together produces detailed notes on the first 4 files, superficial comments on the remaining 12, and misses a cross-file race condition between `orderService.ts` and `inventoryLock.ts`. How should the automated review architecture be restructured?",
      "options": [
        "Run focused per-file passes to catch local file-level bugs with full attention, followed by a dedicated cross-file integration pass examining data flow, interfaces, and concurrency across changed modules",
        "Sort the 16 files in reverse alphabetical order and keep the single monolithic prompt",
        "Ask the same Claude session that wrote the PR to review its own diff",
        "Truncate each file to its first 50 lines before reviewing"
      ],
      "correct": [
        0
      ],
      "explanation": "Combining focused per-file passes (preventing attention dilution across many files) with a dedicated cross-file integration pass catches both local defects and multi-module interaction bugs."
    },
    {
      "id": 338,
      "domain": 3,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "In a large enterprise monorepo, a developer asks Claude Code to map out how user permissions flow from the API gateway down to database row-level security policies—an open-ended architectural question spanning dozens of files. What is the best exploration approach?",
      "options": [
        "Start top-down from API gateway entry points using `Grep`/`Glob` to locate relevant modules, delegate deep multi-file tracing to isolated `Explore` subagents, and record confirmed architecture findings in a structured scratchpad rather than reading dozens of raw files into the main context",
        "Use `Glob` `**/*` and `Read` every source file sequentially in the main session",
        "Run `Bash` `grep -rn permission /` without filtering build artifacts or `node_modules`",
        "Enter Direct Execution mode and immediately edit database policies"
      ],
      "correct": [
        0
      ],
      "explanation": "Top-down discovery combined with `Explore` subagent delegation and a structured scratchpad traces complex cross-layer flows without saturating the main context window."
    },
    {
      "id": 339,
      "domain": 3,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A developer uses `claude --resume feature-auth` to continue work on a branch. Before resuming, a teammate merged a hotfix into `src/auth/token.ts` on that branch. What must happen to ensure reliable edits?",
      "options": [
        "Inform Claude of the external git updates (or have Claude re-read `src/auth/token.ts`) before applying `Edit` calls so cached line numbers and assumptions from prior turns do not conflict with the hotfix",
        "Apply `Edit` calls using line numbers from before the hotfix",
        "Disable `Read` in `allowedTools` after `--resume`",
        "Delete `.claude/settings.json` before resuming"
      ],
      "correct": [
        0
      ],
      "explanation": "When external file modifications occur between session pause and `--resume`, re-reading modified files prevents stale-context edits and line-mismatch failures."
    },
    {
      "id": 340,
      "domain": 4,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Why is schema-constrained `tool_use` (or native JSON Schema structured output) superior to instructing Claude `'Please output valid JSON'` in plain text?",
      "options": [
        "Schema-constrained `tool_use` enforces valid JSON syntax, required keys, data types, and enum constraints at the API/decoding layer, eliminating markdown fences and structural drift",
        "Schema-constrained `tool_use` uses zero tokens",
        "Plain-text prompts cannot contain curly braces `{}`",
        "Schema-constrained `tool_use` automatically validates cross-field business math without Python code"
      ],
      "correct": [
        0
      ],
      "explanation": "Structured output via `tool_use` and JSON Schema eliminates syntactic/structural formatting failures at the API level, whereas plain-text JSON prompts always risk conversational preambles or markdown wrappers."
    },
    {
      "id": 341,
      "domain": 4,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "In a prompt extracting structured claims from customer emails, why should the customer's email body be placed inside `<customer_email>...</customer_email>` XML tags rather than concatenated directly after system instructions?",
      "options": [
        "XML tags establish an unambiguous boundary between trusted system instructions and untrusted user content, reducing prompt-injection risk and parsing confusion",
        "XML tags automatically translate non-English emails into English",
        "The Claude API requires all user messages to be valid XML documents",
        "XML tags enable `stop_reason: \"tool_use\"` without defining tools"
      ],
      "correct": [
        0
      ],
      "explanation": "XML delimiters clearly separate instructions from external data payloads, preventing adversarial text inside user emails from being interpreted as system directives."
    },
    {
      "id": 342,
      "domain": 4,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "What cost reduction does the Anthropic Message Batches API provide compared to standard synchronous Messages API requests?",
      "options": [
        "50% lower token pricing in exchange for asynchronous processing within a 24-hour window",
        "10% lower token pricing with guaranteed 50ms latency",
        "100% free output tokens on all batch jobs",
        "No cost reduction, only higher rate limits"
      ],
      "correct": [
        0
      ],
      "explanation": "The Message Batches API provides a 50% discount on input and output token costs for asynchronous workloads tolerant of up to a 24-hour completion window."
    },
    {
      "id": 343,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An automated HR pipeline extracts `prior_employer_name`, `end_date`, and `severance_amount` from termination letters. Roughly 60% of letters do not mention any severance payment. How should `severance_amount` be modeled in the extraction JSON Schema?",
      "options": [
        "As nullable (`{\"type\": [\"number\", \"null\"]}`) in `required`, paired with explicit instructions and a few-shot example returning `null` when severance is not stated in the letter",
        "As a required non-nullable `{\"type\": \"number\"}` defaulting to `0` even when unmentioned (conflating `$0` severance with 'not stated')",
        "As a string field where Claude writes `'Probably none'`",
        "Omit `severance_amount` from the schema completely"
      ],
      "correct": [
        0
      ],
      "explanation": "Nullable fields distinguish 'explicitly absent (`null`)' from an actual numeric `0` value and prevent the model from fabricating numbers when information is missing."
    },
    {
      "id": 344,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A tax-document extraction pipeline validates Claude's JSON tool output with Pydantic. When `sum(line_item_taxes) != total_tax_reported`, a retry loop feeds the exact discrepancy back to Claude. Which architectural detail is essential for reliability?",
      "options": [
        "Enforce a strict `max_retries` cap (e.g., 2–3 attempts) and distinguish resolvable arithmetic/extraction slips from unresolvable source-document errors (such as illegible scans or genuine math errors in the original paper tax form), routing exhausted cases to human review",
        "Retry infinitely until `sum(line_item_taxes) == total_tax_reported`",
        "Retry without including the previous output or error message so Claude starts blind",
        "Disable Pydantic validation whenever `total_tax_reported` is greater than `$1,000`"
      ],
      "correct": [
        0
      ],
      "explanation": "Bounded retries with specific error feedback allow Claude to fix misread digits, while `max_retries` and unresolvable-error detection prevent infinite loops when the source document itself is flawed."
    },
    {
      "id": 345,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An automated PR review tool flags potential bugs across Python repositories, but developers complain that 45% of comments are false positives on intentional patterns (such as catching `Exception` at top-level worker boundaries), causing them to ignore genuine security alerts. How should you fix this?",
      "options": [
        "Replace vague instructions with explicit inclusion and exclusion criteria (defining exact bug patterns to flag and explicit patterns to ignore) supported by concrete few-shot examples of true positives vs. acceptable idioms",
        "Add `'Be conservative and only report bugs you are 100% sure about'` to the prompt",
        "Ask Claude to output a numeric `confidence` score and hide everything below `0.99`",
        "Switch from JSON output to unstructured prose"
      ],
      "correct": [
        0
      ],
      "explanation": "Vague warnings ('be conservative') do not calibrate precision; explicit inclusion/exclusion rules paired with concrete few-shot examples directly eliminate known false-positive categories."
    },
    {
      "id": 346,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A healthcare analytics firm must classify 40,000 clinical notes overnight (results needed in 8 hours) using a standardized 6,000-token coding rubric and 4 few-shot examples. Which combination minimizes API cost while meeting the 8-hour SLA?",
      "options": [
        "Submit all 40,000 requests via the Message Batches API (50% batch discount) with unique `custom_id`s and structured `cache_control` breakpoints on the shared 6,000-token rubric prefix",
        "Run 40,000 synchronous real-time API calls one at a time",
        "Concatenate all 40,000 clinical notes into a single prompt",
        "Use interactive Claude Code CLI sessions to process each note"
      ],
      "correct": [
        0
      ],
      "explanation": "The Message Batches API fits the 8-hour overnight SLA with 50% cost savings, and keeping the shared rubric/example prefix identical with `cache_control` further optimizes repeated prefix processing."
    },
    {
      "id": 347,
      "domain": 4,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "In a structured extraction schema for insurance policies, you want Claude to verify whether an extracted `deductible_amount` actually appears verbatim in the policy text before finalizing the output. Which 'in-schema self-check' pattern improves accuracy?",
      "options": [
        "Include a required `source_quote` string field (and optional `calculation_note`) placed BEFORE `deductible_amount` in the JSON Schema so Claude extracts the exact supporting text first and grounds the numeric value in it",
        "Add a boolean field `i_promise_this_is_accurate: true` at the end of the schema",
        "Set `tool_choice: \"none\"` whenever a deductible is missing",
        "Use `Glob` to verify the policy number"
      ],
      "correct": [
        0
      ],
      "explanation": "Ordering a `source_quote` / evidence field before the target extracted value in the JSON Schema leverages autoregressive generation to ground the extraction and enables downstream programmatic quote verification."
    },
    {
      "id": 348,
      "domain": 4,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "You are running a Message Batch of 15,000 product-categorization requests. Before submitting the full batch, you want to ensure maximum prompt-cache hits on the shared 10,000-token taxonomy prefix. What best practice applies?",
      "options": [
        "Ensure the taxonomy instructions, tool schema, and few-shot examples form an identical byte-for-byte prefix marked with `cache_control`, and optionally send a single warm-up request first before dispatching concurrent batch/worker traffic",
        "Embed each product's unique `custom_id` inside the system prompt before the taxonomy",
        "Shuffle the taxonomy categories randomly for each batch item",
        "Omit `cache_control` because batches never benefit from identical prefixes"
      ],
      "correct": [
        0
      ],
      "explanation": "Keeping the shared prefix strictly invariant with `cache_control` breakpoints—and pre-warming the cache before parallel dispatch—maximizes cache read hits across high-volume workloads."
    },
    {
      "id": 349,
      "domain": 4,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A CI/CD code-review system spawns an independent Claude review instance (`claude -p`) rather than asking the code-generation session to review its own output. Even with an independent instance, very large PRs still suffer from occasional missed cross-file contract mismatches. Which two-tier review architecture addresses both issues?",
      "options": [
        "Use an independent review instance (eliminating generator context-retention bias) structured into Pass 1 (focused per-file defect/security checks) and Pass 2 (cross-file integration and contract consistency pass) emitting schema-validated JSON findings",
        "Ask the generator session to enable Extended Thinking and review its own code in the same context",
        "Run the exact same monolithic prompt twice in the generator session",
        "Review only `package.json` and skip TypeScript source files"
      ],
      "correct": [
        0
      ],
      "explanation": "Combining instance independence (avoiding self-review bias) with multi-pass decomposition (per-file local + cross-file integration) achieves maximum defect recall and precision."
    },
    {
      "id": 350,
      "domain": 4,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An extraction schema maps customer support issues to a fixed `department` enum: `[\"billing\", \"technical_support\", \"shipping\", \"account_security\"]`. When customers ask general partnership or press inquiries, Claude randomly assigns them to `\"billing\"`. What schema pattern prevents forced misclassification?",
      "options": [
        "Add `\"other\"` to the `department` enum alongside a nullable/optional `other_department_detail` string field",
        "Default all unknown inquiries to `\"account_security\"`",
        "Remove the `enum` completely and let Claude generate arbitrary department names",
        "Set `max_tokens: 10`"
      ],
      "correct": [
        0
      ],
      "explanation": "Adding `\"other\"` + a detail field gives the model an explicit escape hatch for out-of-scope categories while preserving strict enum categorization for known departments."
    },
    {
      "id": 351,
      "domain": 4,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A structured extraction pipeline converts messy international dates (`\"03/04/2026\"`, `\"April 3, 2026\"`, `\"2026.04.03\"`) into normalized ISO-8601 dates (`\"2026-04-03\"`). Ambiguous numeric dates like `\"03/04/2026\"` cause inconsistent results when the document locale is unclear. How should you design the schema and prompt?",
      "options": [
        "Define ISO-8601 format rules with explicit locale disambiguation criteria (e.g., use vendor country/currency cues; if genuinely ambiguous, set `date_ambiguity_flag: true` and capture `raw_date_string`) supported by few-shot examples and Pydantic regex/date validation",
        "Always assume `MM/DD/YYYY` even on European invoices denominated in EUR",
        "Accept any free-text date string without normalization",
        "Ask Claude to guess randomly when `MM/DD` vs `DD/MM` is unclear"
      ],
      "correct": [
        0
      ],
      "explanation": "Explicit format normalization rules, contextual locale cues, few-shot examples, and an ambiguity flag prevent silent date-transposition bugs in downstream databases."
    },
    {
      "id": 352,
      "domain": 5,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "What happens when an agentic session relies solely on progressive summarization of older conversation turns without persisting key structured entities separately?",
      "options": [
        "Exact identifiers (order IDs, dollar amounts, timestamps, file line numbers) are gradually smoothed over or lost during successive summaries, causing subtle downstream errors",
        "Progressive summarization preserves every character verbatim forever",
        "The Claude API automatically backs up exact IDs into `.mcp.json`",
        "Token usage increases exponentially after summarization"
      ],
      "correct": [
        0
      ],
      "explanation": "Progressive summarization compresses prose effectively but frequently drops exact numbers, IDs, and constraints; durable facts must be extracted into a structured persistent block."
    },
    {
      "id": 353,
      "domain": 5,
      "difficulty": "Easy",
      "selectCount": 1,
      "question": "Why is preserving explicit claim-source mappings (including source URL/document ID and publication date) mandatory in a multi-agent research pipeline?",
      "options": [
        "So the synthesis stage can resolve contradictions using source authority and recency, verify claims, and provide auditable provenance in the final report",
        "Because Claude cannot merge strings unless they contain URLs",
        "To bypass `max_turns` limits in the Agent SDK",
        "Because JSON Schema forbids unattributed strings"
      ],
      "correct": [
        0
      ],
      "explanation": "Claim-source mappings with timestamps preserve provenance across multi-agent handoffs, preventing unverified claims from blending invisibly with authoritative data."
    },
    {
      "id": 354,
      "domain": 5,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "A customer support agent has been assisting a user for 22 turns. Early in Turn 2, the user stated: `'Do NOT cancel my annual subscription—I only want to pause add-on Seat #4.'` After 20 turns of billing diagnostics and context compaction, the agent prepares to call `cancel_subscription`. How should the architecture prevent this?",
      "options": [
        "Extract and pin explicit user constraints and negative intents into a structured `<pinned_case_constraints>` section at a high-attention position (top/bottom of context) that survives compaction verbatim",
        "Rely on the user to repeat `'Do NOT cancel my annual subscription'` on every single message",
        "Disable `cancel_subscription` globally for all customers",
        "Increase `temperature` to `0.7` so Claude remembers Turn 2"
      ],
      "correct": [
        0
      ],
      "explanation": "Extracting critical user constraints and negative boundaries into a pinned structured block placed at a high-attention boundary prevents 'Lost in the Middle' and compaction amnesia."
    },
    {
      "id": 355,
      "domain": 5,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "In a customer support escalation workflow, compare these two escalation triggers:\n- Trigger 1: The customer explicitly says `'Transfer me to a human agent please.'`\n- Trigger 2: The customer expresses mild frustration (`'Ugh, this is annoying'`) while asking a standard password-reset question the agent can resolve in one tool call.\n\nHow should the agent behave?",
      "options": [
        "Escalate immediately on Trigger 1 (explicit user preference for a human); on Trigger 2, acknowledge empathy and resolve the standard password reset directly (while offering human escalation if needed)",
        "Ignore Trigger 1 and force the user to stay with the bot; escalate immediately on Trigger 2 without answering",
        "Escalate immediately on every message containing negative sentiment words",
        "Never escalate on either trigger"
      ],
      "correct": [
        0
      ],
      "explanation": "Explicit user requests for a human require immediate warm escalation, whereas mild frustration on a routine resolvable task warrants empathetic direct resolution rather than premature deflection."
    },
    {
      "id": 356,
      "domain": 5,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "An automated contract-review system reports 95% overall accuracy across 1,000 test contracts and routes items with self-rated `confidence < 0.85` to paralegals. A post-launch audit reveals that `force_majeure` clauses in `confidence >= 0.90` contracts have a 26% error rate. What technique uncovers and resolves this?",
      "options": [
        "Stratified sampling across confidence buckets and clause/document types against human ground truth to detect hidden high-confidence failure pockets, followed by targeted prompt/few-shot refinement and per-field routing thresholds",
        "Auditing only contracts where `confidence < 0.50`",
        "Lowering the routing threshold to `0.60` to speed up throughput",
        "Asking Claude to never output `confidence >= 0.90` on `force_majeure`"
      ],
      "correct": [
        0
      ],
      "explanation": "Stratified sampling across confidence tiers and document/field segments uncovers 'hidden weakness' slices where high self-rated confidence masks systematic errors."
    },
    {
      "id": 357,
      "domain": 5,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A multi-agent due-diligence Coordinator delegates to four subagents: `Financials`, `Litigation`, `Regulatory`, and `IP_Patents`. `Regulatory` encounters a transient `504 Gateway Timeout`, retries twice locally, and still fails. How should the Coordinator construct the final executive brief?",
      "options": [
        "Synthesize the completed `Financials`, `Litigation`, and `IP_Patents` findings with full source citations, and include an explicit Coverage Gap notice stating that `Regulatory` checks could not be completed due to upstream portal timeout (`504`)—never claiming zero regulatory issues",
        "Discard all four subagent outputs and fail the entire request with a generic `500` error",
        "Report `'No regulatory violations found'` so the executive brief looks clean",
        "Have the Coordinator guess regulatory compliance based on the company's website"
      ],
      "correct": [
        0
      ],
      "explanation": "Graceful degradation with explicit coverage-gap reporting preserves completed work from healthy branches while maintaining strict epistemic honesty about unverified areas."
    },
    {
      "id": 358,
      "domain": 5,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "A synthesis agent compiles a competitive intelligence report from multiple sources and encounters two conflicting market-share figures for Q3 2026: an audited industry analyst report (`31.4%`) and an anonymous forum post (`48.0%`), plus an older Q3 2024 press release (`27.0%`). Which synthesis strategy follows best practices?",
      "options": [
        "Rank by source authority and temporal currency: cite `31.4%` from the audited Q3 2026 industry report as the primary current figure, reference the Q3 2024 press release (`27.0%`) only as historical baseline if relevant, and either exclude or explicitly flag the anonymous forum claim as unverified",
        "Compute the arithmetic mean (`35.5%`) of all three numbers",
        "Report `48.0%` because it is the most optimistic number",
        "Omit all market-share figures and citations"
      ],
      "correct": [
        0
      ],
      "explanation": "Applying a clear source-authority hierarchy alongside temporal precedence—while annotating provenance and contested/unverified claims—prevents noisy sources from corrupting executive synthesis."
    },
    {
      "id": 359,
      "domain": 5,
      "difficulty": "Hard",
      "selectCount": 1,
      "question": "An engineering team uses Claude Code to investigate a subtle distributed deadlock across a 500,000-line microservices codebase. Directly reading 25 large service files in the main session rapidly exhausts the context window and degrades reasoning. Which combination of patterns solves this?",
      "options": [
        "Delegate noisy multi-file searches and log inspections to isolated `Explore` subagents that return concise `file:line` summaries, persist verified architectural findings in an external `EXPLORATION_JOURNAL.md` scratchpad, and use `/clear` or compaction re-grounding between major investigation phases",
        "Read all 500,000 lines into the system prompt using Prompt Caching",
        "Disable `Grep` and `Glob` so the agent only reads `README.md` files",
        "Increase `temperature` to `1.0` when context usage exceeds 90%"
      ],
      "correct": [
        0
      ],
      "explanation": "Subagent delegation for verbose file reads, an external exploration journal for durable findings, and intentional phase resets keep large-codebase investigations sharp and within token budgets."
    },
    {
      "id": 360,
      "domain": 5,
      "difficulty": "Medium",
      "selectCount": 1,
      "question": "During a troubleshooting session, a support agent calls `reset_device_pairing` twice with identical parameters and receives `{\"isError\": true, \"error_code\": \"DEVICE_FIRMWARE_LOCKED\", \"is_retryable\": false}` both times. What should happen next?",
      "options": [
        "Trigger loop/repeated-failure detection immediately, stop calling `reset_device_pairing`, explain the firmware-lock constraint clearly to the customer, and initiate a warm escalation with the diagnostic payload",
        "Retry `reset_device_pairing` 10 more times with slightly altered whitespace",
        "Tell the customer the device has been reset successfully",
        "Run `/clear` and ask the customer to describe their issue from the beginning"
      ],
      "correct": [
        0
      ],
      "explanation": "Recognizing non-retryable structured errors and repeated failure loops halts wasted turns immediately and routes the user to human escalation with complete diagnostic context."
    }
  ]
};
