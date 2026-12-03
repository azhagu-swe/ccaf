/* ============================================================================
   CCAR-F v1.1 Question Bank Data
   - Set 1 (Questions 1-60): Complete (16 D1, 11 D2, 12 D3, 12 D4, 9 D5)
   - Sets 2-5 (Questions 61-300): Ready-to-populate arrays using same schema
   ============================================================================ */
window.CCARF_QUESTION_BANK = {
      set1: [
        /* ---------------- SCENARIO 1: Customer Support Resolution Agent (Q1–Q15) ---------------- */
        {
          id: 1,
          scenarioId: "S1",
          domain: 1,
          task: "1.1",
          selectCount: 1,
          question: "Your Customer Support Agent loops in an API script to look up orders and issue refunds. Sometimes the loop stops early right after Claude writes `\"I will check your order now\"`, before calling `lookup_order`. How should your code control when the **agentic loop** continues or stops?",
          hint: "Check the structured API field that tells you if Claude wants a tool or finished its turn.",
          options: [
            "Check if the assistant message contains any text block and stop immediately if text exists.",
            "Inspect `stop_reason`: keep running tools when it equals `\"tool_use\"`, and stop only when it equals `\"end_turn\"`.",
            "Search the assistant text with a regex for phrases like `\"I have completed your request\"`.",
            "Hardcode a fixed loop of 3 turns so every customer ticket runs the exact same number of steps."
          ],
          correct: [1],
          memoryTakeaway: "Always drive the agentic loop with `stop_reason === \"tool_use\"` vs `\"end_turn\"`, never text parsing.",
          explanation: "Claude often outputs a short helpful sentence alongside a `tool_use` block. Reading the typed `stop_reason` field guarantees your loop executes every requested tool when `stop_reason` is `\"tool_use\"` and terminates cleanly when Claude returns `\"end_turn\"`.",
          traps: {
            0: "Claude frequently includes friendly status text together with a tool call, so stopping on any text aborts the workflow before tools execute.",
            2: "Natural language phrases vary across turns and can accidentally trigger early exit or an infinite loop if Claude changes wording.",
            3: "A fixed 3-turn cap breaks simple 1-turn greetings and cuts off complex multi-step billing investigations."
          }
        },
        {
          id: 2,
          scenarioId: "S1",
          domain: 1,
          task: "1.1",
          selectCount: 1,
          question: "In the support agent loop, Claude returns a `tool_use` block with `id: \"toolu_01ABC\"` to call `lookup_order`. Your server fetches the order JSON successfully. What must your code send back in the next API request so Claude can reason on the result?",
          hint: "Each tool output must link back to the exact ID Claude requested inside the conversation history.",
          options: [
            "Append a `user` message containing a `tool_result` block with `tool_use_id: \"toolu_01ABC\"` to the full message history.",
            "Replace the system prompt with the order JSON and start a fresh empty `messages` array.",
            "Send only the order JSON as an `assistant` message so Claude treats it as prior knowledge.",
            "Run a hardcoded `if/else` decision tree in Python to reply directly without calling Claude again."
          ],
          correct: [0],
          memoryTakeaway: "Append `tool_result` (matching `tool_use_id`) into the full `messages` history on every turn.",
          explanation: "The Messages API is stateless, so your application must preserve the prior turns and append a `user` message with a `tool_result` content block matching the exact `tool_use_id`. This lets Claude inspect the real order data and decide the next step.",
          traps: {
            1: "Dropping conversation history breaks multi-turn context and violates the tool-use pairing contract.",
            2: "Tool results belong in `user` role `tool_result` blocks, not fabricated `assistant` turns.",
            3: "Hardcoding response logic defeats model-driven reasoning on ambiguous customer requests."
          }
        },
        {
          id: 3,
          scenarioId: "S1",
          domain: 1,
          task: "1.4",
          selectCount: 1,
          question: "Security rules require that the support agent MUST verify the customer via `get_customer` before calling `process_refund`. Even with `\"ALWAYS verify customer first\"` in bold inside the system prompt, angry customer chats occasionally skip verification. What is the **most reliable fix**?",
          hint: "Prompts are probabilistic; use code when a rule must hold 100% of the time.",
          options: [
            "Rewrite the system prompt in ALL CAPS with three warning examples at the top.",
            "Add a programmatic prerequisite gate (`PreToolUse` hook) that blocks `process_refund` unless `get_customer` has returned a verified ID.",
            "Lower temperature to `0.0` so the system prompt instruction works 100% of the time.",
            "Tell the customer in a welcome banner to provide their ID before typing."
          ],
          correct: [1],
          memoryTakeaway: "Hooks and prerequisite gates = 100% guarantee; system prompts = probabilistic.",
          explanation: "Prompt instructions always carry a non-zero failure rate under unusual phrasing. A `PreToolUse` hook or programmatic gate in code physically blocks `process_refund` until `get_customer` completes, guaranteeing 100% compliance.",
          traps: {
            0: "Stronger wording improves compliance slightly but never delivers a deterministic guarantee.",
            2: "Temperature `0` reduces randomness, yet it still cannot enforce hard security or financial state rules.",
            3: "A UI banner does not stop the agent itself from invoking `process_refund` prematurely."
          }
        },
        {
          id: 4,
          scenarioId: "S1",
          domain: 1,
          task: "1.5",
          selectCount: 1,
          question: "Company policy states that automated refunds over **$500** require human supervisor approval. How should you enforce this **$500 cap** in the Claude Agent SDK?",
          hint: "Intercept the outgoing tool call before money moves, and route big refunds to human escalation.",
          options: [
            "Ask Claude to double-check the math and self-report if the refund feels large.",
            "Implement a `PreToolUse` hook that intercepts `process_refund` calls above `$500`, blocks execution, and redirects to `escalate_to_human`.",
            "Let `process_refund` execute first, then send an alert email to finance afterward.",
            "Remove `process_refund` completely and escalate 100% of refund requests to humans."
          ],
          correct: [1],
          memoryTakeaway: "Use a `PreToolUse` hook to block policy-violating tool calls and redirect to human escalation.",
          explanation: "Intercepting outgoing tool calls via a hook guarantees no refund over $500 can ever reach the payment backend, while cleanly telling the agent to route the case through `escalate_to_human`—preserving your 80%+ automation target for normal orders.",
          traps: {
            0: "Self-checking via prompt alone fails intermittently on edge cases like multi-item totals or currency conversions.",
            2: "Alerting after the money leaves the account fails financial compliance.",
            3: "Removing `process_refund` destroys the 80%+ first-contact resolution target for valid routine refunds."
          }
        },
        {
          id: 5,
          scenarioId: "S1",
          domain: 1,
          task: "1.5",
          selectCount: 1,
          question: "In your support system, `lookup_order` returns **Unix timestamps** (e.g., `1764681600`) and numeric status codes (`3`), while the billing MCP server returns **ISO-8601 dates** and text statuses (`\"DELIVERED\"`). Claude keeps misreading refund eligibility windows. What is the cleanest SDK fix?",
          hint: "Clean and standardize tool outputs right after they run, before Claude sees them.",
          options: [
            "Use a `PostToolUse` hook to normalize all timestamps to ISO-8601 and map numeric codes to clear strings before feeding results to Claude.",
            "Add a 20-line Unix-epoch math formula to the system prompt so Claude calculates dates manually.",
            "Switch to a larger reasoning model and raise `max_tokens` to 8,192.",
            "Tell customers to wait while support converts dates manually."
          ],
          correct: [0],
          memoryTakeaway: "`PostToolUse` hooks normalize messy tool formats into clean standard data before Claude reasons.",
          explanation: "A `PostToolUse` hook runs deterministically right after tool execution and transforms heterogeneous timestamps and numeric codes into one clean format. Claude then compares dates reliably with zero arithmetic errors.",
          traps: {
            1: "Asking an LLM to perform Unix timestamp math in prose wastes tokens and causes off-by-one day errors.",
            2: "Larger models still waste effort converting raw epochs when code can convert them cleanly in microseconds.",
            3: "Manual conversion breaks automated first-contact resolution."
          }
        },
        {
          id: 6,
          scenarioId: "S1",
          domain: 1,
          task: "1.4",
          selectCount: 2,
          question: "A customer writes one message asking about **two unrelated problems**: (1) a cracked mug from Order #8812 needing a refund, and (2) an unexpected duplicate monthly charge on their card. **Select TWO** architectural practices for handling this multi-concern ticket cleanly.",
          hint: "Break the ticket into separate tracks, investigate both using shared verified customer context, and unite the answer.",
          options: [
            "Decompose the request into distinct concern items and investigate each in parallel using shared verified customer context.",
            "Force the customer to open two separate chat sessions before answering either issue.",
            "Synthesize the findings from all tracks into one clear unified customer response at the end.",
            "Reply immediately after solving the first concern and ignore the duplicate charge."
          ],
          correct: [0, 2],
          memoryTakeaway: "Decompose multi-concern tickets, investigate tracks in parallel with shared context, then unify one reply.",
          explanation: "Breaking a multi-concern message into distinct sub-tasks lets the agent gather order and billing facts in parallel without dropping either issue, then merge both resolutions into a single coherent reply.",
          traps: {
            1: "Forcing users to restart in separate chats ruins customer experience and hurts first-contact resolution.",
            3: "Ignoring the second issue forces the customer to contact support again, failing resolution goals."
          }
        },
        {
          id: 7,
          scenarioId: "S1",
          domain: 1,
          task: "1.4",
          selectCount: 1,
          question: "After investigating a disputed VIP charge, the agent calls `escalate_to_human`. In your company's helpdesk UI, human agents **cannot view the AI chat transcript**. What should `escalate_to_human` receive?",
          hint: "Human agents start blind if you do not hand them structured facts and a next step.",
          options: [
            "Only the customer's first name and a polite apology note.",
            "A structured handoff summary containing customer ID, root cause, disputed amount, tools checked, and recommended action.",
            "A single boolean `escalated: true` flag so the human asks the customer to re-explain everything.",
            "A raw dump of all system prompts and JSON tool schemas."
          ],
          correct: [1],
          memoryTakeaway: "Handoffs must pass structured facts (ID, root cause, amount, next action) because humans lack chat transcripts.",
          explanation: "Because human specialists cannot read the prior AI conversation, a structured handoff protocol prevents customers from repeating themselves and lets humans approve or resolve the case immediately.",
          traps: {
            0: "A name and apology give the specialist zero context to take action.",
            2: "Asking the customer to repeat everything creates frustration and slows resolution.",
            3: "Internal schemas and prompts add noise and expose system details instead of case facts."
          }
        },
        {
          id: 8,
          scenarioId: "S1",
          domain: 1,
          task: "1.6",
          selectCount: 1,
          question: "Billing disputes can stem from expired promo codes, carrier damage, or duplicate bank holds—and each next lookup depends on what the previous tool returns. Which task orchestration pattern fits best?",
          hint: "Compare rigid fixed chains against adaptive reasoning when findings steer the next step.",
          options: [
            "A rigid fixed pipeline that always runs every single billing, shipping, and promo tool in a hardcoded order.",
            "Model-driven dynamic adaptive investigation where Claude picks the next tool based on intermediate findings.",
            "A static FAQ template returned before running any lookup tools.",
            "Spawning 10 identical subagents to guess the root cause without calling MCP tools."
          ],
          correct: [1],
          memoryTakeaway: "Use dynamic adaptive investigation when intermediate results determine which step comes next.",
          explanation: "Open-ended troubleshooting requires adaptive investigation: Claude calls `lookup_order`, inspects the cause, and selects only the follow-up checks needed for that specific dispute.",
          traps: {
            0: "Fixed sequential pipelines cannot adapt to unexpected findings and waste API calls on irrelevant tools.",
            2: "Static FAQs cannot resolve account-specific billing disputes.",
            3: "Guessing without grounded MCP tool data causes hallucinations."
          }
        },
        {
          id: 9,
          scenarioId: "S1",
          domain: 2,
          task: "2.1",
          selectCount: 1,
          question: "During testing, the support agent frequently calls `lookup_order` when it should call `get_customer` because both descriptions simply say `\"Fetches user record\"` and `\"Fetches order record\"`. What is the **best first change** to fix this misrouting?",
          hint: "Start with the simplest proportionate fix: tool descriptions are Claude's primary selector.",
          options: [
            "Rewrite both tool descriptions clearly with exact purpose, expected inputs (`email` vs `order_id`), example queries, and when NOT to use each tool.",
            "Build a separate ML routing microservice in front of Claude.",
            "Merge `get_customer`, `lookup_order`, `process_refund`, and `escalate_to_human` into one giant mega-tool.",
            "Double the agent's model tier and add a 1,000-word chain-of-thought prompt."
          ],
          correct: [0],
          memoryTakeaway: "Rich, distinct tool descriptions (inputs, examples, boundaries) are the first fix for tool misrouting.",
          explanation: "Tool descriptions serve as the primary decision guide for Claude. Clarifying inputs, outputs, example queries, and boundary rules fixes misrouting directly without costly new infrastructure.",
          traps: {
            1: "Adding a separate ML routing microservice is over-engineered before fixing minimal tool descriptions.",
            2: "Combining unrelated financial and read tools creates messy schemas and dangerous permission scope.",
            3: "Even the strongest model fails when two tool contracts give ambiguous, overlapping guidance."
          }
        },
        {
          id: 10,
          scenarioId: "S1",
          domain: 2,
          task: "2.1",
          selectCount: 1,
          question: "You fixed your MCP tool descriptions, yet whenever a user asks `\"What is your general refund policy?\"`, Claude still wrongly triggers `process_refund`. Checking the system prompt, you spot: `\"Whenever the user mentions 'refund', immediately call process_refund.\"`. What is the root cause?",
          hint: "Check how keyword rules in the system prompt fight with your tool boundaries.",
          options: [
            "MCP tools cannot handle policy questions unless `strict: false` is enabled.",
            "Keyword-sensitive instructions in the system prompt override well-written tool descriptions and cause unintended tool triggers.",
            "The model needs `tool_choice: \"any\"` enabled on every conversational turn.",
            "`process_refund` requires at least 5 optional string fields to stop accidental triggers."
          ],
          correct: [1],
          memoryTakeaway: "Remove keyword-trigger rules from system prompts—they override clear tool descriptions.",
          explanation: "Hard keyword rules in system prompts (`\"if user says X, call Y\"`) force brittle associations that overpower accurate tool descriptions. Removing the keyword rule lets Claude answer policy questions directly in text and reserve `process_refund` for real requests.",
          traps: {
            0: "Tool strictness validates parameter types, not whether a tool should fire on a general FAQ.",
            2: "Setting `tool_choice: \"any\"` forces Claude to call a tool every turn, making the problem worse.",
            3: "Adding unnecessary parameters degrades schema usability without fixing the prompt rule."
          }
        },
        {
          id: 11,
          scenarioId: "S1",
          domain: 2,
          task: "2.2",
          selectCount: 1,
          question: "When `process_refund` fails—sometimes due to a payment gateway timeout and other times because the 30-day return window expired—the MCP server returns `\"Operation failed\"`. The agent keeps retrying expired orders and apologizing blindly for timeouts. How should you redesign MCP error responses?",
          hint: "Give the agent structured error types and a retryable flag so it knows whether to retry or explain policy.",
          options: [
            "Return `isError: true` with structured metadata: `errorCategory` (`transient` vs `business`), `isRetryable` boolean, and a clear explanation.",
            "Return HTTP 200 with `{ \"ok\": false }` and zero description so Claude guesses why it failed.",
            "Throw an unhandled server exception that crashes the entire agent loop on any tool error.",
            "Have the agent retry every failure 5 times before checking why it failed."
          ],
          correct: [0],
          memoryTakeaway: "Structured `isError` payloads (`errorCategory`, `isRetryable`, reason) prevent wasted retries and bad replies.",
          explanation: "Uniform errors like `\"Operation failed\"` blind the agent's recovery logic. Returning `isError: true` with category (`transient`, `validation`, `business`, `permission`) and `isRetryable: false/true` lets Claude retry gateway timeouts while explaining expired return windows to customers.",
          traps: {
            1: "Generic silent failures leave Claude guessing blindly without recovery guidance.",
            2: "Crashing the whole agent aborts valid recovery paths and hurts user experience.",
            3: "Retrying non-retryable business rule errors wastes latency and annoys users."
          }
        },
        {
          id: 12,
          scenarioId: "S1",
          domain: 2,
          task: "2.2",
          selectCount: 1,
          question: "A customer enters a misspelled email, and `get_customer` queries the database cleanly and returns `[]` (empty array) with `isError: false`. However, the agent assumes the database is down, retries 3 times, and escalates to a human. What is the design flaw?",
          hint: "Finding zero matching records is NOT a server outage.",
          options: [
            "The tool needs `tool_choice: \"auto\"` turned off.",
            "The agent confuses a **valid empty result** (`[]`, no match found) with an **access failure** (timeout or auth error).",
            "Database lookups must always return at least one dummy customer row.",
            "The prompt needs `cache_control` added to clear empty arrays."
          ],
          correct: [1],
          memoryTakeaway: "Never confuse a valid empty result (`[]`) with an access failure—empty results mean `ask user / no match`, not retry.",
          explanation: "An empty list means the query succeeded and zero records matched, so retrying the same query changes nothing. Distinguishing valid empty results (`no customer found — verify email`) from `isError: true` access failures stops useless retry loops.",
          traps: {
            0: "Disabling `tool_choice: \"auto\"` blocks normal tool calling.",
            2: "Returning fake dummy rows creates severe data corruption and hallucinated refunds.",
            3: "Prompt caching saves prefix input tokens; it does not handle tool result semantics."
          }
        },
        {
          id: 13,
          scenarioId: "S1",
          domain: 5,
          task: "5.1",
          selectCount: 1,
          question: "In long multi-turn support disputes, your pipeline runs progressive text summarization after turn 10 to save tokens. Afterward, the agent forgets exact order numbers (`#ORD-99412`) and confuses a `$142.50` refund with `$140`. How should you preserve critical details?",
          hint: "Keep exact IDs, dates, and dollar figures outside lossy prose summaries.",
          options: [
            "Maintain a **persistent case facts block** (one structured entry per active issue) that is never summarized away.",
            "Summarize the conversation twice as aggressively every 3 turns.",
            "Switch to a model with a 2x larger context window and keep using progressive summarization.",
            "Ask the customer to repeat their order number and dollar amount every 5 messages."
          ],
          correct: [0],
          memoryTakeaway: "Store IDs, dates, and amounts in an un-summarized persistent case facts block—progressive summaries blur numbers.",
          explanation: "Progressive summarization naturally rounds numbers and drops exact identifiers. Storing key facts (customer ID, order numbers, exact totals, verified issue statuses) in an un-summarized structured block keeps ground truth intact across long chats.",
          traps: {
            1: "More frequent summarization accelerates loss of exact IDs and amounts.",
            2: "A bigger context window does not prevent lossy summarization if your code keeps overwriting exact numbers.",
            3: "Repeatedly asking users for data already shared creates terrible customer support."
          }
        },
        {
          id: 14,
          scenarioId: "S1",
          domain: 5,
          task: "5.1",
          selectCount: 1,
          question: "`lookup_order` returns a 45-field JSON object per item (including internal warehouse bin hashes, fulfillment telemetry, and audit UUIDs). After 4 lookups, your context budget spikes and accuracy drops. What should you do?",
          hint: "Clean the tool payload before saving it into conversation history.",
          options: [
            "Trim verbose tool results down to the 5–6 fields relevant to support decisions BEFORE appending them to message history.",
            "Omit earlier user messages from the API `messages` array to make room for all 45 fields.",
            "Put all 45 fields inside the system prompt so they stay invisible to the user.",
            "Disable `lookup_order` after the first call."
          ],
          correct: [0],
          memoryTakeaway: "Trim bloated 40+ field tool outputs to key fields BEFORE appending to message history.",
          explanation: "Every turn resends the entire conversation history. Filtering out unused telemetry and retaining only the 5 needed order fields (ID, date, items, amount, status) prevents context bloat and keeps attention focused.",
          traps: {
            1: "Dropping earlier messages destroys conversational coherence on follow-up questions.",
            2: "Putting per-request order dumps in the system prompt still consumes tokens and pollutes static prompt caching.",
            3: "Disabling order lookups breaks multi-order support tickets."
          }
        },
        {
          id: 15,
          scenarioId: "S1",
          domain: 5,
          task: "5.2",
          selectCount: 1,
          question: "To hit the 80%+ first-contact resolution target safely, which combination of situations should trigger **immediate escalation** via `escalate_to_human`?",
          hint: "Escalate when policy has gaps, the user explicitly asks for a human, or the agent stalls—not on simple mild frustration.",
          options: [
            "Policy gaps with no clear rule, explicit customer request for a human manager, or stalled tool recovery after retries.",
            "Any ticket where the customer uses an exclamation mark (`!`) in their first sentence.",
            "Every single request involving more than one line item in an order.",
            "Whenever Claude guesses its internal confidence score is 7 out of 10."
          ],
          correct: [0],
          memoryTakeaway: "Escalate on policy gaps, explicit user preference for a human, or stalled progress—not tone alone.",
          explanation: "Clear escalation triggers focus on genuine resolution boundaries: missing policy rules, direct requests for human review, or exhausted error recovery. This protects safety while avoiding unnecessary escalations that tank first-contact resolution.",
          traps: {
            1: "Negative sentiment or exclamation marks do not equal case complexity—many frustrated users have simple solvable issues.",
            2: "Multi-item orders are easily handled autonomously by decomposing and looking up each item.",
            3: "LLM self-reported 1–10 confidence scores are poorly calibrated and unreliable."
          }
        },

        /* ---------------- SCENARIO 3: Multi-Agent Research System (Q16–Q30) ---------------- */
        {
          id: 16,
          scenarioId: "S3",
          domain: 1,
          task: "1.2",
          selectCount: 1,
          question: "In your Multi-Agent Research System, developers propose letting the **Web Search** subagent invoke the **Findings Synthesis** subagent directly to save time. Why does the **hub-and-spoke coordinator pattern** reject peer-to-peer subagent calls?",
          hint: "Centralizing routing gives you visibility, error control, and clean data flow.",
          options: [
            "Claude Agent SDK adds a special multi-agent fee whenever two subagents share a prompt.",
            "Routing all communication through the coordinator gives unified observability, consistent error handling, and controlled scope routing.",
            "Subagents are technically forbidden from returning JSON if they have a coordinator.",
            "Peer-to-peer calls bypass `CLAUDE.md` files on disk."
          ],
          correct: [1],
          memoryTakeaway: "Hub-and-spoke routing keeps all subagent traffic through the coordinator for observability and error control.",
          explanation: "In hub-and-spoke orchestration, the coordinator owns task decomposition, tracks partial failures, prevents duplicate research loops, and routes verified outputs cleanly between specialized subagents.",
          traps: {
            0: "API billing depends on token usage, not a peer-to-peer surcharge.",
            2: "Subagents routinely return structured JSON payloads back to the coordinator.",
            3: "Peer-to-peer topology is an orchestration choice, unrelated to local `CLAUDE.md` loading."
          }
        },
        {
          id: 17,
          scenarioId: "S3",
          domain: 1,
          task: "1.2",
          selectCount: 1,
          question: "Users ask broad research questions like `\"Compare global EV battery supply chains 2024–2026\"`, yet final reports miss recycling and cathode raw materials entirely. Logs show the coordinator split the prompt into 2 narrow subtopics (`lithium mining` and `EV sales`). What caused this gap?",
          hint: "Trace the failure back to how the coordinator broke up the main topic.",
          options: [
            "The Report Generation subagent lacks internet access.",
            "Overly narrow task decomposition by the coordinator omitted key dimensions of the broad research topic.",
            "The Document Analysis subagent did not receive `tool_choice: \"any\"`.",
            "The coordinator used `stop_reason: \"end_turn\"` instead of `pause_turn`."
          ],
          correct: [1],
          memoryTakeaway: "Broad topics fail when the coordinator decomposes scope too narrowly—partition full subtopics cleanly.",
          explanation: "When a coordinator slices a broad topic into overly narrow subtasks, subagents perform well on their tiny piece while major subject areas go completely unresearched. The coordinator must partition the full research scope without overlap or blind spots.",
          traps: {
            0: "Report Generation is intentionally scoped without web search; missing facts come from upstream search scoping.",
            2: "Forcing tool calls on document analysis does not create missing topics never assigned to search.",
            3: "`end_turn` is the normal completion stop reason; `pause_turn` is for long-running server tools."
          }
        },
        {
          id: 18,
          scenarioId: "S3",
          domain: 1,
          task: "1.3",
          selectCount: 1,
          question: "The coordinator finishes running Web Search and Document Analysis subagents, then spawns the Findings Synthesis subagent with `\"Synthesize the research findings into a brief\"`. Synthesis replies: `\"No findings were provided.\"`. Why did this happen?",
          hint: "Subagents start in an isolated room—they cannot read the coordinator's chat log.",
          options: [
            "Subagents run in isolated context and do NOT inherit the coordinator's conversation history; findings must be passed explicitly in the prompt.",
            "The Findings Synthesis subagent needs `WebSearch` added to its tools so it reads previous agent logs.",
            "Subagent memory automatically syncs only after a 60-second cooldown.",
            "`max_tokens` was too small for the coordinator to share memory."
          ],
          correct: [0],
          memoryTakeaway: "Subagents have isolated context—explicitly pass prior findings inside the subagent's prompt.",
          explanation: "Subagents do not share memory or automatically inherit parent message history. The coordinator must inject complete prior outputs (plus metadata) directly into the subagent's invocation prompt.",
          traps: {
            1: "Adding search tools violates role isolation and still will not give access to another subagent's findings.",
            2: "There is no automatic cross-subagent memory sync timer.",
            3: "Increasing `max_tokens` never shares isolated message histories automatically."
          }
        },
        {
          id: 19,
          scenarioId: "S3",
          domain: 1,
          task: "1.3",
          selectCount: 2,
          question: "You are configuring the Research Coordinator in the Claude Agent SDK with specialized `AgentDefinition` entries for the four subagents. **Select TWO** configuration items required so the coordinator can invoke subagents correctly.",
          hint: "Think about the exact tool name needed in `allowedTools` and how subagent roles are defined.",
          options: [
            "Include `\"Task\"` in the coordinator's `allowedTools` list.",
            "Define each subagent's `AgentDefinition` with clear description, focused system prompt, and restricted tool list.",
            "Give every subagent `\"Task\"` and full write access to `.git` by default.",
            "Set `shared_parent_history: true` so subagents inherit all parent tool logs automatically."
          ],
          correct: [0, 1],
          memoryTakeaway: "Coordinator needs `\"Task\"` in `allowedTools` + well-scoped `AgentDefinition` configs per subagent.",
          explanation: "In the Claude Agent SDK, the `Task` tool is the spawning mechanism, so `\"Task\"` must appear in `allowedTools`. Each subagent also needs an `AgentDefinition` defining its specialty description, system prompt, and scoped tools.",
          traps: {
            2: "Granting `Task` and unrestricted write access breaks hub-and-spoke control and least privilege.",
            3: "`shared_parent_history` is not how subagent isolation works; context must be passed explicitly."
          }
        },
        {
          id: 20,
          scenarioId: "S3",
          domain: 1,
          task: "1.3",
          selectCount: 1,
          question: "A research query requires three independent source lookups (patent filings, academic PDFs, and recent news). Currently the coordinator spawns one subagent, waits for the result, then spawns the next in a new turn, tripling latency. How should you parallelize this?",
          hint: "Claude can emit multiple tool requests inside a single model turn.",
          options: [
            "Instruct the coordinator to emit all three `Task` tool calls within a **single response turn** so they execute in parallel.",
            "Put all three tasks inside a single `Bash` script using `sleep` delays.",
            "Run three separate coordinator agents sequentially in three API sessions.",
            "Disable `tool_use` and ask Claude to generate parallel guesses in plain text."
          ],
          correct: [0],
          memoryTakeaway: "Emit multiple `Task` tool calls in one coordinator response to run independent subagents in parallel.",
          explanation: "When independent sub-tasks have no data dependencies on each other, emitting multiple `Task` tool calls in one assistant turn allows the SDK/orchestrator to run all three subagents concurrently.",
          traps: {
            1: "Shell `sleep` loops are brittle and lose structured subagent isolation.",
            2: "Running sequentially across separate sessions still serializes latency and fragments state.",
            3: "Plain text guesses are ungrounded hallucinations."
          }
        },
        {
          id: 21,
          scenarioId: "S3",
          domain: 1,
          task: "1.2",
          selectCount: 1,
          question: "The Findings Synthesis subagent submits a draft, and the coordinator notices two unsupported claims and one missing 2026 forecast. What is the best pattern to close these gaps before calling Report Generation?",
          hint: "Have the coordinator review output and send targeted follow-up questions back to search/analysis.",
          options: [
            "Run an **iterative refinement loop**: the coordinator spots gaps, re-delegates targeted queries to Search/Analysis, and re-invokes Synthesis until coverage is complete.",
            "Ask Report Generation to fill missing forecast numbers smoothly so the report reads nicely.",
            "Always run the entire 4-agent pipeline twice from scratch even when most of the draft is solid.",
            "Delete any section with missing data without checking if sources exist."
          ],
          correct: [0],
          memoryTakeaway: "Use iterative coordinator refinement loops: inspect synthesis gaps -> targeted re-search -> re-synthesize.",
          explanation: "Iterative refinement uses targeted re-delegation only on the specific missing facts, avoiding wasted full re-runs while ensuring the final cited report has no unverified gaps.",
          traps: {
            1: "Inventing smooth forecast numbers introduces serious hallucinations into cited reports.",
            2: "Blindly re-running all agents duplicates already-completed work and wastes tokens.",
            3: "Silently dropping missing sections hides important gaps from the user."
          }
        },
        {
          id: 22,
          scenarioId: "S3",
          domain: 1,
          task: "1.4",
          selectCount: 1,
          question: "When writing the coordinator prompt that delegates work to Web Search and Document Analysis, should you write a strict step-by-step recipe or clear goals and quality criteria?",
          hint: "Subagents adapt better to messy web sources when given objectives and standards instead of brittle micro-steps.",
          options: [
            "Specify clear **research goals and quality criteria** (source authority, date range, citation rules) so subagents adapt when sources vary.",
            "Write a strict 12-step procedural recipe telling subagents exact search keywords and URL counts regardless of results.",
            "Leave the subagent prompt empty so it invents its own goal on every run.",
            "Copy the entire raw user conversation directly with zero goal framing."
          ],
          correct: [0],
          memoryTakeaway: "Give subagents clear research goals and quality criteria, not rigid step-by-step micro-scripts.",
          explanation: "Real web and document searches hit paywalls, sparse results, or unexpected terminology. Goal-and-criteria prompts empower specialized subagents to adjust queries dynamically while meeting quality bars.",
          traps: {
            1: "Brittle procedural instructions break when a specific query returns zero hits or needs synonym expansion.",
            2: "Empty prompts leave subagents without quality or scope standards.",
            3: "Raw chat logs omit structured scope boundaries and evaluation criteria."
          }
        },
        {
          id: 23,
          scenarioId: "S3",
          domain: 2,
          task: "2.3",
          selectCount: 1,
          question: "To simplify configuration, a developer assigns all **18 MCP tools** across the system (search, PDF, SQL, Slack, Jira, formatting, verification) to every subagent. Tool misrouting spikes and the Synthesis agent starts trying to run web searches itself. Why?",
          hint: "More choices create decision overload for the model.",
          options: [
            "The API blocks tool calls whenever more than 10 tools are sent in one request.",
            "Giving an agent **18 tools instead of 4–5** increases decision complexity and triggers cross-specialization misuse.",
            "Tool schemas over 10 items automatically disable `stop_reason`.",
            "Adding tools forces Claude into single-turn text mode."
          ],
          correct: [1],
          memoryTakeaway: "4–5 role-focused tools = sharp accuracy; 18 tools = decision confusion and misuse.",
          explanation: "Giving an agent too many tools (the 18-tool degradation cliff) inflates prompt noise and causes agents to call tools outside their job (such as Synthesis attempting web searches). Keep each agent focused on 4–5 relevant tools.",
          traps: {
            0: "The API supports large tool arrays technically, even though accuracy degrades when one agent holds too many.",
            2: "`stop_reason` works normally regardless of tool count.",
            3: "Extra tools increase wrong tool calls rather than disabling tool use."
          }
        },
        {
          id: 24,
          scenarioId: "S3",
          domain: 2,
          task: "2.3",
          selectCount: 1,
          question: "While drafting claims, Findings Synthesis often needs quick checks (dates, numbers, names). Routing every check back through Coordinator -> Web Search -> Synthesis adds 2–3 round trips and **+40% latency**. Evaluation shows **85%** are simple fact checks and **15%** need deeper investigation. What is the optimal fix?",
          hint: "Apply least privilege for the 85% common case while keeping deep searches routed cleanly.",
          options: [
            "Give Synthesis a scoped `verify_fact` tool for simple checks, while deep 15% investigations still route through the coordinator to Web Search.",
            "Grant Synthesis access to all web scraping, browser, and search tools directly.",
            "Batch every verification question until the very end of the synthesis pass, then run all checks together.",
            "Have Web Search speculatively cache extra pages around every source before knowing what Synthesis needs."
          ],
          correct: [0],
          memoryTakeaway: "Give scoped cross-role tools (`verify_fact`) for the 85% simple checks; route deep 15% work via coordinator.",
          explanation: "Giving Synthesis one narrow `verify_fact` tool eliminates 85% of coordinator round trips while preserving separation of concerns and keeping full web search isolated to the Web Search agent.",
          traps: {
            1: "Over-provisioning full search tools violates least privilege and triggers tool bloat.",
            2: "Delaying fact verification until the end creates blocking dependencies when later reasoning relies on earlier facts.",
            3: "Speculative caching wastes context tokens guessing unpredictably what claims Synthesis will check."
          }
        },
        {
          id: 25,
          scenarioId: "S3",
          domain: 2,
          task: "2.1",
          selectCount: 2,
          question: "Your Document Analysis subagent has two tools: `analyze_content` and a mega-tool `analyze_document` that simultaneously extracts metrics, summarizes text, and checks claims. Agents constantly call the wrong one or get incomplete outputs. **Select TWO** improvements.",
          hint: "Clarify confusing names and break giant multi-job tools into focused single-purpose contracts.",
          options: [
            "Rename overlapping tools clearly (e.g., `analyze_content` -> `extract_web_results`) with distinct descriptions.",
            "Split generic `analyze_document` into narrow tools: `extract_data_points`, `summarize_content`, and `verify_claim_against_source`.",
            "Combine both tools into one `do_everything` tool with 12 optional boolean flags.",
            "Keep the exact names and add `\"please choose carefully\"` to the system prompt."
          ],
          correct: [0, 1],
          memoryTakeaway: "Rename overlapping tools clearly and split generic mega-tools into focused single-purpose contracts.",
          explanation: "Renaming ambiguous tools eliminates overlap between web and document tasks, while splitting a generic multi-purpose tool gives each operation a crisp input/output schema and reliable selection.",
          traps: {
            2: "Mega-tools with dozens of optional flags worsen parameter errors and selection ambiguity.",
            3: "Polite warnings do not solve overlapping names and vague tool boundaries."
          }
        },
        {
          id: 26,
          scenarioId: "S3",
          domain: 2,
          task: "2.3",
          selectCount: 1,
          question: "Document Analysis currently uses a generic `fetch_url` tool, and occasionally tries crawling external news sites instead of analyzing retrieved repository documents. What tool change enforces its proper boundary?",
          hint: "Swap unconstrained generic tools for validated, purpose-built alternatives.",
          options: [
            "Replace `fetch_url` with a constrained `load_document` tool that only accepts validated internal/approved document IDs or URLs.",
            "Add a warning inside `CLAUDE.md` telling the agent not to visit external URLs.",
            "Give the agent `Bash` with `curl` so it writes custom filters.",
            "Set `tool_choice: \"none\"` on Document Analysis."
          ],
          correct: [0],
          memoryTakeaway: "Replace unconstrained tools (`fetch_url`) with constrained domain tools (`load_document`).",
          explanation: "Replacing generic `fetch_url` with `load_document` validates document identifiers programmatically, locking the Document Analysis subagent to its specialization and eliminating off-scope crawling.",
          traps: {
            1: "Prompt or `CLAUDE.md` guidance cannot physically block a URL call when `fetch_url` accepts any domain.",
            2: "Giving raw `Bash` and `curl` widens the security surface dramatically.",
            3: "`tool_choice: \"none\"` prevents the agent from calling any tools at all."
          }
        },
        {
          id: 27,
          scenarioId: "S3",
          domain: 2,
          task: "2.2",
          selectCount: 1,
          question: "When the Web Search subagent hits a temporary 503 timeout on one API source, it immediately aborts the whole search task and crashes the coordinator pipeline. What is the proper **error recovery boundary**?",
          hint: "Handle temporary retries locally inside the subagent; pass unresolvable failures + partial findings up.",
          options: [
            "Retry transient failures locally inside the subagent first; escalate to the coordinator only if unresolved, including partial results and what was attempted.",
            "Catch the 503 error silently and fabricate placeholder URLs so the coordinator stays happy.",
            "Immediately abort the entire multi-agent workflow on the first transient timeout.",
            "Have Web Search call Report Generation directly to write an error page."
          ],
          correct: [0],
          memoryTakeaway: "Recover transient errors locally inside subagents; propagate only unresolved errors with partial results.",
          explanation: "Subagents should handle transient retries locally. If a source remains unreachable, returning partial verified results plus structured details of what failed lets the coordinator reroute or disclose the gap gracefully.",
          traps: {
            1: "Fabricating placeholder sources destroys trust and citation accuracy.",
            2: "Killing the whole research run discards useful work from healthy subagents.",
            3: "Subagents must never bypass the coordinator to talk to Report Generation."
          }
        },
        {
          id: 28,
          scenarioId: "S3",
          domain: 5,
          task: "5.1",
          selectCount: 1,
          question: "Report Generation receives dozens of research summaries in one large prompt, yet consistently misses key statistics buried in the middle of the context. A teammate suggests simply upgrading to a **larger context window** model. Why will that NOT reliably fix the issue?",
          hint: "Bigger buckets do not fix where model attention drops inside long text.",
          options: [
            "The **lost-in-the-middle** effect still weakens attention on middle tokens regardless of total window size; place key facts first/last with explicit section headers.",
            "Claude ignores middle text automatically unless `strict: true` is turned on.",
            "Larger context windows automatically enable lossy compression on numbers.",
            "Report Generation should discard citations so prompts stay tiny."
          ],
          correct: [0],
          memoryTakeaway: "A bigger context window does NOT cure lost-in-the-middle—put key findings first with clear section headers.",
          explanation: "Models pay stronger attention to the beginning and end of large prompts than the middle. Trimming irrelevant noise, placing key takeaways first, and structuring data under crisp section headers solves lost-in-the-middle far better than merely expanding window size.",
          traps: {
            1: "`strict: true` governs output tool schema, not input attention.",
            2: "Context windows do not silently compress numbers unless your app summarizes them.",
            3: "Dropping citations breaks the core research system requirement."
          }
        },
        {
          id: 29,
          scenarioId: "S3",
          domain: 5,
          task: "5.6",
          selectCount: 1,
          question: "Web Search finds a 2024 analyst PDF stating 18% market share, while a newer 2026 filing states 27%. When passing data to Findings Synthesis and Report Generation, how should you preserve **information provenance**?",
          hint: "Never average conflicting figures or strip dates and source links.",
          options: [
            "Keep structured metadata (source URL, document title, page/section, publication date) separated from content so the report cites both figures with their dates.",
            "Tell Synthesis to average 18% and 27% into `22.5%` so there is no contradiction.",
            "Strip URLs and dates before Synthesis to save tokens, keeping only raw numbers.",
            "Always drop the older source silently without noting any conflict."
          ],
          correct: [0],
          memoryTakeaway: "Separate content from provenance metadata (URL, title, date) and report conflicts transparently.",
          explanation: "Structured provenance separation preserves attribution all the way to the final cited report. Reporting conflicting figures with exact publication dates explains *why* numbers differ (2024 vs 2026) instead of hiding or blending them.",
          traps: {
            1: "Averaging two different years invents a fake statistic not present in any source.",
            2: "Stripping URLs and dates makes accurate citations impossible.",
            3: "Hiding conflicting evidence without date context reduces analytical transparency."
          }
        },
        {
          id: 30,
          scenarioId: "S3",
          domain: 5,
          task: "5.3",
          selectCount: 1,
          question: "The Patent Search source stays locked behind an expired token during a run, while Web News and Academic Analysis succeed. How should the coordinator propagate this failure to Report Generation?",
          hint: "Do not discard healthy work or pretend patent search ran—pass partial coverage and explicit gap context.",
          options: [
            "Pass the verified News and Academic findings PLUS structured context noting the Patent Search access failure so the report discloses the coverage gap.",
            "Tell Report Generation that Patent Search returned zero patents exist worldwide.",
            "Delete all News and Academic results and return a blank error string to the user.",
            "Wait indefinitely inside an infinite retry loop until an admin updates the token."
          ],
          correct: [0],
          memoryTakeaway: "Propagate structured gap context + healthy partial findings so outputs disclose access limits honestly.",
          explanation: "Distinguishing an access gap from empty results allows the system to deliver valuable verified findings from healthy sources while transparently flagging that patent records could not be queried.",
          traps: {
            1: "Claiming zero patents exist turns an auth failure into a false factual claim.",
            2: "Throwing away healthy findings wastes completed work when partial results are still valuable.",
            3: "Infinite loops hang production pipelines indefinitely."
          }
        },

        /* ---------------- SCENARIO 5: Claude Code for Continuous Integration (Q31–Q45) ---------------- */
        {
          id: 31,
          scenarioId: "S5",
          domain: 3,
          task: "3.1",
          selectCount: 1,
          question: "Your tech lead added strict PR formatting and TypeScript conventions to `~/.claude/CLAUDE.md` on her laptop. When a new developer clones the repository and runs Claude Code, Claude ignores all those conventions. Why?",
          hint: "Compare personal home-directory configuration against files committed to Git.",
          options: [
            "`~/.claude/CLAUDE.md` is personal user-level configuration; shared team standards must live in project-level `CLAUDE.md` (or `.claude/CLAUDE.md`) committed to Git.",
            "New developers must run `claude --sync-global` after every `git pull`.",
            "Claude Code ignores `CLAUDE.md` files unless `CI=true` is set locally.",
            "TypeScript rules only work when placed inside `package.json`."
          ],
          correct: [0],
          memoryTakeaway: "`~/.claude/CLAUDE.md` = personal only; project `CLAUDE.md` / `.claude/CLAUDE.md` = shared via Git.",
          explanation: "Claude Code has three configuration layers: user (`~/.claude/CLAUDE.md`), project (`CLAUDE.md` or `.claude/CLAUDE.md`), and directory-level. Only project and repo files committed to version control travel to teammates and CI runners.",
          traps: {
            1: "`--sync-global` does not exist in Claude Code.",
            2: "Project `CLAUDE.md` loads automatically in normal interactive and CI sessions.",
            3: "`package.json` holds Node dependencies and scripts, not Claude Code instructions."
          }
        },
        {
          id: 32,
          scenarioId: "S5",
          domain: 3,
          task: "3.1",
          selectCount: 2,
          question: "Your root `CLAUDE.md` grew to hundreds of lines covering CI scripts, Python billing standards, React UI rules, and legacy docs, wasting context tokens on every task. **Select TWO** recommended Claude Code ways to modularize these instructions.",
          hint: "Break large instruction files into focused topic files and selective package references.",
          options: [
            "Split universal topics into focused files inside `.claude/rules/` (such as `testing.md` and `deployment.md`).",
            "Use `@import` syntax inside package-level `CLAUDE.md` files to pull in only relevant standards for that package.",
            "Compress all instructions into base64 strings inside `.env`.",
            "Move all standards into `~/.claude/commands/` on each developer's desktop."
          ],
          correct: [0, 1],
          memoryTakeaway: "Modularize monolithic `CLAUDE.md` with `.claude/rules/*.md` and `@import`; verify loaded files via `/memory`.",
          explanation: "Breaking a giant `CLAUDE.md` into `.claude/rules/` topic files and using `@import` per package keeps context crisp and maintainable, and developers can verify what loaded anytime using `/memory`.",
          traps: {
            2: "Base64 strings in `.env` are unreadable environment variables, not Claude instructions.",
            3: "User-level `~/.claude/commands/` is neither shared in Git nor automatically loaded as standing project context."
          }
        },
        {
          id: 33,
          scenarioId: "S5",
          domain: 3,
          task: "3.3",
          selectCount: 1,
          question: "You want Claude Code to enforce strict API response naming rules **only** when editing files under `src/api/`, and test mocking rules **only** for `**/*.test.tsx` files scattered across 20 folders. Where should these rules live?",
          hint: "Use path-scoped glob patterns instead of putting rules in root `CLAUDE.md` or copying files into 20 directories.",
          options: [
            "In root `CLAUDE.md` with prose saying `\"Please ignore these unless editing src/api or tests\"`.",
            "In `.claude/rules/` markdown files using YAML frontmatter `paths:` glob patterns (e.g., `paths: [\"src/api/**/*\"]` and `[\"**/*.test.tsx\"]`).",
            "Copy a separate `CLAUDE.md` manually into all 20 subdirectories.",
            "Inside a personal slash command developers remember to run before saving files."
          ],
          correct: [1],
          memoryTakeaway: "Use `.claude/rules/` with YAML `paths:` globs for file-type or folder-specific rules across the repo.",
          explanation: "Path-scoped `.claude/rules/*.md` files with YAML frontmatter `paths` fields load only when Claude edits matching files. This avoids context pollution and handles files scattered across many folders cleanly.",
          traps: {
            0: "Root `CLAUDE.md` loads unconditionally on every turn, wasting tokens and relying on Claude to ignore irrelevant sections.",
            2: "Duplicating `CLAUDE.md` in 20 test folders creates maintenance drift whenever one rule changes.",
            3: "Manual slash commands are easy to forget and do not run automatically in CI."
          }
        },
        {
          id: 34,
          scenarioId: "S5",
          domain: 3,
          task: "3.2",
          selectCount: 1,
          question: "Your team wants a shared `/pr-check` custom slash command that runs your pre-CI verification checklist for every developer who clones the repo. Where do you save `pr-check.md`?",
          hint: "Project commands checked into Git live inside `.claude/` at the repository level.",
          options: [
            "In `.claude/commands/` inside the project repository.",
            "In `~/.claude/commands/` in each developer's home directory.",
            "Directly inside the root `CLAUDE.md` file.",
            "In `/etc/claude/slash_commands/`."
          ],
          correct: [0],
          memoryTakeaway: "Shared team slash commands = `.claude/commands/` in repo; personal commands = `~/.claude/commands/`.",
          explanation: "Custom slash commands placed in `.claude/commands/` are tracked in Git and available immediately to every teammate who pulls the repository.",
          traps: {
            1: "`~/.claude/commands/` is user-scoped and stays strictly on one machine.",
            2: "`CLAUDE.md` defines always-loaded project context, not custom slash command endpoints.",
            3: "`/etc/claude/slash_commands/` is not a valid Claude Code command directory."
          }
        },
        {
          id: 35,
          scenarioId: "S5",
          domain: 3,
          task: "3.2",
          selectCount: 1,
          question: "You create a repo skill `.claude/skills/dep-audit/SKILL.md` that scans hundreds of dependencies and prints verbose logs. You do NOT want those long scan logs polluting your active coding session, and the skill must never edit source files. Which `SKILL.md` frontmatter settings fit best?",
          hint: "Isolate noisy skills in their own sub-agent context and lock down tool access.",
          options: [
            "Set `context: fork` and restrict `allowed-tools` to read-only operations (plus `argument-hint` if parameters are needed).",
            "Put the skill instructions inside root `CLAUDE.md` so they run on every prompt.",
            "Set `mode: silent` and `read_only: true` in `package.json`.",
            "Use `/compact` manually after every time you read a dependency file."
          ],
          correct: [0],
          memoryTakeaway: "Skills use `SKILL.md` frontmatter: `context: fork` isolates noisy work, `allowed-tools` blocks unsafe edits.",
          explanation: "`context: fork` runs the skill inside an isolated subagent context so verbose output never clutters the main session, while `allowed-tools` restricts the skill from calling `Edit`, `Write`, or destructive tools.",
          traps: {
            1: "`CLAUDE.md` is for always-loaded universal standards, not on-demand noisy task workflows.",
            2: "`package.json` does not configure Claude Code skill isolation or tool permissions.",
            3: "Manual `/compact` summarizes your main chat history reactively instead of isolating skill output."
          }
        },
        {
          id: 36,
          scenarioId: "S5",
          domain: 3,
          task: "3.2",
          selectCount: 1,
          question: "One senior engineer loves the team's shared `.claude/skills/security-scan/SKILL.md`, but wants a personal tweaked version that outputs Jira-formatted tickets without changing the shared skill for teammates. What should she do?",
          hint: "Personal skills live in home directory under a distinct name.",
          options: [
            "Create a differently named personal skill in `~/.claude/skills/` (for example `my-jira-scan/SKILL.md`).",
            "Edit `.claude/skills/security-scan/SKILL.md` and run `git update-index --assume-unchanged`.",
            "Overwrite the team's `CLAUDE.md` with her personal Jira format.",
            "Ask CI/CD to strip Jira text out of her commits automatically."
          ],
          correct: [0],
          memoryTakeaway: "Keep personal skill tweaks in `~/.claude/skills/` with a distinct name so teammates stay unaffected.",
          explanation: "Placing personal skills in `~/.claude/skills/` with a separate name lets an engineer customize workflows freely without polluting Git or breaking shared team conventions.",
          traps: {
            1: "Editing tracked repo files risks accidental merges and creates divergence from team tools.",
            2: "Putting personal formatting inside shared `CLAUDE.md` forces it on the entire team.",
            3: "Modifying commits in CI adds brittle pipeline hacks to work around a simple local preference."
          }
        },
        {
          id: 37,
          scenarioId: "S5",
          domain: 3,
          task: "3.4",
          selectCount: 1,
          question: "Before rolling out automated CI checks on a repository, your team assigns Claude Code to restructure a tightly coupled authentication monolith into separate service modules across dozens of files with multiple possible dependency boundaries. Should you start in **Plan Mode** or **Direct Execution**?",
          hint: "Big multi-file architecture changes with trade-offs need planning before writing code.",
          options: [
            "Start in **Plan Mode** to explore dependencies, evaluate service boundaries, and approve an architecture plan before editing files.",
            "Use **Direct Execution** immediately so Claude edits dozens of files on the first turn without pausing.",
            "Run `claude -p \"split monolith\"` inside GitHub Actions without reviewing any changes.",
            "Disable `Read` and `Grep` so Claude writes the microservices from memory."
          ],
          correct: [0],
          memoryTakeaway: "Plan Mode = large multi-file architecture & trade-offs; Direct Execution = small, clear, localized edits.",
          explanation: "Plan Mode is built for complex, multi-file tasks involving architectural choices and unknown dependencies. Once the plan is agreed, Claude executes cleanly—whereas small single-file bug fixes fit Direct Execution.",
          traps: {
            1: "Jumping straight into editing dozens of files often leads to broken imports and half-finished refactors.",
            2: "Unreviewed automated CI runs on a sweeping architectural rewrite invite major regressions.",
            3: "Disabling code exploration tools forces blind guessing."
          }
        },
        {
          id: 38,
          scenarioId: "S5",
          domain: 3,
          task: "3.6",
          selectCount: 1,
          question: "Your CI pipeline script runs `claude \"Analyze this pull request for security issues\"`, and every job hangs indefinitely because logs show Claude Code waiting for interactive terminal input. What is the correct approach for an automated pipeline?",
          hint: "Remember the documented flag that prints output to stdout and exits immediately.",
          options: [
            "Add the `-p` (or `--print`) flag so Claude processes the prompt, prints output to stdout, and exits cleanly.",
            "Set the `CLAUDE_HEADLESS=true` environment variable.",
            "Pass the `--batch` flag to disable terminal input.",
            "Pipe `yes | claude ...` to click past all prompts blindly."
          ],
          correct: [0],
          memoryTakeaway: "`-p` (`--print`) = Print & Exit for CI/CD (`CLAUDE_HEADLESS` and `--batch` do NOT exist).",
          explanation: "The `-p` / `--print` flag is the documented non-interactive mode for scripts and CI/CD pipelines (and `--bare` can further streamline scripted calls that do not need hooks). `CLAUDE_HEADLESS` and `--batch` do not exist.",
          traps: {
            1: "`CLAUDE_HEADLESS` does not exist in Claude Code.",
            2: "`--batch` is not a valid Claude Code CLI flag.",
            3: "Piping `yes` blindly approves potentially unsafe commands and still fails interactive UI prompts."
          }
        },
        {
          id: 39,
          scenarioId: "S5",
          domain: 3,
          task: "3.1",
          selectCount: 1,
          question: "Every developer and CI job needs the GitHub and internal-metrics MCP servers configured cleanly without committing secret API tokens into Git. Where should the MCP server config go?",
          hint: "Use the repo-level MCP config file with environment variable placeholders.",
          options: [
            "In project-level `.mcp.json` committed to Git, referencing tokens via environment variable expansion (e.g., `${GITHUB_TOKEN}`).",
            "Hardcoded with plaintext API keys inside root `CLAUDE.md`.",
            "Inside each engineer's personal `~/.claude/settings.local.json` only.",
            "Inside `.claude/commands/mcp.md`."
          ],
          correct: [0],
          memoryTakeaway: "Share MCP servers across team & CI via `.mcp.json` using `${ENV_VAR}` expansion—never commit secrets.",
          explanation: "Project-scoped `.mcp.json` shares standardized MCP server definitions across teammates and CI runners while environment variable expansion keeps credentials securely in secrets managers rather than Git.",
          traps: {
            1: "Hardcoding plaintext tokens in `CLAUDE.md` leaks secrets into version control.",
            2: "Local user settings are not shared with teammates or CI pipelines.",
            3: "`.claude/commands/` defines slash commands, not MCP server transports."
          }
        },
        {
          id: 40,
          scenarioId: "S5",
          domain: 3,
          task: "3.6",
          selectCount: 2,
          question: "In your automated PR workflow, Claude Code must NEVER edit `.github/workflows/` or run `curl` to arbitrary external servers. **Select TWO** runtime controls that actually enforce this security boundary.",
          hint: "`CLAUDE.md` only guides behavior; real enforcement comes from Claude Code permissions and hooks.",
          options: [
            "Configure `PreToolUse` hooks (for `Edit|Write` and `Bash`) to inspect target paths/URLs and block disallowed calls before execution.",
            "Configure runtime `permissions.deny` rules (stopping `curl`/`wget` and protected paths) paired with `WebFetch(domain:...)` if specific domains are allowed.",
            "Write `\"Do NOT touch .github/workflows or use curl\"` inside `CLAUDE.md` alone.",
            "Create a `Bash(curl https://approved.example.com/*)` allow rule without a hook or deny rule, assuming it blocks `-L` redirects or `$URL` variables."
          ],
          correct: [0, 1],
          memoryTakeaway: "Permissions and `PreToolUse` hooks enforce hard security rules (`CLAUDE.md` only guides).",
          explanation: "Claude Code runtime permission rules and `PreToolUse` hooks enforce boundaries outside the model's control. Pairing `Bash` deny rules (`curl`/`wget`) with `WebFetch(domain:...)` or a `PreToolUse` URL validator avoids fragile argument-matching gaps.",
          traps: {
            2: "`CLAUDE.md` instructions guide what Claude tries, not what the runtime permits.",
            3: "Prefix patterns on `curl` URLs are fragile and miss flags before the URL (`curl -L`), redirects, or shell variables (`$URL`)."
          }
        },
        {
          id: 41,
          scenarioId: "S5",
          domain: 3,
          task: "3.5",
          selectCount: 1,
          question: "Yesterday you spent 20 turns naming a session `auth-refactor` to analyze the codebase. Today you edited 3 files (`auth.ts`, `jwt.ts`, `routes.ts`) manually and want Claude to continue cleanly without relying on outdated file reads. What should you do?",
          hint: "Resume your named session and point Claude specifically to the changed files—or fork when exploring alternatives.",
          options: [
            "Run `claude --resume auth-refactor` and explicitly tell Claude which 3 files changed so it re-reads them (or start fresh with a summary if most context is stale).",
            "Resume the session silently without mentioning edits so Claude saves time by using yesterday's cached file reads.",
            "Run `fork_session` ten times until the file edits merge automatically.",
            "Never resume sessions—always re-explore the entire repository from scratch even if 1 file changed."
          ],
          correct: [0],
          memoryTakeaway: "Use `--resume` + tell Claude which files changed (use `fork_session` to test competing approaches).",
          explanation: "Resuming a named session preserves valid architectural context, while explicitly listing the 3 modified files triggers targeted re-reads instead of stale assumptions. When testing two competing strategies from one baseline, use `fork_session`.",
          traps: {
            1: "Silent resumption causes Claude to write contradictory patches based on stale yesterday tool results.",
            2: "`fork_session` branches parallel explorations; it does not magically sync unannounced disk changes.",
            3: "Throwing away valid analysis over 3 minor file edits wastes time and tokens."
          }
        },
        {
          id: 42,
          scenarioId: "S5",
          domain: 3,
          task: "3.5",
          selectCount: 1,
          question: "When using Claude Code to auto-generate missing unit tests in a long dev loop, tests start failing after context compaction because Claude forgets the project uses `bun test` instead of `npm test`. How can you preserve that critical reminder automatically after compaction?",
          hint: "Look at Claude Code lifecycle hooks that fire right after context compaction.",
          options: [
            "Configure a `SessionStart` hook with `matcher: \"compact\"` in `.claude/settings.json` to echo `\"Use bun test, not npm\"` back into context.",
            "Put `npm` on a global OS firewall blocklist.",
            "Ask developers to watch CI logs live and type the reminder manually.",
            "Disable all tests whenever `/compact` runs."
          ],
          correct: [0],
          memoryTakeaway: "Use a `SessionStart` (`matcher: \"compact\"`) hook to re-inject vital test/build reminders after compaction.",
          explanation: "A `SessionStart` hook matching `compact` fires immediately when context compacts, re-injecting essential repo rules (like `bun test`) deterministically so iterative test-fix loops stay accurate.",
          traps: {
            1: "Blocking `npm` without telling Claude to use `bun` just causes recurring command errors.",
            2: "Manual babysitting defeats automated CI/dev workflows.",
            3: "Skipping tests degrades code quality."
          }
        },
        {
          id: 43,
          scenarioId: "S5",
          domain: 4,
          task: "4.1",
          selectCount: 1,
          question: "Your automated CI PR reviewer floods developers with trivial formatting nitpicks alongside real SQL injection bugs, so devs start ignoring every PR comment. How should you rewrite the review prompt to calibrate severity and cut false positives?",
          hint: "Replace vague severity labels with explicit categorical rules and concrete code samples.",
          options: [
            "Define explicit severity categories with **concrete code examples** showing what counts as `Critical` (report) vs `Minor/Style` (ignore).",
            "Add `\"Only report issues if your confidence is 9/10 or higher\"` to the prompt.",
            "Switch to sentiment analysis to check how annoyed the PR author looks.",
            "Limit comments to exactly 1 bug per pull request regardless of code quality."
          ],
          correct: [0],
          memoryTakeaway: "Explicit categorical criteria + concrete CODE examples crush vague confidence thresholds for precision.",
          explanation: "Models calibrate dramatically better from concrete code examples of true positives vs ignored nitpicks than from abstract adjectives (`\"only major bugs\"`) or self-reported 1–10 confidence scores.",
          traps: {
            1: "LLM self-reported confidence scores are poorly calibrated and do not distinguish style nitpicks from real bugs.",
            2: "Sentiment analysis does not measure code defect severity.",
            3: "A hard 1-comment cap hides multiple real security bugs in one PR."
          }
        },
        {
          id: 44,
          scenarioId: "S5",
          domain: 4,
          task: "4.6",
          selectCount: 1,
          question: "When a pull request touches **14 files**, your single-pass CI review gives deep feedback on the first few files and skips obvious bugs in the remaining files. What is the **best architectural fix**?",
          hint: "Break large PR attention across focused single-file passes plus a cross-file integration pass.",
          options: [
            "Split the review into focused passes: review **each file individually** for local issues, then run a **cross-file integration pass** for cross-module data flow.",
            "Require developers to split every PR into smaller submissions of 3–4 files before CI runs.",
            "Switch to a higher-tier model with a larger context window to give all 14 files adequate attention in one pass.",
            "Run three independent review passes on the full PR and only flag issues appearing in at least two of the three runs."
          ],
          correct: [0],
          memoryTakeaway: "Beat multi-file attention dilution with per-file passes + a cross-file integration pass.",
          explanation: "Attention dilutes across 14 files in a single pass. Reviewing each file individually ensures consistent depth per file, while a dedicated integration pass examines cross-file data flow cleanly.",
          traps: {
            1: "Forcing developers to split unified features into 3–4 file PRs slows velocity and fragments logical reviews.",
            2: "Switching to a larger context window does not solve attention quality issues across many files in one pass.",
            3: "Consensus across 3 diluted passes suppresses real bugs that are caught intermittently in single runs."
          }
        },
        {
          id: 45,
          scenarioId: "S5",
          domain: 4,
          task: "4.6",
          selectCount: 1,
          question: "In your CI pipeline, Claude generates a patch in Session A and you then ask Session A: `\"Check your own code for edge-case bugs\"`. It routinely approves its own patch even when subtle edge-case bugs remain. How do you fix this **self-review blind spot**?",
          hint: "A fresh instance without the author's reasoning history spots defects far better.",
          options: [
            "Run a **separate, fresh Claude review instance** (seeing only the diff and criteria, without Session A's generation reasoning).",
            "Ask Session A the same question twice using bolder exclamation marks.",
            "Raise temperature to `1.0` inside Session A so it argues with itself.",
            "Delete all unit tests and rely purely on Session A's confirmation."
          ],
          correct: [0],
          memoryTakeaway: "Use an independent fresh Claude instance to review generated code—avoid same-session self-review bias.",
          explanation: "An instance that just reasoned its way into writing a patch anchors on its own assumptions and misses flaws. A separate clean instance evaluates the resulting diff objectively against explicit review criteria.",
          traps: {
            1: "Repeating prompts inside the anchored context fails to break self-confirmation bias.",
            2: "Higher temperature adds random noise rather than clean adversarial evaluation.",
            3: "Skipping deterministic tests weakens CI verification."
          }
        },

        /* ---------------- SCENARIO 6: Structured Data Extraction (Q46–Q60) ---------------- */
        {
          id: 46,
          scenarioId: "S6",
          domain: 1,
          task: "1.6",
          selectCount: 1,
          question: "Your invoice pipeline handles scanned OCR PDFs that often contain misaligned tax tables and footnotes. Trying to parse raw PDF text, map fields, and reconcile totals in one giant single-turn prompt causes silent math errors. How should you structure the workflow?",
          hint: "Chain distinct, verifiable steps rather than cramming extraction and math verification into one leap.",
          options: [
            "Use **prompt chaining**: extract raw fields cleanly first, validate arithmetic/schema programmatically, then run a targeted correction pass only on mismatches.",
            "Stuff 10 unrelated tax textbooks into the system prompt and keep a single pass.",
            "Replace JSON output with unstructured prose so Claude reasons more freely.",
            "Turn off validation checks so every single invoice passes smoothly."
          ],
          correct: [0],
          memoryTakeaway: "Chain extraction -> deterministic validation -> targeted repair instead of one overloaded prompt.",
          explanation: "Prompt chaining separates messy text extraction from deterministic validation and focused reconciliation, catching mismatches reliably instead of hiding arithmetic errors inside a single unverified response.",
          traps: {
            1: "Adding irrelevant textbook material dilutes attention and wastes input tokens.",
            2: "Unstructured text breaks downstream ERP JSON ingestion.",
            3: "Disabling validation pushes bad financial numbers straight into production."
          }
        },
        {
          id: 47,
          scenarioId: "S6",
          domain: 2,
          task: "2.3",
          selectCount: 1,
          question: "An extraction agent has `extract_metadata`, `lookup_vendor_id`, and `save_record`. Sometimes it jumps straight to `lookup_vendor_id` with guessed vendor names before reading document headers, or replies in chat prose instead of calling any tool. How do you enforce calling `extract_metadata` first?",
          hint: "Control `tool_choice` explicitly on turn 1, then switch back for turn 2.",
          options: [
            "Set `tool_choice: {\"type\": \"tool\", \"name\": \"extract_metadata\"}` on turn 1 (and `\"auto\"` or `\"any\"` on subsequent turns).",
            "Write `\"Please run extract_metadata first\"` inside a comment in `CLAUDE.md`.",
            "Set `tool_choice: \"none\"` on turn 1.",
            "Delete `lookup_vendor_id` completely."
          ],
          correct: [0],
          memoryTakeaway: "Use forced `tool_choice: {type: \"tool\", name: \"...\"}` to guarantee a first step; `\"any\"` guarantees a tool call.",
          explanation: "Forced tool selection guarantees Claude calls `extract_metadata` on turn 1 before moving to `auto` on follow-up turns (`\"any\"` guarantees *some* tool is called rather than plain prose).",
          traps: {
            1: "Prompt suggestions alone cannot guarantee tool ordering 100% of the time.",
            2: "`tool_choice: \"none\"` blocks all tool calling.",
            3: "Deleting `lookup_vendor_id` breaks vendor ID matching needed later in the workflow."
          }
        },
        {
          id: 48,
          scenarioId: "S6",
          domain: 2,
          task: "2.1",
          selectCount: 1,
          question: "Your extraction tool expects a nested array of `line_items` (each containing SKU, tax rate, and currency sub-objects). Claude occasionally formats discounts negatively or puts percentages as `\"15%\"` instead of `0.15`. What tool definition field helps teach exact nested formatting?",
          hint: "Show concrete valid input JSON samples right inside the tool definition.",
          options: [
            "Add an `input_examples` array on the tool definition showing valid nested `line_items` objects (matching `input_schema`).",
            "Rename the tool from `save_invoice` to `save_invoice_v2_final`.",
            "Set `temperature: 1.0` so Claude tries varied number formats.",
            "Remove all nested objects and ask Claude to comma-join everything into one string."
          ],
          correct: [0],
          memoryTakeaway: "Use `input_examples` in tool definitions (validated against `input_schema`) to nail tricky nested formats.",
          explanation: "Optional `input_examples` inside the tool definition demonstrate exact schema-valid nested values (like `0.15` instead of `\"15%\"`), cutting ambiguity on complex payloads.",
          traps: {
            1: "Changing the tool name alone teaches nothing about internal field formatting.",
            2: "High temperature increases formatting inconsistency.",
            3: "Flattening structured nested objects into one string breaks downstream typed validation."
          }
        },
        {
          id: 49,
          scenarioId: "S6",
          domain: 4,
          task: "4.3",
          selectCount: 1,
          question: "Your finance pipeline extracts `supplier_name`, `invoice_total`, and `ABN` from PDF invoices into JSON. About **one in ten** invoices has no ABN printed, and on those invoices Claude returns a plausible made-up ABN. What is the **best first change**?",
          hint: "If the schema forces a non-empty string, Claude guesses to satisfy the schema.",
          options: [
            "Make `ABN` **nullable** (`[\"string\", \"null\"]`) in the JSON schema and instruct Claude to return `null` when missing.",
            "Add `\"NEVER lie\"` in bold at the end of the system prompt while keeping `ABN` strictly a required string.",
            "Fine-tune a custom model on 10,000 synthetic invoices.",
            "Drop `ABN` from the schema for all 100% of invoices."
          ],
          correct: [0],
          memoryTakeaway: "Make missing-prone fields **nullable** in JSON Schema so Claude returns `null` instead of fabricating values.",
          explanation: "When a schema requires a non-null string, the model tries to comply even when the document lacks the field—producing plausible hallucinations. Allowing `null` removes that forced pressure immediately.",
          traps: {
            1: "Prompt warnings cannot override a rigid non-nullable JSON schema constraint.",
            2: "Fine-tuning is out of scope and unnecessary for a simple schema fix.",
            3: "Removing `ABN` everywhere loses vital data on the invoices that actually print it."
          }
        },
        {
          id: 50,
          scenarioId: "S6",
          domain: 4,
          task: "4.3",
          selectCount: 2,
          question: "Downstream database writes crash whenever Claude outputs markdown code-block fences, wrong value types, or missing required keys. **Select TWO** Anthropic API mechanisms that **guarantee** exact JSON schema conformance.",
          hint: "Pick deterministic schema enforcement on either tool inputs or structured message outputs.",
          options: [
            "Enable `strict: true` on custom tool definitions so tool inputs always match `input_schema`.",
            "Use Structured Outputs (`type: \"json_schema\"` output format) to enforce a fixed JSON schema on the response.",
            "Write `\"Output ONLY raw JSON without markdown backticks, I beg you\"` in the user message.",
            "Parse any broken text with `eval()` in JavaScript."
          ],
          correct: [0, 1],
          memoryTakeaway: "Guarantee valid schemas deterministically with `strict: true` (tools) or `type: \"json_schema\"` (Structured Outputs).",
          explanation: "Both `strict: true` on tool definitions and `json_schema` Structured Outputs constrain decoding so outputs never violate types, missing required keys, or schema structure.",
          traps: {
            2: "Polite prompt instructions still have a small non-zero formatting failure rate at scale.",
            3: "`eval()` on untrusted LLM text is a dangerous security vulnerability and fails on invalid syntax."
          }
        },
        {
          id: 51,
          scenarioId: "S6",
          domain: 4,
          task: "4.2",
          selectCount: 1,
          question: "Suppliers format invoice dates inconsistently (`04/03/2026` meaning April 3 for US vendors vs March 4 for UK vendors, plus handwritten credit-note adjustments). Even with clear prose instructions, results stay inconsistent on edge cases. What prompt technique fixes these ambiguous edge cases best?",
          hint: "Show Claude concrete input-to-output examples covering the exact tricky variants.",
          options: [
            "Add **few-shot examples** (concrete input/output pairs demonstrating US vs UK date cues and credit-note handling).",
            "Ask Claude to write a 1–10 confidence score next to each date.",
            "Remove all instructions and rely strictly on zero-shot guessing.",
            "Increase `max_tokens` to 16,000."
          ],
          correct: [0],
          memoryTakeaway: "Few-shot examples are the single strongest prompt technique for ambiguous formatting edge cases.",
          explanation: "Few-shot examples show exact transformation behavior on tricky edge cases (like regional date cues and credit notes), driving consistency far higher than adding more abstract prose rules.",
          traps: {
            1: "Self-reported confidence scores do not teach regional date parsing rules.",
            2: "Zero-shot prompting worsens ambiguity on mixed international formats.",
            3: "`max_tokens` only lifts length limits; it does not improve date interpretation."
          }
        },
        {
          id: 52,
          scenarioId: "S6",
          domain: 4,
          task: "4.4",
          selectCount: 1,
          question: "A structured invoice passes JSON syntax (`strict: true`), yet **Pydantic semantic validation** catches that `subtotal ($100) + tax ($10) != invoice_total ($125)` because a `$15` shipping line was skipped. What should the validation loop do?",
          hint: "Send the exact mismatch details back to Claude so it repairs the specific field.",
          options: [
            "Feed the exact Pydantic validation error and mismatched math details back into Claude for a targeted retry pass.",
            "Re-run the exact same original prompt 3 times hoping randomness fixes it.",
            "Silently overwrite `invoice_total` to `$110` without reading the PDF again.",
            "Drop the invoice from the database with no log or alert."
          ],
          correct: [0],
          memoryTakeaway: "Pass specific semantic validation errors (Pydantic mismatch details) back to Claude for targeted retries.",
          explanation: "Syntax-valid JSON can still violate semantic business math. Returning the specific validation message (`subtotal + tax = 110 != total 125; check missed fees`) enables Claude to inspect the source text and extract the missing `$15` shipping line.",
          traps: {
            1: "Blind retries with zero error feedback repeat the same oversight.",
            2: "Altering financial totals without checking the document corrupts accounting records.",
            3: "Silently dropping real vendor invoices causes missed payments and audit failures."
          }
        },
        {
          id: 53,
          scenarioId: "S6",
          domain: 4,
          task: "4.5",
          selectCount: 1,
          question: "Every night at 1:00 AM, your company needs to extract structured fields from **40,000 archived insurance claims** for reporting by 7:00 AM. Real-time latency is NOT needed, and reducing API cost is a top priority. Which API surface fits best?",
          hint: "Pick the asynchronous bulk processing API that also supports Structured Outputs and caching.",
          options: [
            "The **Message Batches API**, combining asynchronous batch runs with `json_schema` structured outputs.",
            "40,000 synchronous streaming requests running one-by-one inside a browser tab.",
            "Interactive `claude` terminal sessions launched manually by an analyst.",
            "Running Claude Code in Plan Mode on each PDF."
          ],
          correct: [0],
          memoryTakeaway: "Non-urgent large bulk jobs (overnight extraction) -> **Message Batches API** for scale and savings.",
          explanation: "The Message Batches API is built for high-volume, asynchronous workloads without real-time latency requirements, while supporting Structured Outputs (`json_schema`) and prompt caching.",
          traps: {
            1: "Sequential real-time streaming runs synchronously and risks browser timeouts.",
            2: "Manual CLI execution cannot scale to 40,000 nightly files.",
            3: "Plan Mode is an interactive coding workflow, not a bulk document ETL pipeline."
          }
        },
        {
          id: 54,
          scenarioId: "S6",
          domain: 4,
          task: "4.3",
          selectCount: 1,
          question: "An engineer migrating an older extraction script gets an API error when sending a partial assistant message (`'{\"name\": \"'`) to force JSON formatting on newer models (Claude 4.6+ / Claude Mythos Preview). Why does this fail, and what replaces it?",
          hint: "Assistant response prefilling is unsupported on newer models in favor of native structured controls.",
          options: [
            "Assistant prefilling is not supported on Claude 4.6+ and Mythos Preview models; replace it with **Structured Outputs** (`json_schema`) or system prompt instructions.",
            "Change the role from `assistant` to `developer` and keep the opening JSON prefill.",
            "Prefix every user prompt with 10 curly braces.",
            "Only `Bash` tools support JSON output on newer models."
          ],
          correct: [0],
          memoryTakeaway: "Do NOT rely on assistant prefilling on Claude 4.6+ models—use Structured Outputs (`json_schema`).",
          explanation: "Assistant message prefilling is unsupported on Claude 4.6 and later models (as well as Claude Mythos Preview). Native Structured Outputs (`json_schema`) and strict tool use replace the old prefill pattern cleanly.",
          traps: {
            1: "There is no `developer` role workaround to re-enable unsupported prefilling.",
            2: "Extra braces corrupt user instructions without enforcing valid JSON.",
            3: "JSON structured outputs work directly on standard Messages API responses."
          }
        },
        {
          id: 55,
          scenarioId: "S6",
          domain: 4,
          task: "4.3",
          selectCount: 1,
          question: "Your extraction schema defines `payment_terms` as an open `\"type\": \"string\"`. Claude outputs `\"Net 30\"`, `\"30 days\"`, `\"N30\"`, and `\"Due in 1 month\"`, breaking downstream ERP grouping. What schema change fixes this cleanly?",
          hint: "Restrict allowed categorical values directly inside the JSON Schema.",
          options: [
            "Constrain `payment_terms` using a JSON Schema `enum` (e.g., `[\"NET_15\", \"NET_30\", \"NET_60\", \"DUE_ON_RECEIPT\", \"OTHER\"]`) with `strict: true` / Structured Outputs.",
            "Convert `payment_terms` into a 5-element integer array.",
            "Tell downstream SQL databases to run fuzzy AI spelling matching on every row.",
            "Remove `payment_terms` completely from extraction."
          ],
          correct: [0],
          memoryTakeaway: "Use JSON Schema `enum` values with strict/structured output so category strings stay 100% standardized.",
          explanation: "Adding an `enum` inside JSON Schema forces Claude to map varied wording (`\"30 days\"`, `\"N30\"`) onto one canonical value (`\"NET_30\"`), protecting downstream systems from synonym drift.",
          traps: {
            1: "Integer arrays do not represent standardized payment term categories clearly.",
            2: "Adding fuzzy SQL patches pushes upstream schema ambiguity into database complexity.",
            3: "Deleting the field loses required billing metadata."
          }
        },
        {
          id: 56,
          scenarioId: "S6",
          domain: 4,
          task: "4.1",
          selectCount: 1,
          question: "Some complex foreign-language customs forms fail extraction even after retries. Your manager asks whether to (A) have Claude output a **1–10 confidence score** to route hard forms, (B) train a separate **ML classifier**, (C) run **sentiment analysis**, or (D) add **explicit criteria + few-shot examples** for when to flag/escalate. Which choice is best?",
          hint: "Start with prompt optimization via explicit rules and examples before building separate ML models or trusting 1–10 confidence.",
          options: [
            "Option A: Self-reported 1–10 confidence scores automatically flag hard cases accurately.",
            "Option B: Train and host a separate supervised ML classifier before trying prompt improvements.",
            "Option C: Run customer sentiment analysis to detect complex customs forms.",
            "Option D: Add **explicit flagging criteria with few-shot examples** showing when to extract vs escalate."
          ],
          correct: [3],
          memoryTakeaway: "Explicit prompt criteria + few-shot examples beat self-reported confidence, sentiment checks, or premature ML classifiers.",
          explanation: "LLM self-reported confidence is poorly calibrated on hard cases, sentiment does not correlate with complexity, and a separate ML classifier is over-engineered before trying explicit prompt rules with few-shot examples.",
          traps: {
            0: "LLMs tend to be overconfident on the very edge cases they misread, making 1–10 scores unreliable.",
            1: "Building labeled datasets and ML classifier infrastructure is wasteful before trying prompt optimization.",
            2: "Document sentiment has nothing to do with extraction difficulty."
          }
        },
        {
          id: 57,
          scenarioId: "S6",
          domain: 4,
          task: "4.3",
          selectCount: 1,
          question: "Every document extraction call reuses the same tax policy manual, tool schemas, and few-shot examples, followed by a changing 2-page PDF. Yet your **prompt caching** hit rate is zero because the developer inserted the changing PDF text **at the start of `system`** before the static manual. Why did caching miss?",
          hint: "Prompt caching hashes the cumulative prefix in strict order: `tools` -> `system` -> `messages`.",
          options: [
            "Cache hashes depend on an identical prefix ending at the `cache_control` breakpoint (`tools`, `system`, then `messages`); changing early text invalidates the entire hash.",
            "Prompt caching only works when `ttl` is set to `\"24h\"`.",
            "Cache read tokens cost `1.25x` more than uncached tokens, so the API skips them.",
            "Prompt caching ignores `tools` and `system` blocks completely."
          ],
          correct: [0],
          memoryTakeaway: "Prompt cache prefix order is `tools -> system -> messages`; keep static content FIRST and changing text LAST.",
          explanation: "Because prompt caching computes a cumulative prefix hash up to each `cache_control: {\"type\": \"ephemeral\"}` breakpoint (default `5m` TTL, optional `1h`), putting variable PDF text first breaks every hash. Keeping static `tools` and `system` instructions first earns `0.1x` cache-read pricing.",
          traps: {
            1: "Supported `ephemeral` TTL values are `\"5m\"` (default, `1.25x` write) and `\"1h\"` (`2x` write)—there is no `\"24h\"` TTL.",
            2: "Cache *reads* cost `0.1x` base input price (a 90% discount); `1.25x` is the 5-minute write rate.",
            3: "Tools and system blocks are the primary cached prefix layers before `messages`."
          }
        },
        {
          id: 58,
          scenarioId: "S6",
          domain: 5,
          task: "5.6",
          selectCount: 1,
          question: "Your legal extraction system passes multiple `search_result` blocks in a `user` message and enables `citations: {\"enabled\": true}` on the first block to verify where each clause came from—leaving `citations` omitted on the second `search_result` block. The API returns an error. Why?",
          hint: "Check the citation setting rule across multiple `search_result` blocks in the same request.",
          options: [
            "Citations on `search_result` blocks are **all-or-nothing**: every `search_result` block in a single request must share the exact same `citations.enabled` setting.",
            "`search_result` blocks can only appear inside `assistant` messages.",
            "Citations must be enabled on `system` strings instead of `search_result` blocks.",
            "Only one `search_result` block is allowed per API call."
          ],
          correct: [0],
          memoryTakeaway: "In any API request, `citations.enabled` must match (all `true` or all `false`) across all `search_result` blocks.",
          explanation: "The search results API enforces an all-or-nothing rule: either all `search_result` blocks in a request have citations enabled (`true`) or all have them disabled (`false`), and `search_result` blocks belong strictly in `user` messages (including inside `tool_result`s).",
          traps: {
            1: "Assistant messages containing `search_result` blocks are rejected.",
            2: "Citations apply directly on document or `search_result` content blocks, not raw system strings.",
            3: "Requests commonly carry arrays of multiple `search_result` blocks for multi-source RAG."
          }
        },
        {
          id: 59,
          scenarioId: "S6",
          domain: 5,
          task: "5.4",
          selectCount: 1,
          question: "An engineering client wants to extract compliance metadata across a **400-file legacy repository** and 300-page PDF appendix. Dumping every file verbatim into one giant prompt degrades recall and hits token limits. What context management strategy works best?",
          hint: "Locate relevant sections cleanly with targeted search/chunking before running detailed extraction.",
          options: [
            "Use targeted discovery (`Grep`/`Glob` or indexed retrieval) to pass only relevant file chunks and clean summaries per extraction pass, preserving file/line provenance.",
            "Concatenate all 400 files into one giant string and delete every second line.",
            "Ask Claude to guess file contents from filenames alone.",
            "Disable `Read` so Claude stops loading large text blocks."
          ],
          correct: [0],
          memoryTakeaway: "Large codebases/docs: search/filter (`Grep`/`Glob`) into scoped chunks with provenance—never dump everything blindly.",
          explanation: "Scoped retrieval (`Grep`/`Glob` or document chunking) loads only relevant sections into context per pass while keeping file paths and line/page numbers intact for traceability.",
          traps: {
            1: "Deleting every second line destroys code syntax and legal clauses randomly.",
            2: "Guessing from filenames causes complete hallucinations.",
            3: "Blocking `Read` prevents inspecting the actual files needed for extraction."
          }
        },
        {
          id: 60,
          scenarioId: "S6",
          domain: 5,
          task: "5.5",
          selectCount: 1,
          question: "Even after two automated validation-and-retry loops, a small subset of blurry scanned invoices still fail semantic math reconciliation (`line_items != total`). Your system posts directly to an accounting ledger. What is the **safest reliability action** for those unresolved exceptions?",
          hint: "Never guess or commit bad financial data silently—route unresolved exceptions to human-in-the-loop review.",
          options: [
            "Quarantine the record with the validation error details and escalate it to a **human-in-the-loop** review queue.",
            "Force-commit the unverified numbers to the ledger so nightly metrics show 100% completion.",
            "Lower `invoice_total` automatically until it equals `line_items`.",
            "Delete the scanned PDF without notifying anyone."
          ],
          correct: [0],
          memoryTakeaway: "After retries fail on high-stakes financial records, escalate with discrepancy context to human-in-the-loop review.",
          explanation: "Reliable production systems combine automated validation loops (fixing recoverable errors) with clean human-in-the-loop escalation when ambiguities persist, protecting ledger integrity.",
          traps: {
            1: "Writing unverified financial records causes accounting errors and compliance violations.",
            2: "Mutating official invoice totals fabricates numbers.",
            3: "Deleting records silently loses real bills and breaks audit trails."
          }
        }
      ],
      // Questions 61–120: Paste Set 2 question objects here using the exact Set 1 schema
      set2: [],
      // Questions 121–180: Paste Set 3 question objects here using the exact Set 1 schema
      set3: [],
      // Questions 181–240: Paste Set 4 question objects here using the exact Set 1 schema
      set4: [],
      // Questions 241–300: Paste Set 5 question objects here using the exact Set 1 schema
      set5: []
    };
