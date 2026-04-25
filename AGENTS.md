# Agent Instructions — notIRC Frontend

This file applies to all AI coding agents working in this repository (Claude Code, Copilot, Cursor, Devin, etc.). It complements `CLAUDE.md`, which contains the full project workflow.

## Key rules

- Read `CLAUDE.md` for the complete workflow, doc index, and verification steps.
- Read `docs/ai/SPEC.md` before touching any protocol or state logic.
- Read `docs/ai/PLAN.md` to find the next incomplete step — do not skip ahead.
- Run `npm run build` and `npm run test:run` after every change.

## Token and cost efficiency

### Before each step
- Estimate context needed: **low** (1–3 files) / **medium** (4–8 files) / **high** (9+ files).
- Load specialist docs only when their domain is directly relevant to the step.
- Prefer targeted `grep` / `find` over broad repo scans.
- Avoid spawning subagents unless the task is genuinely parallel or isolates a large context spike.
- Reuse context already in the conversation instead of re-reading files.

### During work
- Keep changes scoped to the current PLAN step — no opportunistic refactors.
- Do not rewrite large files when a targeted edit suffices.
- Skip verbose progress narration; one-sentence updates only.

### Post-step efficiency report
Append to every post-step report:

```
## Efficiency report
- Context scope: low / medium / high
- Specialist docs loaded:
- Subagents used: yes / no
- Large file reads/rewrites: yes / no
- Token risk: low / medium / high
- Suggested optimization:
```

### Context ceiling
If context usage reaches ~70%, **stop work**, emit a short handoff summary (current step, files changed, next step, open risks), and recommend starting a fresh session before continuing.
