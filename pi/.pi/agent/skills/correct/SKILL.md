---
name: correct
description: Turn a repeated mistake into something the next session cannot repeat - architecture first, then types, then lint, then test, docs last. Use for /correct after a defect recurs or a correction lands twice.
disable-model-invocation: true
---

# Correct

`/correct [area]`

A mistake that happened twice is a property of the repo, not of the session. Change the repo so the next session cannot make it. Assume every contributor sees only the files it opened and copies the nearest example.

## Find the classes

Read recent commits, reverts, fixes, review notes, and `AGENTS.md`. Group the repeated mistakes into classes. A class counts once it has happened twice, or once a fix exists for the same friction in the same area.

## Fix at the highest level that works

Pick the first level that holds, and say why the higher ones did not:

1. **Architecture** - one owner per piece of state, one supported way per task, wrong import fails, old way deleted.
2. **Types** - make the bad state unrepresentable.
3. **Lint** - if bad code still compiles, add a check whose error names the file, type, or function to use instead.
4. **Test** - fix or delete any test that passes when the behaviour it guards breaks, or fails when only internals change.
5. **Docs** - `AGENTS.md` or `docs/` rules, for judgment calls only. Nothing fails when a session skips them, so this level is the weakest.

## Prove it

- Each new check fails on a real past mistake, demonstrated, not asserted.
- Run the same command locally and in CI where both exist.
- One class per commit; smallest change that makes the mistake impossible.
- Exceptions sit on the offending line with a reason and an expiry.

## Repeats

A correction whose rule already exists in `AGENTS.md` or `docs/` but has nothing enforcing it is a repeat: fix it at the highest level in the same change, and report the existing rule as the evidence. Drop a rule once its mistake cannot happen.

## Boundaries

Defects and root cause → `/rootcause`. Structure proposals → `/improve-code`. Doc content → `/docs`. Never weaken a verify recipe or test to make a check pass.

## Todo handoff

Follow-ups that cannot land in this change on user request: append to root `todo.txt` in `/todo-next` entry format - action + affected paths, with evidence and reason deferred as indented detail. Do not duplicate existing items.

## Report

Per class: evidence (paths, commits), level chosen, why higher levels did not work, how the check was proven to fail. No class with two occurrences → `NOTHING TO PREVENT`.
