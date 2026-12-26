---
name: review
description: Find real defects in a diff or across the whole repo, report them with line evidence, then fix on approval. Use for /review, code review, or an audit.
---

# Review

`/review [diff|repo] [focus]`

- `diff` (default) - review the working tree. Read-only, no edits, no git write, no commits.
- `repo` - whole-project sweep, then a fix loop on approval.

If arg 1 is `repo` or `all`, use repo mode. Otherwise treat the args as focus and use diff mode.

## diff

1. Run `git diff` and `git diff --staged`. If both are empty, review recent commits.
2. Focus on the given focus, else correctness, security, edge cases, and error handling.
3. Read enough surrounding context to confirm each finding is real.
4. Report only. Do not edit files, commit, or stage.

## repo

Scope is the whole repo, or one path when focus names one. Read-only git allowed (`status/diff/log`). Exclude `.git/`, `node_modules/`, vendored dependencies, lockfiles, and generated output.

1. Sweep the focus areas: security, performance, complexity, error handling, dead code, state and data flow, conventions, dependencies, test gaps, readability.
2. Report. No findings → `APPROVED`. Otherwise write findings to `./tmp/review-todo.txt` (create the directory) as `- {severity} {issue} @file:line`, CRITICAL first, then ask: `Proceed to fix now? (recommended: yes) [Y/n]`.
3. Fix in priority order, deleting each line as it completes: root cause, minimal targeted fix, verify. Parallel for independent items, serial for dependent ones.
4. Re-review only if CRITICAL, HIGH, or MEDIUM were fixed. Loop at most 3 rounds. Still blocked → `CHANGES_NEEDED`.

## Severity

CRITICAL - must fix now | HIGH - fix before merge | MEDIUM - should fix soon | LOW - suggestion (max 5).

CRITICAL, HIGH, and MEDIUM need a verifiable defect. LOW is a suggestion.

## Finding format

- One line: `file:line` + severity + the defect and its impact.
- Group by severity, highest first.
- Drop findings you cannot tie to a specific line with real evidence.
- No preamble, no summary of what changed, no praise, no restating the diff or the code.
- If nothing is wrong, say so in one line.

## Todo handoff

Findings declined or deferred on user request: append to root `todo.txt` in `/todo-next` entry format - one line per finding with severity + defect + `file:line`, indented detail only when needed to act. Keep `./tmp/review-todo.txt` as the in-session fix worklist; remove handed-off lines. Do not duplicate existing items.

## Boundaries

Docs go to `/docs`, structure to `/improve-code`, root-cause hunting to `/rootcause`, behaviour proof to `/verify`. No pushing, no amending published commits.
