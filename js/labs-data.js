/* Visual Architecture Labs 3–6 Simulators */
import { UI_ICON } from "./utils.js";

export function simulateToolCount(count) {
  const bar = document.getElementById("l3-conf-bar");
  const confLabel = document.getElementById("l3-conf-label");
  const tokLabel = document.getElementById("l3-token-label");
  const msg = document.getElementById("l3-tool-msg");
  if (!bar || !confLabel || !tokLabel || !msg) return;

  if (count === 4) {
    bar.style.width = "98%";
    bar.className = "lab-progress-bar";
    confLabel.textContent = "98% (Sharp Focus)";
    confLabel.className = "text-forest-800 font-extrabold";
    tokLabel.textContent = "~650 tokens";
    msg.className = "lab-callout is-ok";
    msg.innerHTML = `${UI_ICON.ok} With 4 cohesive tools, Claude picks <code>lookup_order</code> cleanly on Turn 1 with low token overhead.`;
  } else {
    bar.style.width = "54%";
    bar.className = "lab-progress-bar is-bad";
    confLabel.textContent = "54% (High Tool Confusion!)";
    confLabel.className = "text-coral-700 font-extrabold";
    tokLabel.textContent = "~3,800 tokens / turn";
    msg.className = "lab-callout is-bad";
    msg.innerHTML = `${UI_ICON.bad} With 18 overlapping micro-tools (<code>get_order_date</code>, <code>get_ship_status</code>, <code>check_tracking</code>...), Claude confuses parameters and wastes 6x tokens.`;
  }
}

export function simulateMcpError(type) {
  const stage = document.getElementById("l3-error-stage");
  if (!stage) return;

  if (type === "transient") {
    stage.innerHTML = `
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <span class="pill pill-amber">isError: true · errorCategory: "transient"</span>
        <span class="font-mono text-[11px] font-bold text-forest-800">isRetryable: true</span>
      </div>
      <p class="text-xs text-slate-800 font-semibold mt-1">MCP Response: <code>{"errorCategory":"transient","isRetryable":true,"message":"Upstream 503 timeout"}</code></p>
      <div class="lab-callout is-ok">
        <strong>Claude Action:</strong> Waits with exponential backoff (1s → 2s) and retries <code>lookup_order</code> automatically!
      </div>
    `;
  } else if (type === "validation") {
    stage.innerHTML = `
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <span class="pill pill-red">isError: true · errorCategory: "validation"</span>
        <span class="font-mono text-[11px] font-bold text-coral-700">isRetryable: false</span>
      </div>
      <p class="text-xs text-slate-800 font-semibold mt-1">MCP Response: <code>{"errorCategory":"validation","isRetryable":false,"message":"Use ORD-XXXXX format"}</code></p>
      <div class="lab-callout is-ok">
        <strong>Claude Action:</strong> Does NOT retry blindly! Politely asks the customer for their <code>ORD-XXXXX</code> order number.
      </div>
    `;
  } else {
    stage.innerHTML = `
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <span class="pill pill-green">isError: false · Valid Empty Result</span>
        <span class="font-mono text-[11px] font-bold text-forest-800">results: []</span>
      </div>
      <p class="text-xs text-slate-800 font-semibold mt-1">MCP Response: <code>{"isError":false,"results":[],"message":"0 orders found in last 30 days"}</code></p>
      <div class="lab-callout is-ok">
        <strong>Claude Action:</strong> Knows the query succeeded cleanly (not a server crash) and informs the user no recent orders exist.
      </div>
    `;
  }
}

export function triggerClaudeCodeAction(action) {
  const slot = document.getElementById("l4-dynamic-slot");
  const usage = document.getElementById("l4-context-usage");
  const takeaway = document.getElementById("l4-takeaway");
  if (!slot || !usage || !takeaway) return;

  if (action === "app") {
    usage.textContent = "16% Full (Lean)";
    slot.className = "lab-callout";
    slot.innerHTML = "<strong>Editing <code>src/payments/refund.ts</code>:</strong> Test rules in <code>.claude/rules/testing.md</code> stay <strong>UNLOADED</strong> because file does not match <code>**/*.test.tsx</code>.";
    takeaway.innerHTML = "<strong>Memory Rule:</strong> Path-scoped rules stay out of context until matching files are touched, keeping token usage lean.";
  } else if (action === "test") {
    usage.textContent = "22% Full (Rule Auto-Loaded!)";
    slot.className = "lab-callout is-ok";
    slot.innerHTML = '<strong>✓ Matched <code>paths: ["**/*.test.tsx"]</code>!</strong> Automatically injected <code>.claude/rules/testing.md</code> (mock HTTP calls &amp; assert edge cases).';
    takeaway.innerHTML = "<strong>Memory Rule:</strong> Use <code>.claude/rules/</code> with YAML <code>paths:</code> globs for file-type conventions across directories.";
  } else if (action === "skill") {
    usage.textContent = "18% Full (Isolated Fork!)";
    slot.className = "lab-callout is-warn";
    slot.innerHTML = "<strong>Spawned Forked Subagent (<code>context: fork</code>):</strong> Scanned 80 files (45,000 tokens) inside isolated fork → returned ONLY a 3-line summary to main chat!";
    takeaway.innerHTML = "<strong>Memory Rule:</strong> Set <code>context: fork</code> in <code>SKILL.md</code> so heavy audits never pollute your main coding conversation.";
  } else if (action === "cicd") {
    usage.textContent = "Headless CI Exit Code 0";
    slot.className = "lab-callout is-ok";
    slot.innerHTML = "<strong>CI/CD Print Mode (<code>-p</code>):</strong> Ran non-interactively in fresh session, emitted valid JSON matching <code>--json-schema</code>, and exited cleanly.";
    takeaway.innerHTML = "<strong>Memory Rule:</strong> Always pass <code>-p</code> (<code>--print</code>) + <code>--output-format json</code> in CI/CD pipelines.";
  }
}

