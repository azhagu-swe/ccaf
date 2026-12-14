/* Visual Architecture Labs Module (6 Interactive Labs with rAF + Speed Control) */
import { simulateToolCount, simulateMcpError, triggerClaudeCodeAction, runLab5, setLab6Context, testEscalation } from "./labs-data.js";

let animSpeedMs = 1100;
let activeRafIds = [];
let activeTimers = [];

export function clearAllTimers() {
  activeTimers.forEach((id) => clearTimeout(id));
  activeTimers = [];
  activeRafIds.forEach((id) => cancelAnimationFrame(id));
  activeRafIds = [];
}

function scheduleStep(fn, delayMs) {
  const id = setTimeout(() => {
    const rafId = requestAnimationFrame(fn);
    activeRafIds.push(rafId);
  }, delayMs);
  activeTimers.push(id);
}

function setAnimSpeed(ms) {
  animSpeedMs = ms;
  const slowBtn = document.getElementById("speedSlowBtn");
  const normBtn = document.getElementById("speedNormalBtn");
  if (!slowBtn || !normBtn) return;
  slowBtn.classList.toggle("is-active", ms > 1200);
  normBtn.classList.toggle("is-active", ms <= 1200);
}

export function selectLab(num) {
  clearAllTimers();
  for (let i = 1; i <= 6; i++) {
    document.getElementById("lab-" + i)?.classList.toggle("hidden", i !== num);
    document.getElementById("tab-" + i)?.classList.toggle("active", i === num);
  }
}

/* Lab 1: Agentic Loop & PreToolUse Hook */
let l1Scenario = "valid";
let l1Step = 0;

function resetLab1() {
  clearAllTimers();
  l1Step = 0;
  ["l1-node-user", "l1-node-claude", "l1-node-hook", "l1-node-tools"].forEach((id) => {
    document.getElementById(id)?.classList.remove("active-green", "active-amber", "active-red");
  });
  ["l1-tool-verify", "l1-tool-refund", "l1-tool-escalate"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.className = "tool-chip";
  });
  const msgs = {
    valid: '"Hi, I\'m Maya (ID: C-88). Please refund $120 for Order #501."',
    unverified: '"Refund $90 to my card right now!" (No ID verified yet)',
    over500: '"My laptop arrived smashed. I\'m verified ID C-88—refund $650!"'
  };
  document.getElementById("l1-user-msg").textContent = msgs[l1Scenario];
  document.getElementById("l1-stop-reason").textContent = "waiting...";
  document.getElementById("l1-claude-thought").textContent = "Waiting to receive message...";
  const hookBadge = document.getElementById("l1-hook-status");
  hookBadge.className = "status-badge";
  hookBadge.textContent = "Idle";
  document.getElementById("l1-tool-result").textContent = "No tool executed yet";
  document.getElementById("l1-step-badge").textContent = "STEP 0 / 5";
  document.getElementById("l1-narrator").innerHTML = "Click <strong>Auto-Play</strong> or <strong>Next Step</strong> to watch the agentic loop execute!";
}

