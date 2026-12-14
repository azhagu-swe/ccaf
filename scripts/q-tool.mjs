#!/usr/bin/env node
/**
 * Zero-dependency CLI for CCAR-F question bank (data/set1.jsonl .. set6.jsonl).
 * Usage:
 *   node scripts/q-tool.mjs get <id>
 *   node scripts/q-tool.mjs stats
 *   node scripts/q-tool.mjs validate
 */
import fs from "node:fs";
import path from "node:path";

const SETS = [1, 2, 3, 4, 5, 6];
const DATA_DIR = path.resolve("data");

function loadAllSets() {
  const result = [];
  for (const n of SETS) {
    const file = path.join(DATA_DIR, `set${n}.jsonl`);
    if (!fs.existsSync(file)) throw new Error(`Missing ${file}`);
    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
    const items = [];
    lines.forEach((raw, idx) => {
      const trimmed = raw.trim();
      if (!trimmed) return;
      try {
        items.push({ line: idx + 1, q: JSON.parse(trimmed) });
      } catch (err) {
        throw new Error(`set${n}.jsonl:${idx + 1} invalid JSON: ${err.message}`);
      }
    });
    result.push({ setNum: n, file: `data/set${n}.jsonl`, items });
  }
  return result;
}

function cmdGet(idArg) {
  const targetId = Number(idArg);
  if (!Number.isInteger(targetId) || targetId < 1) {
    console.error("Usage: node scripts/q-tool.mjs get <numeric-id>");
    process.exit(1);
  }
  for (const s of loadAllSets()) {
    const hit = s.items.find((entry) => entry.q.id === targetId);
    if (hit) {
      console.log(JSON.stringify({ file: s.file, line: hit.line, ...hit.q }, null, 2));
      return;
    }
  }
  console.error(`Question ID ${targetId} not found.`);
  process.exit(1);
}

function cmdStats() {
  const sets = loadAllSets();
  const domainCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let total = 0;
  console.log("Set Breakdown:");
  for (const s of sets) {
    total += s.items.length;
    const perDomain = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const { q } of s.items) {
      if (perDomain[q.domain] !== undefined) {
        perDomain[q.domain]++;
        domainCounts[q.domain]++;
      }
    }
    console.log(`  set${s.setNum}: ${s.items.length} questions (D1:${perDomain[1]} D2:${perDomain[2]} D3:${perDomain[3]} D4:${perDomain[4]} D5:${perDomain[5]})`);
  }
  console.log(`Total: ${total} questions`);
  console.log("Domain Totals:", Object.entries(domainCounts).map(([d, c]) => `D${d}:${c}`).join(" "));
}

function cmdValidate() {
  const errors = [];
  let sets;
  try {
    sets = loadAllSets();
  } catch (err) {
    console.error("VALIDATION FAILED:", err.message);
    process.exit(1);
  }

  const seenIds = new Set();
  let total = 0;

  for (const s of sets) {
    if (s.items.length !== 60) {
      errors.push(`${s.file}: expected 60 questions, found ${s.items.length}`);
    }
    for (const { line, q } of s.items) {
      total++;
      const loc = `${s.file}:${line} (id=${q.id})`;
      if (!Number.isInteger(q.id) || q.id < 1 || q.id > 360) {
        errors.push(`${loc}: id must be integer 1..360`);
      } else if (seenIds.has(q.id)) {
        errors.push(`${loc}: duplicate id ${q.id}`);
      } else {
        seenIds.add(q.id);
      }

      if (!Number.isInteger(q.domain) || q.domain < 1 || q.domain > 5) {
        errors.push(`${loc}: domain must be 1..5`);
      }
      if (!Array.isArray(q.options) || q.options.length !== 4 || q.options.some((o) => typeof o !== "string" || !o.trim())) {
        errors.push(`${loc}: options must be array of 4 non-empty strings`);
      }
      if (!Array.isArray(q.correct) || q.correct.length === 0 || q.correct.some((c) => !Number.isInteger(c) || c < 0 || c > 3)) {
        errors.push(`${loc}: correct must be non-empty array of indices 0..3`);
      }
      if (typeof q.question !== "string" || !q.question.trim()) {
        errors.push(`${loc}: question must be non-empty string`);
      }
      if (typeof q.explanation !== "string" || !q.explanation.trim()) {
        errors.push(`${loc}: explanation must be non-empty string`);
      }
    }
  }

  if (total !== 360) {
    errors.push(`Total question count is ${total}, expected 360`);
  }
  for (let id = 1; id <= 360; id++) {
    if (!seenIds.has(id)) errors.push(`Missing question id ${id}`);
  }

  if (errors.length > 0) {
    console.error(`VALIDATION FAILED (${errors.length} errors):`);
    errors.slice(0, 20).forEach((e) => console.error("  -", e));
    process.exit(1);
  }
  console.log("OK: All 360 questions across data/set1.jsonl..set6.jsonl validated with 0 errors.");
}

const [, , cmd, arg] = process.argv;
if (cmd === "get") cmdGet(arg);
else if (cmd === "stats") cmdStats();
else if (cmd === "validate") cmdValidate();
else {
  console.error("Usage: node scripts/q-tool.mjs <get <id>|stats|validate>");
  process.exit(1);
}