export function runLab5(mode) {
  const jsonCard = document.getElementById("l5-json-card");
  const valCard = document.getElementById("l5-val-card");
  const jsonOut = document.getElementById("l5-json-output");
  const valOut = document.getElementById("l5-val-output");
  if (!jsonCard || !valCard || !jsonOut || !valOut) return;

  jsonCard.classList.remove("active-green", "active-red");
  valCard.classList.remove("active-green", "active-red");

  if (mode === "trap") {
    jsonCard.classList.add("active-red");
    valCard.classList.add("active-red");
    jsonOut.textContent = '{\n  "po_number": "PO-0000", // HALLUCINATED!\n  "calculated_subtotal": 1200,\n  "stated_total": 1250\n}';
    valOut.innerHTML = '<strong class="text-coral-700">✕ Failed &amp; Corrupt:</strong><br/>1. Non-nullable schema forced fake <code>"PO-0000"</code>.<br/>2. Blind retry without error feedback repeated <code>1200 != 1250</code>.';
  } else {
    jsonCard.classList.add("active-green");
    valCard.classList.add("active-green");
    jsonOut.textContent = '{\n  "po_number": null, // HONEST NULL!\n  "calculated_subtotal": 1200,\n  "port_tax": 50,\n  "stated_total": 1250\n}';
    valOut.innerHTML = '<strong class="text-forest-800">✓ Passed on Error-Guided Retry:</strong><br/>1. Nullable <code>["string","null"]</code> output clean <code>null</code>.<br/>2. Validator fed back <em>"1200 != 1250; check tax"</em> → Claude found $50 Port Tax!';
  }
}

export function setLab6Context(mode) {
  const mid = document.getElementById("l6-middle-box");
  if (!mid) return;
  if (mode === "bloated") {
    mid.className = "lab-callout is-bad flex justify-between gap-2";
    mid.innerHTML = "<span>MIDDLE (Lost in the Middle): Turn 2 Customer ID buried under 40-field raw JSON</span><span>52% Recall (Risk!)</span>";
  } else {
    mid.className = "lab-callout is-ok flex justify-between gap-2 font-bold";
    mid.innerHTML = "<span>PINNED CASE FACTS AT TOP + 5-Field Trimmed JSON</span><span>99% Recall!</span>";
  }
}

export function testEscalation(type) {
  const box = document.getElementById("l6-esc-result");
  if (!box) return;
  if (type === "angry") {
    box.innerHTML = `
      <div class="font-extrabold text-forest-800 inline-flex items-center gap-1.5">${UI_ICON.ok} Decision: Resolve Autonomously (Do NOT Escalate on Tone Alone)</div>
      <p class="text-slate-700 mt-1">Customer sentiment/anger is an unreliable escalation proxy. Acknowledge frustration politely, call <code>lookup_order</code>, and give the tracking link.</p>
    `;
  } else if (type === "human") {
    box.innerHTML = `
      <div class="font-extrabold text-amberflag-700 inline-flex items-center gap-1.5">${UI_ICON.warn} Decision: Escalate Immediately + Structured Handoff</div>
      <p class="text-slate-700 mt-1">Explicit human requests must be honored immediately. Call <code>escalate_to_human</code> with Customer ID, root cause, and next action (human agents lack the chat transcript).</p>
    `;
  } else {
    box.innerHTML = `
      <div class="font-extrabold text-forest-800 inline-flex items-center gap-1.5">${UI_ICON.help} Decision: Ask Clarifying Question (Never Guess)</div>
      <p class="text-slate-700 mt-1">When <code>get_customer</code> returns 3 matches for "Alex Rivera", ask for their email or order ID before sharing any account info.</p>
    `;
  }
}