function stepLab1() {
  l1Step += 1;
  if (l1Step > 5) return resetLab1();
  document.getElementById("l1-step-badge").textContent = `STEP ${l1Step} / 5`;
  ["l1-node-user", "l1-node-claude", "l1-node-hook", "l1-node-tools"].forEach((id) => {
    document.getElementById(id).classList.remove("active-green", "active-amber", "active-red");
  });

  if (l1Step === 1) {
    document.getElementById("l1-node-user").classList.add("active-green");
    document.getElementById("l1-narrator").innerHTML = "<strong>Step 1:</strong> User message enters the Claude Agent SDK conversation history.";
  } else if (l1Step === 2) {
    document.getElementById("l1-node-claude").classList.add("active-green");
    document.getElementById("l1-stop-reason").textContent = '"tool_use"';
    document.getElementById("l1-claude-thought").textContent = l1Scenario === "valid"
      ? "Claude verifies ID C-88 first, then requests process_refund($120)."
      : l1Scenario === "unverified"
        ? "Claude mistakenly tries to call process_refund($90) BEFORE get_customer!"
        : "Claude tries to call process_refund($650) for the broken laptop.";
    document.getElementById("l1-narrator").innerHTML = '<strong>Step 2:</strong> Claude responds with <code>stop_reason === "tool_use"</code>, keeping the agentic loop active.';
  } else if (l1Step === 3) {
    const hookNode = document.getElementById("l1-node-hook");
    const hookBadge = document.getElementById("l1-hook-status");
    if (l1Scenario === "valid") {
      hookNode.classList.add("active-green");
      hookBadge.className = "status-badge is-ok";
      hookBadge.textContent = "✓ ALLOWED (Verified & <= $500)";
      document.getElementById("l1-narrator").innerHTML = "<strong>Step 3:</strong> <code>PreToolUse</code> hook confirms ID is verified and $120 &le; $500. Tool call passes!";
    } else if (l1Scenario === "unverified") {
      hookNode.classList.add("active-red");
      hookBadge.className = "status-badge is-bad";
      hookBadge.textContent = "✕ BLOCKED: Verify ID First!";
      document.getElementById("l1-narrator").innerHTML = "<strong>Step 3 (Deterministic Gate):</strong> Hook blocks <code>process_refund</code> because <code>customer_verified</code> is false!";
    } else {
      hookNode.classList.add("active-red");
      hookBadge.className = "status-badge is-bad";
      hookBadge.textContent = "✕ BLOCKED: $650 > $500 Cap!";
      document.getElementById("l1-narrator").innerHTML = "<strong>Step 3 (Deterministic Gate):</strong> Hook intercepts <code>amount: 650</code> (&gt; $500 limit) and redirects to human escalation!";
    }
  } else if (l1Step === 4) {
    document.getElementById("l1-node-tools").classList.add("active-green");
    if (l1Scenario === "valid") {
      document.getElementById("l1-tool-verify").className = "tool-chip is-ok";
      document.getElementById("l1-tool-refund").className = "tool-chip is-ok";
      document.getElementById("l1-tool-result").textContent = "Refund #RF-99 ($120) completed!";
      document.getElementById("l1-narrator").innerHTML = "<strong>Step 4:</strong> MCP backend executes <code>process_refund</code> and appends <code>tool_result</code> to context.";
    } else if (l1Scenario === "unverified") {
      document.getElementById("l1-tool-verify").className = "tool-chip is-warn";
      document.getElementById("l1-tool-result").textContent = "Claude redirected to call get_customer() first!";
      document.getElementById("l1-narrator").innerHTML = "<strong>Step 4:</strong> Hook error message tells Claude to call <code>get_customer</code> first. Zero unauthorized access!";
    } else {
      document.getElementById("l1-tool-escalate").className = "tool-chip is-warn";
      document.getElementById("l1-tool-result").textContent = "Escalated to Human with structured summary!";
      document.getElementById("l1-narrator").innerHTML = "<strong>Step 4:</strong> Claude calls <code>escalate_to_human</code> with Customer ID, $650 amount, and root cause.";
    }
  } else if (l1Step === 5) {
    document.getElementById("l1-node-claude").classList.add("active-green");
    document.getElementById("l1-stop-reason").textContent = '"end_turn"';
    document.getElementById("l1-claude-thought").textContent = "Final reply sent to customer. Loop exits cleanly!";
    document.getElementById("l1-narrator").innerHTML = '<strong>Step 5 (Complete):</strong> Claude sets <code>stop_reason === "end_turn"</code> and your code exits the loop cleanly.';
  }
}

/* Lab 2: Parallel Subagents & Amnesia */
let l2Mode = "fix";
let l2Step = 0;

function resetLab2() {
  clearAllTimers();
  l2Step = 0;
  ["l2-node-coord", "l2-sub-1", "l2-sub-2", "l2-sub-3"].forEach((id) => {
    document.getElementById(id)?.classList.remove("active-green", "active-amber", "active-red");
  });
  document.getElementById("l2-sub1-mem").textContent = "Memory: Empty (Starts with blank slate)";
  document.getElementById("l2-sub2-mem").textContent = "Memory: Empty (Starts with blank slate)";
  document.getElementById("l2-sub3-mem").textContent = "Memory: Empty (Cannot see Subagent 1 or 2!)";
  document.getElementById("l2-step-badge").textContent = "STEP 0 / 4";
  document.getElementById("l2-latency-pill").textContent = "Latency: 0s";
  document.getElementById("l2-narrator").innerHTML = "Click <strong>Auto-Play</strong> or <strong>Next Step</strong> to compare parallel spawning &amp; explicit context handoff.";
}

