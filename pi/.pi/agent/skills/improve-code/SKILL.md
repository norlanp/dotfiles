---
name: improve-code
description: Surface deepening opportunities in a codebase - shallow modules, seam leaks, missing locality, feature boundaries - and grill through whichever one you pick. Architecture-pattern aware (monolith / distributed / serverless).
disable-model-invocation: true
---

# Improve Code

`/improve-code [path] [--arch=monolith|distributed|serverless] [--html]` - read-only audit → report of **deepening opportunities** (shallow modules → deep; scattered features → self-contained slices) → grilling loop on the user's pick. No code mods; invocation implies read-only git (`status/diff/log`), no git writes without separate confirmation.

## Vocabulary (use exactly - no "component/service/API/boundary")

**Module** - interface + implementation (function/class/package/slice). **Interface** - everything a caller must know: signature, invariants, ordering, errors, config, perf. **Implementation** - module body. **Depth** - behaviour per unit of interface; **deep** = small interface + much behaviour, **shallow** = interface ≈ implementation. **Seam** - change behaviour without editing there. **Adapter** - concrete role at a seam. **Leverage** - caller's gain from depth. **Locality** - maintainer's gain: change/bugs/knowledge concentrate. **Leakage** - two modules must agree on one design decision. **Pass-through** - forwards arguments, hides nothing.

**Feature** - one capability and all it owns: entry point, logic, state, tests. **Slice** - directory package holding one feature. **Shared** - code with no feature owner, importable by any slice. **Dependency direction** - permitted import orientation between slices and to shared.

## Principles

Depth is an interface property. **Deletion test:** delete it - does complexity vanish (pass-through) or concentrate across N callers (earning keep)? **Interface is the test surface** - testing past it means wrong shape. **One adapter = hypothetical seam, two = real** - don't introduce unless something varies.

**Structure:** organise by feature, not layer. A slice is self-contained - delete the directory and the capability is gone. Imports flow one way (slice → shared, or acyclic slice → slice). Where two slices must agree, put the abstraction in `shared`; don't copy it. Layer directories (`controllers/ services/ models/`) scattering one feature across N directories destroy locality - the main structural finding. `shared` must earn its place: ≥2 real consumers.

**Boundary rule:** framework, DB, and IO imports inside slice logic are leakage - the architecture pattern decides where the seam sits.

**Information hiding:** a module owns a design decision; two modules agreeing on one means neither hides it. **Pull complexity downward** - move caller complexity below the seam. **Define errors out of existence** - prefer shapes where the error cannot occur (idempotence, aggregation, boundary masking) over new error paths. **Somewhat general-purpose** - hide the mechanism, no speculative hooks.

## Architecture pattern

Auto-detect from package layout, Dockerfile/compose, framework, entry points, or use `--arch`; print at report top with confidence (low → default `monolith`, note). Tunes seam-vs-leak: **monolith** - HTTP in logic = leak; seam is in-process. **distributed** - inter-service HTTP = seam; flag only within-service. **serverless** - function boundary = seam; downweight "shallow".

## Structure lens

Every pass, regardless of `--arch`. Map current layout (slice-per-feature, layer-per-type, mixed, flat), then check in order:

1. **Ownership** - one feature owner per file? Multi-feature files are `shared` or a missing boundary.
2. **Self-containment** - all of a feature's code, tests, and wiring findable in one place? Scattered = finding.
3. **Dependency direction** - imports one way, no slice cycles, no reaching into another slice's internals?
4. **Boundary placement** - abstraction at the shared edge (interface, event, port), or direct imports?
5. **Granularity** - one-function-thin slices are merge candidates.

Downweight for a single file, script, or featureless code (library, CLI internals); note the reduced relevance.

## Pattern lens

Refactoring.guru / GoF patterns are **naming vocabulary for a shape you already have evidence for**, not a checklist. Name one only after friction and hidden decision are clear; the deletion test still runs on anything introduced. No friction → not a candidate; prefer the deeper module with no extra indirection.

Structural: subsystem entry → **Facade**; incompatible seam → **Adapter**; independent variation → **Bridge**; whole-part trees → **Composite**; wrapping adds one responsibility → **Decorator**; bulk shared state → **Flyweight**; guard/lazy/remote access → **Proxy**. Behavioral: interchangeable behaviour → **Strategy**; internal-state-driven → **State**; if/switch over operations/types → **Command**, **Visitor**, **Chain of Responsibility**; slice notification → **Observer**; many-to-many → **Mediator**; traversal over collection → **Iterator**; snapshot/restore → **Memento**; skeleton with varying steps → **Template Method**.

## Scope

Handoff from `/verify`, `/rootcause`, or `/correct`: the named slice and the friction that caused the defect are the scope (treat its files as the path arg); a repeated defect signals a slice that lets the mistake back in - prefer the structural fix that makes it impossible over a patch.

Quick path: when the user names the path or the friction, skip the audit report and numbered pick - go straight to step 4 (grilling) on that candidate.

Path arg → that only. Else count source files (exclude `.git/`, `node_modules/`, `dist/`, `build/`, `vendor/`, lockfiles, generated): ≤500 → whole repo; >500 → `git diff` vs base (`origin/main`, `origin/master`, `main`, `master`; fallback `HEAD~1..HEAD`, then `HEAD`).

## Exclusions (auto-skip)

