---
paths:
  - "data/**"
---

# Question Bank Schema Rules (`data/set1.jsonl` .. `data/set6.jsonl`)

- Format: Strictly 1 minified JSON object per line, 60 lines per file (360 questions total, IDs `1..360`).
- Required fields per object:
  - `id`: unique integer `1..360`
  - `domain`: integer `1..5`
  - `options`: array of exactly 4 non-empty strings
  - `correct`: non-empty array of 0-based option indices (`0..3`) matching `selectCount`
  - `question` & `explanation`: non-empty strings
  - Preserve `scenarioId`, `task`, `selectCount`, `difficulty`, `hint`, `memoryTakeaway`, and `traps`.
- Never load or grep `.jsonl` files in full. Use `node scripts/q-tool.mjs get <id>` to inspect a single item.
- Always run `node scripts/q-tool.mjs validate` after any edit and confirm exit code `0`.