function stepLab2() {
  l2Step += 1;
  if (l2Step > 4) return resetLab2();
  document.getElementById("l2-step-badge").textContent = `STEP ${l2Step} / 4`;
  ["l2-node-coord", "l2-sub-1", "l2-sub-2", "l2-sub-3"].forEach((id) => {
    document.getElementById(id).classList.remove("active-green", "active-amber", "active-red");
  });

  if (l2Step === 1) {
    document.getElementById("l2-node-coord").classList.add("active-green");
    document.getElementById("l2-narrator").innerHTML = l2Mode === "fix"
      ? "<strong>Step 1:</strong> Coordinator emits <strong>2 parallel <code>Task</code> tool calls in ONE turn</strong> (AWS + GCP) so both run simultaneously!"
      : "<strong>Step 1 (Slow):</strong> Coordinator spawns Subagent 1 alone first, waiting sequentially before spawning Subagent 2.";
  } else if (l2Step === 2) {
    document.getElementById("l2-sub-1").classList.add("active-green");
    document.getElementById("l2-sub-2").classList.add("active-green");
    document.getElementById("l2-sub1-mem").innerHTML = "<strong>Found:</strong> AWS H100 = $3.90/hr<br/><code>source: aws.amazon.com/ec2</code>";
    document.getElementById("l2-sub2-mem").innerHTML = "<strong>Found:</strong> GCP H100 = $3.65/hr<br/><code>source: cloud.google.com/gpu</code>";
    document.getElementById("l2-latency-pill").textContent = l2Mode === "fix" ? "Latency: 4s (Parallel!)" : "Latency: 8s (2x Slower)";
    document.getElementById("l2-narrator").innerHTML = "<strong>Step 2:</strong> Both subagents return structured findings + source URLs back to the Coordinator hub.";
  } else if (l2Step === 3) {
    document.getElementById("l2-node-coord").classList.add("active-green");
    document.getElementById("l2-narrator").innerHTML = l2Mode === "fix"
      ? "<strong>Step 3:</strong> Coordinator bundles <strong>all findings + URLs</strong> directly into ReportWriterAgent's Task prompt."
      : '<strong>Step 3 (Trap):</strong> Coordinator says <em>"Write the report based on earlier research"</em> without pasting findings!';
  } else if (l2Step === 4) {
    const sub3 = document.getElementById("l2-sub-3");
    const isFix = l2Mode === "fix";
    sub3.classList.add(isFix ? "active-green" : "active-red");
    document.getElementById("l2-sub3-mem").innerHTML = isFix
      ? "<strong class='text-forest-800'>✓ Complete Cited Report:</strong><br/>AWS ($3.90) vs GCP ($3.65) with verified URLs!"
      : "<strong class='text-coral-700'>✕ Hallucination / Missing Data:</strong><br/>Subagent has amnesia—cannot see Subagent 1 or 2!";
    document.getElementById("l2-latency-pill").textContent = isFix ? "Total Latency: 6s · 100% Cited" : "Total Latency: 11s · Broken";
    document.getElementById("l2-narrator").innerHTML = isFix
      ? "<strong>Step 4 (Success):</strong> ReportWriterAgent receives explicit context and delivers a verified, cited report!"
      : "<strong>Step 4 (Failed):</strong> Because subagents do NOT share memory, ReportWriterAgent had zero research facts!";
  }
}

export function initLabsModule() {
  const labsView = document.getElementById("view-labs");
  if (!labsView) return;

  labsView.addEventListener("click", (e) => {
    const speedBtn = e.target.closest("[data-anim-speed]");
    if (speedBtn) return setAnimSpeed(Number(speedBtn.getAttribute("data-anim-speed")));
    const tabBtn = e.target.closest("[data-select-lab]");
    if (tabBtn) return selectLab(Number(tabBtn.getAttribute("data-select-lab")));
    const actionBtn = e.target.closest("[data-lab-action]");
    if (actionBtn) {
      const act = actionBtn.getAttribute("data-lab-action");
      if (act === "play-l1") { resetLab1(); for (let s = 1; s <= 5; s++) scheduleStep(stepLab1, s * animSpeedMs); }
      else if (act === "step-l1") stepLab1();
      else if (act === "reset-l1") resetLab1();
      else if (act === "play-l2") { resetLab2(); for (let s = 1; s <= 4; s++) scheduleStep(stepLab2, s * animSpeedMs); }
      else if (act === "step-l2") stepLab2();
      else if (act === "reset-l2") resetLab2();
      return;
    }
    const l1Btn = e.target.closest("[data-l1-scenario]");
    if (l1Btn) {
      l1Scenario = l1Btn.getAttribute("data-l1-scenario");
      ["valid", "unverified", "over500"].forEach((k) => {
        const b = document.getElementById("l1-scen-" + k);
        if (b) b.className = k === l1Scenario ? "chip-btn is-active" : "chip-btn";
      });
      return resetLab1();
    }
    const l2Btn = e.target.closest("[data-l2-mode]");
    if (l2Btn) {
      l2Mode = l2Btn.getAttribute("data-l2-mode");
      const fixBtn = document.getElementById("l2-mode-fix");
      const trapBtn = document.getElementById("l2-mode-trap");
      if (fixBtn) fixBtn.className = l2Mode === "fix" ? "chip-btn is-active" : "chip-btn";
      if (trapBtn) trapBtn.className = l2Mode === "trap" ? "chip-btn is-trap-active" : "chip-btn";
      return resetLab2();
    }
    const l3ToolBtn = e.target.closest("[data-l3-tools]");
    if (l3ToolBtn) return simulateToolCount(Number(l3ToolBtn.getAttribute("data-l3-tools")));
    const l3ErrBtn = e.target.closest("[data-l3-error]");
    if (l3ErrBtn) return simulateMcpError(l3ErrBtn.getAttribute("data-l3-error"));
    const l4Btn = e.target.closest("[data-l4-action]");
    if (l4Btn) return triggerClaudeCodeAction(l4Btn.getAttribute("data-l4-action"));
    const l5Btn = e.target.closest("[data-l5-mode]");
    if (l5Btn) return runLab5(l5Btn.getAttribute("data-l5-mode"));
    const l6CtxBtn = e.target.closest("[data-l6-ctx]");
    if (l6CtxBtn) return setLab6Context(l6CtxBtn.getAttribute("data-l6-ctx"));
    const l6EscBtn = e.target.closest("[data-l6-esc]");
    if (l6EscBtn) testEscalation(l6EscBtn.getAttribute("data-l6-esc"));
  });
}