Tests (`*.test.*`, `*.spec.*`, `__tests__/`, `tests/`, `*_test.go`), migrations, `scripts/`, `bin/`, config (`.config/`, `*.config.*`, root `*.json/yaml/toml`), generated (`generated/`, `dist/`, `build/`, `.next/`, `gen/`, header markers), vendored (`vendor/`, `node_modules/`, `third_party/`). Unclassifiable modules → skip silently.

## Flow

### 1. Context

**Features:** `docs/features.md` rows, else the verify map's recipe filenames, else inferred from routes, commands, menus. **Glossary:** first of `docs/glossary.md` / `terminology.md` / `domain.md` (case-insensitive), else note and proceed. **ADRs:** `docs/adr/` or `docs/decisions/` in the touched area - read any there, don't re-litigate; surface a conflict only if friction warrants reopening, mark on the candidate.

### 2. Explore

Walk the scope yourself with `rg`/`read`/`bash` (batch wide scopes via `codemode` if enabled, else parallel calls) - organically, no rigid heuristics. Apply the structure lens, pattern lens, and principles, plus: concept-bouncing across small modules; pure-for-testability extracts whose bugs hide at call sites; untestable or hard-to-test-through-interface code; cross-layer calls the architecture pattern says should be seamed; interface comments missing or restating implementation. Misapplied patterns count: an indirection that no longer varies (adapter for one implementation, decorator adding nothing) fails the deletion test. Run the deletion test on every suspect - for structural candidates delete the slice directory: capability gone, or still threaded through siblings?

### 3. Report

Render directly in the terminal. Each candidate is a block:

**Files** | **Problem** (vocab) | **Hidden decision** (what the module should own) | **Solution** (plain English; name the pattern only when one genuinely fits) | **Benefits** (depth+leverage+locality+testability) | **Strength** (`Strong`/`Worth exploring`/`Speculative`)

Structural candidates use the same block: **Files** = slice(s), **Solution** = current → target tree (small). Rank by depth gained (deletion-test survivors first), interleaving structural and module findings. Domain in glossary vocab, architecture in this skill's vocab. End with **Top recommendation**; don't propose interfaces yet. Then ask which to explore as a numbered list of one-line names, top marked `(recommended)` - no re-explaining.

`--html`: self-contained `improve-code-<timestamp>.html` in `$TMPDIR` (fallback `/tmp`, `%TEMP%`), open it, tell the path; same fields + **Before/After** visualisation; Tailwind and Mermaid via CDN, hand-built divs/SVG for editorial.

### 4. Grilling

One question at a time on the picked candidate; no code mods; stop when the shape is decided or the user stops.

Question style: one-line question in plain words, no preamble or restating context. Choices as a short numbered list, each ≤6 words, one marked `(recommended)`. Every question carries a suggestion - closed questions via the recommendation, open ones via `Suggested: <answer>`.

```
Q1. What must not change?
1. Public API only (recommended)
2. Public API + stored data
3. Nothing - free to reshape
Suggested: 1 - keeps callers untouched.
```

Design tree, in order (compare two shapes on depth, decisions hidden, error surface, caller code deleted):

1. **Constraints** - what must not change (API, data, deploy, perf, behaviour tests).
2. **Dependencies** - callers, callees, shared state, ordering/lifetime.
3. **Deepened shape** - smaller interface, more hidden behaviour: inputs, owned errors/invariants, hidden decision, what moves behind the seam.
4. **Second shape** - sketch a materially different design before choosing; pattern-named or plainer?
5. **Pull down** - caller complexity moving below the seam; error paths defined out of existence.
6. **Behind the seam** - what varies and stays hidden; a second adapter earns the seam.
7. **Surviving tests** - tests on the new interface, old-shape tests to rewrite, anything untestable (wrong shape).
8. **Slice boundary** (structural) - what moves in, what stays shared and why, forbidden imports, rewiring, new cycles.
9. **Deletion test** - run on each proposed new module or slice.

Inline artefacts: new term → the project glossary (create `docs/glossary.md` lazily); sharpened term → update; load-bearing rejection → offer an ADR only if hard-to-reverse + surprising + real trade-off.

## Todo handoff

Only on explicit user request (after report or grilling), append to root `todo.txt` in `/todo-next` entry format: one `-` line stating the change (files + solution), with the hidden decision / constraints as indented detail only when needed. Do not duplicate existing items; no other writes.

## Stops and notes

- Empty repo or zero source files → `NOTHING TO REVIEW`, stop.
- Whole-repo pass with no architectural layering at all → `NOTHING TO REVIEW - no architectural layering detected`, stop (a path arg still gets module candidates).
- Scope too large → narrow once to changed files and note it; still blocked → `CHANGES_NEEDED` + missing-context list.
- Mid-pass: no prompts or escalation; assume-and-proceed on low-risk reversible ambiguity (record assumptions); missing context → "insufficient context" note; findings only in the final report.
- Not a repo → scan path/whole, note reduced confidence. No `docs/` → skip glossary/ADR, note.
- Single-file path → 0-1 candidates. No pick → end after report.
- HTML write fails → Markdown + note. No opener → print path.

## Out of scope (YAGNI)

No tests/build/lint, numerical scoring, cross-run tracking, perf/security/correctness bugs (→ `/rootcause`), driving the app or proving behaviour (→ `/verify`), wholesale rewrites (propose the smallest move that removes the named friction), speculative `shared` modules with ≤1 consumer, pattern-driven refactors or checklists without a named friction. Recommending interface comments is in scope; writing them is a code mod.
