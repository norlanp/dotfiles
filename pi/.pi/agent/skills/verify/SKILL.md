---
name: verify
description: Prove features work by driving the real app, and keep the project's verification skill honest. Use for /verify, "verify this feature", "does it actually work", or when a repo has no scripted way to prove UI, CLI, or service behaviour.
disable-model-invocation: true
---

# Verify

`/verify [new|check|list|all] [feature]`

Single session, interactive, one live instance at a time. Four modes:

- `check` (default) - a project verification skill exists: reconcile it against source, drive features live, report drift.
- `all` - full check across every `active` feature, no filter, with a per-feature outcome table.
- `new` - no project verification skill: generate one from the repo, then prove it by using it end to end.
- `list [filter]` - print selectable feature slugs and stop. No launch, no writes.

First token is a mode only when it matches one of the four names; `all` and `check` with no feature are the same sweep, `all` just makes it explicit.

The project owns its verification: `.pi/skills/verify-<app>/SKILL.md` plus `features/`. User-level skills never hold app specifics.

The feature list has one owner: `docs/features.md`. The map holds one drive recipe per feature slug and nothing else.

## Locate

Glob `.pi/skills/verify-*/` and `.agents/skills/verify-*/`. One hit → the target. Several → ask which. None in `check` mode → switch to `new` and say so.

In `check` mode, resolve `[feature]` before anything else using the matching rules below. Never guess between candidates.

## Resolve a feature name

Match the given text against slugs and capability lines in `docs/features.md` (or recipe filenames when no feature list exists):

1. exact slug match
2. slug substring or hyphen/underscore token match, e.g. `gallery` matches `picture-gallery-upload`
3. word match against the capability description

One candidate → drive it and say which slug was chosen. Several → print the candidates and ask. None → print the `list` view.

## List: show selectable features

Works with or without a project verification skill. Read `docs/features.md` (or the provisional `features/README.md` when no `docs/`, or recipe filenames when neither) plus the recipe directory. Print one row per feature, filtered by `[filter]` using the resolve rules when given: `slug`, `status`, `recipe?`, one-line capability. Do not create files, do not launch, do not print unlisted slugs as candidates. If the feature list and recipes disagree, list what `docs/features.md` says and note the drift in one line. This is a read-only view, never an index file.

## New: interview the repo, not the user

Answer from the code and only ask what cannot be observed:

- **Surface** - what a user touches: web UI, CLI/TUI, desktop, API, library. Pick the primary one, note the rest.
- **Launch** - the repo's own dev command (package script, Makefile, README quickstart). Ports, env vars, seed data, auth. Ready means usable, not merely a listening port: a health check can pass while migrations still run.
- **Drive** - existing harnesses first (Playwright/Cypress specs, expect scripts, PTY helpers, curl-able endpoints, debug port), then browser/CDP for web, tmux/PTY for CLI/TUI, HTTP for services.
- **Observe** - screenshots, terminal transcripts, response bodies, logs, exit codes, rows written.
- **Isolate** - can two instances coexist (ports, data dirs, profiles)? If not, say so: refusing to double-drive a shared instance beats corrupting a session.

If the checkout does not build or start, fix that first or report it precisely. A skill written against a broken base teaches wrong steps.

Generate `SKILL.md` with frontmatter (`name: verify-<app>`, description naming the app, the surface, and when to reach for it) and these sections, each grounded in the repo, no placeholders:

- **Launch** - exact command, how to tell it is ready, teardown. Reach usable state from an empty data dir, including migrations and seed data. Short-lived CLI: build once, then one isolated session per drive.
- **Doctor** - one read-only check answering "is this instance worth driving": process up, right build, port owned by us, auth valid.
- **Drive** - harness recipe with this repo's real selectors and commands. Stable handles (ARIA labels, data attributes, prompt strings, route paths) over coordinates and tab order.
- **Evidence** - what to capture and where (see proof standards).
- **Cleanup** - tear down only what the run started.
- **Helpers** - any shipped script is executable and its invocation appears in the body.

Then write one recipe per user-facing feature, keyed by its slug in `docs/features.md`, 3-5 to start, from routes, commands, and menus. Three H2s: `How to get to it (user POV)`, `Driving it with <harness>`, `Gotchas`. No index file, no status, no capability summary; those belong in `docs/features.md`. A feature missing there is proposed to `/docs`, not added to the map. Repo without `docs/`: write `features/README.md` as a provisional list and note that `/docs` promotes it and deletes it. A missing seed precondition is a failed journey, recorded in `Gotchas`. Never weaken a journey to make it pass.

