---
name: verify
description: Prove features work by driving the real app, and keep the project's verification skill honest. Use for /verify, "verify this feature", "does it actually work", or when a repo has no scripted way to prove UI, CLI, or service behaviour.
disable-model-invocation: true
---

# Verify

`/verify [new|check|list|all] [feature]`

Driving one existing recipe is part of the default change loop, not a `/verify` run. Use `/verify` to create or reconcile the project verification skill.

Single session, interactive, one live instance at a time. The first token is a mode only if it matches one of these:

- `check` (default) - reconcile the project verification skill against source, drive features live, report drift.
- `all` - `check` across every `active` feature, no filter, with a per-feature outcome table.
- `new` - generate a project verification skill from the repo, then prove it end to end.
- `list [filter]` - print selectable slugs and stop; read-only.

Ownership: the project owns `.pi/skills/verify-<app>/SKILL.md` and `features/`; user-level skills hold no app specifics. `docs/features.md` owns the feature list; the map holds one drive recipe per slug and nothing else.

## Locate

Glob `.pi/skills/verify-*/` and `.agents/skills/verify-*/`. One hit → target. Several → ask which. None in `check` → switch to `new` and say so.

## Resolve a feature name

Match the text against slugs and capability lines in `docs/features.md` (or recipe filenames if no list exists), in order: exact slug; slug substring or hyphen/underscore token; capability word match. One candidate → drive it and name the slug. Several → print candidates and ask. None → print `list`. Never guess.

## List

Works with or without a project skill. Read `docs/features.md` (else provisional `features/README.md`, else recipe filenames) and the recipe directory. Print one row per feature filtered by `[filter]`: `slug`, `status`, `recipe?`, one-line capability. Write nothing, launch nothing, never list unlisted slugs. If list and recipes disagree, list the docs rows and note the drift in one line. Never create an index file.

## New: interview the repo, not the user

Answer from the code; ask only what cannot be observed:

- **Surface** - primary user surface (web, CLI/TUI, desktop, API, library), plus the rest.
- **Launch** - repo's own dev command, ports, env, seed data, auth. Ready means usable, not merely listening: health can pass while migrations still run.
- **Drive** - existing harnesses first (Playwright/Cypress specs, expect/PTY helpers, curl-able endpoints, debug port), then browser/CDP, tmux/PTY, HTTP.
- **Observe** - screenshots, transcripts, response bodies, logs, exit codes, rows written.
- **Isolate** - can two instances coexist (ports, data dirs, profiles)? If not, say so; refusing to double-drive a shared instance beats corrupting a session.

If the checkout does not build or start, fix that first or report it precisely: a skill against a broken base teaches wrong steps.

Generate `SKILL.md` with frontmatter (`name: verify-<app>`, description naming app, surface, and when to use it) and these repo-grounded sections, no placeholders:

- **Launch** - exact command, readiness check, teardown. Usable from an empty data dir, including migrations and seed data. Short-lived CLI: build once, one isolated session per drive.
- **Doctor** - one read-only check that the instance is worth driving: process up, right build, port owned by us, auth valid.
- **Drive** - recipe with real selectors and commands; stable handles (ARIA labels, data attributes, prompt strings, route paths) over coordinates and tab order.
- **Evidence** - what to capture and where (Proof standards).
- **Cleanup** - tear down only what the run started.
- **Helpers** - every shipped script is executable and invoked in the body.

Then one recipe per user-facing feature, keyed by its slug in `docs/features.md`, 3-5 to start, from routes, commands, and menus. Three H2s: `How to get to it (user POV)`, `Driving it with <harness>`, `Gotchas`. No index, status, or capability summary; those belong in `docs/features.md`. A feature missing there is proposed to `/docs`, not added to the map. Without `docs/`, write `features/README.md` as a provisional list and note `/docs` promotes and deletes it. A missing seed precondition is a failed journey, recorded in `Gotchas`; never weaken a journey to make it pass.

Prove it before handing over: launch, doctor, drive one mapped feature, capture evidence, clean up, confirm the evidence still exists where the skill says. An unexecuted generated skill is a draft.

## Check: reconcile and drive

