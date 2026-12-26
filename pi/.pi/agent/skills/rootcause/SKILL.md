---
name: rootcause
description: Systematic root cause analysis. No fixes without investigation
---

# Root cause

`/rootcause [issue-description]`

**Iron Law: NO FIXES WITHOUT ROOT CAUSE INVESTIGATION FIRST.**

Read-only git allowed (`git diff`, recent commits). No write/destructive git.

Proportional path: a trivial defect with one obvious cause needs one reproduction, one fix, one proof - not the four phases. Use the phases when the cause is unclear, the first fix failed, or the defect recurs.

## Phases

1. **Investigate** - Read errors fully, reproduce reliably, check recent changes, trace data flow to source
2. **Analyze** - Find working examples in codebase, compare against broken, list every difference
3. **Hypothesize** - State one specific hypothesis, test minimally (smallest change, one variable)
4. **Implement** - Failing test first for meaningful code, single targeted fix, verify no regressions. A user-facing fix is not done until the feature's recipe re-drives clean with fresh evidence; if the repo has no recipe, drive the real path. Hand back with the slug, not a summary.

If 3+ fixes fail, STOP and question the architecture. Discuss with user before continuing.

## Handoff from `/verify`

Accept: slug, expected state, broken state, evidence for two independent observations, harness command. Missing any of them → ask before investigating. Do not rewrite the drive recipe or the test to match the current behaviour.

## Repeat defects

Same area, second defect or second fix for the same friction → after this fix, run `/correct` on that area; it owns the ladder and its commit. Record that it was a repeat.

## Todo handoff

Deferred follow-ups (structural candidate, repeat correction, unfixed item) on user request: append to root `todo.txt` in `/todo-next` entry format - action + files, with root cause and constraints as indented detail. Do not duplicate existing items.

## Boundaries

- Behaviour proof → `/verify` (re-drive the recipe after the fix).
- Docs contradicting fixed behaviour → `/docs`; never edit `docs/` here.
- Structural cause found during analysis → `/improve-code`, named as a candidate.

Aligns with AGENTS.md: fail fast, surface errors early.