Prove it before handing over: launch, doctor, drive one mapped feature, capture evidence, clean up, then confirm the evidence still exists where the skill says. A generated skill that was never executed is a draft.

## Check: reconcile and drive

1. **Keys** - every recipe filename is a slug in `docs/features.md`, and every `active` row has a recipe. Missing, extra, and dead entries are drift: fix the recipe, or propose the docs row. Never start a second list.
2. **Source pass** - per feature, read the source and answer how it works, with path citations. Produce one drive recipe per feature. Serial, in this session.
3. **Reconcile** - merge recipes into as few app states as practical. Sweep recent churn for user-facing surfaces missing from the map; require a concrete source path before calling one missing.
4. **Live pass** - drive every feature at least once, the named feature first when one was given. Hold three invariants through any failure:
   - Doctor before the first drive, again after any failed drive, and on every fresh session. When doctor cannot see the failure (a wedged UI on a healthy process), reset to a known state or relaunch. Do not hope.
   - Evidence captured so far survives every cleanup, checked at its named location.
   - Nothing a drive started outlives that drive. Clean failed-run residue whether the session is stuck, exited, or shared; for a shared instance clean the residue, not the instance.
5. **Triage** - wrong user-POV description is drift: fix the map. Working behaviour the harness cannot drive is a harness gap: fix it, then re-drive. Behaviour the app no longer does is a regression: keep the map describing intent and delegate it (see Delegate). Never rewrite the map to match the bug. A recipe for a feature that no longer exists is deleted only after `/docs` marks its row `removed`.
6. **Report** - one of `clean`, `changed`, `blocked`, plus features covered, unreachable prerequisites with the route attempted, confirmed drift, and outcome. For `all`, include a table: `slug | outcome | evidence | drift`, one row per active feature, and never stop at the first failure - finish the sweep, then report every failure.

## Delegate

A regression is not fixed here: `verify` owns the map, not the product. Hand the failing journey off, then re-drive the recipe yourself. A fix is not accepted until a re-drive captures fresh evidence.

A journey without a recipe cannot be re-driven, so write the recipe first and delegate after it.

**Repro gate.** Delegate a defect only after confirming it: name the expected and the broken final state, reset enough state to make a second attempt independent, and observe the same failure twice through the real path. A single observation is not enough: tighten conditions, retry once, else report the feature `blocked` with what was observed. State inspection may confirm a repro, never inject the failure. No confirmed repro, no handoff.

- **Broken feature** → `/rootcause`. Handoff carries: feature slug, expected state, broken state, evidence paths for both observations, harness command that reproduces it. `/rootcause` finds the root cause and fixes it; nothing is fixed here.
- **Structural cause** → `/improve-code`, after the defect is fixed. Name the files and the friction that made the defect likely; scope `/improve-code` to the slice.
- **Intent changed or docs now contradict behaviour** → `/docs`. Never edit `docs/` here.

If a delegate cannot fix it, the feature reports `blocked` with the defect and the handoff target. Never weaken the recipe, the harness, or the app to turn a failure into a pass.

## Proof standards

- Exercise the real user path, not internal setters or test-only endpoints.
- Capture the action and the resulting state, not only the final screen.
- Verify side effects (files written, rows inserted, messages sent) alongside what is visible.
- Mock only where production already isolates the external system.
- For a dry-run or test mode, observe what it actually skips (files, network, git refs). Never trust its name.
- An unreachable feature is `verified-unreachable` only with the concrete prerequisite and the route attempted.

## Scope

Edit only the verification skill's own directory: its `SKILL.md`, `features/`, and the harness scripts it owns. `verify` itself never edits product code or `docs/`; defects go through `/rootcause`, structure through `/improve-code`, doc changes through `/docs`. Evidence and scratch notes go outside the repo or in a gitignored path, and survive teardown.

## Failure

No user-facing surface → say `NOTHING TO VERIFY` and stop. Instance will not start → fix the launch path or report the exact failing step; a skill that cannot launch is the finding. A blocked launch caused by product code is a defect: delegate it to `/rootcause` with the failing step. Never kill a shared instance you did not start, and never kill by process name. `/kill-servers` exists for an explicit user request, not for verification cleanup.