1. **Keys** - every recipe filename is a slug in `docs/features.md`, and every `active` row has a recipe. Missing, extra, dead entries are drift: fix the recipe or propose the docs row. Never start a second list.
2. **Source pass** - per feature, read source and answer how it works with path citations; produce one drive recipe per feature. Serial, this session.
3. **Reconcile** - merge recipes into as few app states as practical. Sweep recent churn for user-facing surfaces missing from the map; require a concrete source path before calling one missing.
4. **Live pass** - drive every feature at least once, the named one first. Hold three invariants through any failure:
   - Doctor before the first drive, after any failed drive, and every fresh session. When doctor cannot see the failure (wedged UI on a healthy process), reset to a known state or relaunch; do not hope.
   - Evidence captured so far survives every cleanup, checked at its named location.
   - Nothing a drive started outlives that drive. Clean failed-run residue whether the session is stuck, exited, or shared; on a shared instance clean the residue, not the instance.
5. **Triage** - wrong user-POV description is drift: fix the map. A harness gap is working behaviour the harness cannot drive: fix it, re-drive. A regression is behaviour the app no longer does: keep the map describing intent and delegate; never rewrite the map to match the bug. Delete a recipe for a removed feature only after `/docs` marks its row `removed`.
6. **Report** - one status line, then detail. Status is exactly one of:
   - `clean` - nothing to correct.
   - `changed` - only map drift fixed in place; no product defect.
   - `needs-correction` - at least one confirmed defect, unfixed delegate, or unreachable prerequisite.
   Include features covered, unreachable prerequisites and routes attempted, confirmed drift, outcome. For every non-clean outcome add a `Defects` block, one row per finding: `slug | what needs correcting | evidence | handoff target`. For `all`, add a table `slug | outcome | evidence | drift`, one row per active feature; never stop at the first failure, finish the sweep then report every failure.

## Delegate

`verify` owns the map, not the product. Hand a failing journey off, then re-drive the recipe yourself; a fix counts only after a re-drive captures fresh evidence. A journey without a recipe cannot be re-driven: write the recipe first, delegate after.

**Repro gate.** Delegate only after confirming the defect: name expected and broken final states, reset state so the second attempt is independent, observe the same failure twice through the real path. One observation is not enough: tighten conditions, retry once, else report `blocked` with what was observed. State inspection may confirm a repro, never inject the failure. No confirmed repro, no handoff.

- Broken feature → `/rootcause`, carrying slug, expected state, broken state, evidence paths for both observations, reproducing harness command. Nothing is fixed here.
- Structural cause → `/improve-code` after the fix, naming the files and the friction, scoped to that slice.
- Intent changed or docs contradict behaviour → `/docs`. Never edit `docs/` here.

If a delegate cannot fix it, report the feature `blocked` with the defect and handoff target; any `blocked` feature makes the run status `needs-correction`. Never weaken the recipe, harness, or app to turn a failure into a pass.

## Todo handoff

Blocked or deferred defects and prerequisites on user request: append to root `todo.txt` in `/todo-next` entry format - actionable step + affected path, with slug and evidence paths as indented detail. Do not duplicate existing items.

## Proof standards

- Exercise the real user path, not internal setters or test-only endpoints.
- Capture action and resulting state, not only the final screen.
- Verify side effects (files, rows, messages) alongside what is visible.
- Mock only where production already isolates the external system.
- In dry-run or test mode, observe what it skips (files, network, git refs); never trust its name.
- A feature is `verified-unreachable` only with the concrete prerequisite and route attempted.

## Scope

Edit only the verification skill's own directory: its `SKILL.md`, `features/`, and harness scripts it owns. Never edit product code or `docs/`; defects go to `/rootcause`, structure to `/improve-code`, docs to `/docs`. Evidence and scratch notes live outside the repo or in a gitignored path and survive teardown.

## Failure

No user-facing surface → say `NOTHING TO VERIFY` and stop. Instance will not start → fix the launch path or report the exact failing step; an unlaunchable skill is the finding. A blocked launch caused by product code is a defect: delegate to `/rootcause` with the failing step. Never kill a shared instance you did not start, and never kill by process name; `/kill-servers` is for an explicit user request, not verification cleanup.
