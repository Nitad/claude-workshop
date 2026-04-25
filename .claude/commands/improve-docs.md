Audit this project's AI-readability and propose structural improvements that reduce context load, shrink the effective context window needed per task, and make the project faster to navigate.

## What to do

**Step 1 — Map the docs (parallel reads)**

Run all of these in parallel:
- `find docs/ai -type f | xargs wc -l | sort -rn` — doc sizes
- `wc -l CLAUDE.md AGENTS.md` — always-loaded doc sizes
- Read `CLAUDE.md`
- Read `AGENTS.md`

Then read the `docs/ai/` files that are largest or seem most likely to overlap.

**Step 2 — Audit against these questions**

For each doc and rule, ask:

*Context load*
- Is this doc loaded for every task, or only when relevant? If always loaded, is every line of it actually needed every time?
- Could any section of `CLAUDE.md` move to a specialist doc that's only read when relevant?
- Are any docs so long they should be split — a short "quick ref" section at the top and detail below?

*Redundancy*
- Does the same rule or information appear in more than one doc? Which copy is authoritative?
- Do any two specialist docs overlap enough that they should be merged?

*Navigability*
- Given only the filename, can the agent correctly predict whether to read a doc for a given task? If not, the name or the `CLAUDE.md` pointer is unclear.
- Are there tasks the agent commonly does that require reading 3+ docs? Could those docs be merged or cross-linked?

*Rules that cause over-reads*
- Identify rules in `CLAUDE.md` / `AGENTS.md` that unconditionally require reading a large doc even for small tasks (e.g. "always read SPEC.md before touching any code").
- Suggest making them conditional: "read X only if touching Y".

*Structure*
- Is there anything about the file/folder layout that forces the agent to scan broadly to find what it needs?
- Would a short `docs/ai/INDEX.md` (one line per doc: name → when to load it) reduce the need to read `CLAUDE.md` in full?

**Step 3 — Produce a prioritised proposal**

Group findings into three tiers:

**High impact** — changes that reduce per-task context load by an estimated 20%+  
**Medium impact** — worthwhile but smaller gains  
**Low impact** — polish / nice to have

For each finding:
- State the problem in one sentence
- Propose the concrete change (move this section, merge these docs, rewrite this rule, create this file)
- Estimate the context saving (rough: lines eliminated / no longer loaded per average task)

**Step 4 — Apply**

Present the high-impact proposals first. Ask the user which to apply, then make the edits.

## Constraints
- Read workflow/doc files only — do not read source code, tests, or CSS
- No `npm` commands
- Stay under 8 file reads (git and `find`/`wc` commands are free)
