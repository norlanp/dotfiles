---
name: improve-code
description: Surface deepening opportunities in a codebase - shallow modules, seam leaks, missing locality - and grill through whichever one you pick. Architecture-pattern aware (monolith / distributed / serverless).
disable-model-invocation: true
---

# Improve Code

`/improve-code [path] [--arch=monolith|distributed|serverless] [--html]` - Read-only audit → report of **deepening opportunities** (shallow modules → deep) → grilling loop on user's pick. No code mods in audit. Invocation implies read-only git approval (`status/diff/log`); no git write without separate confirmation.

## Vocabulary (use exactly - no "component/service/API/boundary")

**Module** - interface + implementation (function/class/package/slice). **Interface** - everything a caller must know: signature, invariants, ordering, errors, config, perf. **Implementation** - module body. **Depth** - behaviour per unit of interface; **deep** = small interface + lots of behaviour, **shallow** = interface ≈ implementation. **Seam** - alter behaviour without editing in that place; where the interface lives. **Adapter** - concrete thing at a seam (role, not substance). **Leverage** - callers' gain from depth. **Locality** - maintainers' gain (change/bugs/knowledge concentrate). **Leakage** - two modules that must agree on the same design decision (a secret not hidden). **Pass-through** - a method/variable that only forwards its arguments, hiding nothing.

## Principles

Depth is a property of the **interface**, not implementation. **Deletion test:** delete it - complexity vanishes (pass-through) or concentrates across N callers (earning keep)? **Interface is the test surface:** testing past it = wrong shape. **One adapter = hypothetical seam, two = real** - don't introduce unless something varies.

**Information hiding:** a module owns a design decision; if two modules must agree on one, neither hides it and every change ripples twice. **Pull complexity downward:** when a caller is complex, move the complexity below the seam - not up into callers, not spread across siblings. **Define errors out of existence:** prefer a shape where the error case cannot occur (idempotence, aggregated exceptions, masking at the boundary) over one that adds error paths to the interface. **Somewhat general-purpose:** general enough to hide the mechanism, no speculative hooks.

## Architecture pattern

Auto-detect (package layout, Dockerfile/compose, framework, entry points) or `--arch`. Print at report top with confidence. Tunes seam-vs-leak: **monolith** - HTTP in logic = leak, seam is in-process. **distributed** - inter-service HTTP = seam; flag only within-service. **serverless** - function boundary = seam; downweight "shallow". Low-confidence → default `monolith`, note in header.

## Scope

Path arg → scan that only. Else count source files (exclude `.git/`, `node_modules/`, `dist/`, `build/`, `vendor/`, lockfiles, generated): ≤500 → whole repo; >500 → `git diff` vs base (`origin/main`, `origin/master`, `main`, `master` in order; fallback `HEAD~1..HEAD`; if no `HEAD~1`, `HEAD`). Zero → `NOTHING TO REVIEW`, stop.

## Exclusions (auto-skip)

Tests (`*.test.*`, `*.spec.*`, `__tests__/`, `tests/`, `*_test.go`), migrations (`migrations/`, `*.migration.*`), scripts (`scripts/`, `bin/`), config (`.config/`, `*.config.*`, root `*.json/yaml/toml`), generated (`generated/`, `dist/`, `build/`, `.next/`, `gen/`, header markers), vendored (`vendor/`, `node_modules/`, `third_party/`). Unclassifiable modules → skip silently.

## Flow

### 1. Context

**Glossary:** first of `docs/glossary.md` / `terminology.md` / `domain.md` (case-insensitive) = domain vocabulary. None → note, proceed without. **ADRs:** `docs/adr/` or `docs/decisions/`, read any in touched area, don't re-litigate; surface conflicts only if friction warrants reopening, mark in card. **Pattern:** auto-detect or `--arch`, print with confidence.

### 2. Explore

Walk the scope yourself with `rg`/`read`/`bash` (batch many reads through `codemode` when the scope is wide). Walk it organically, feel friction, no rigid heuristics. Look for: concept-bouncing across small modules (no locality); shallow modules; pure-for-testability extracts where bugs hide in call sites (no locality); seam leaks; untested/hard-to-test-through-interface; cross-layer calls the pattern says should be seamed. Also hunt: information leakage (two modules agreeing on one decision); pass-through methods/variables; complexity sitting in callers that belongs below the seam; error paths that could be defined out of existence; interface comments that are missing or restate the implementation. Apply **deletion test** to suspects.

### 3. Report

**Default:** simple report rendered directly in the terminal/agent screen. Each candidate as a block: **Files** | **Problem** (vocab terms) | **Hidden decision** (what the module should own) | **Solution** (plain English) | **Benefits** (depth+leverage+locality+testability) | **Strength** (`Strong`/`Worth exploring`/`Speculative`). Rank by depth gained (deletion-test survivors first), not by file order. Glossary vocab for domain, this skill's for architecture. End with **Top recommendation**. Don't propose interfaces yet. Ask: "Which would you like to explore?"

**`--html` flag** (opt-in): if the user passes `--html` (or asks for an HTML report), generate a self-contained HTML file to `$TMPDIR` (fallback `/tmp`/`%TEMP%`): `improve-code-<timestamp>.html`. Open it (`open`/`xdg-open`/`start`). Tell user absolute path. Tailwind via CDN for layout, Mermaid via CDN for graph-shaped, hand-built divs/SVG for editorial. Each candidate: before/after visualisation; include the same fields as the terminal block plus a **Before/After** section.

### 4. Grilling

Interactive loop on the picked candidate, **one question at a time**, no code mods, stop when the shape is decided or the user stops. Build a design tree:

1. **Constraints** - what must not change: public surface, data model, deploy shape, performance envelope, existing tests that encode behaviour.
2. **Dependencies** - callers, callees, shared state, ordering and lifetime assumptions.
3. **Deepened shape** - the smaller interface hiding more behaviour: what callers pass in, what errors/invariants it now owns, what design decision it hides, what moves behind the seam.
4. **Second shape** - design it twice: a materially different shape for the same problem, sketched before choosing. Compare on depth, decisions hidden, error surface, and caller code deleted.
5. **Pull it down** - one pass asking what complexity currently in callers moves below the seam, and which error paths can be defined out of existence.
6. **Behind-seam** - what varies and stays hidden; one adapter = hypothetical, two = real.
7. **Surviving tests** - which existing tests still map onto the new interface, which test the old shape and must be rewritten, what becomes untestable (that's the shape being wrong).
8. **Deletion test** - run it on each proposed new module before accepting it.

Inline artefacts: new term → add to `docs/glossary.md` (create lazily if none); sharpened term → update; load-bearing rejection → offer ADR only if hard-to-reverse + surprising + real trade-off.

## Explore pass contract

No user prompts mid-pass, no escalation, assume-and-proceed on low-risk reversible ambiguity (record assumptions), missing context → "insufficient context" notes, findings only in the final report.

## Failure handling

Scope too large to walk in one pass → narrow once (changed files only) and note it; still blocked → `CHANGES_NEEDED` + missing-context list. HTML write fails (when `--html`) → Markdown in terminal + note. No opener → print path. Not a repo → skip adaptive scope, scan whole/path arg, note reduced confidence.

## Out of scope (YAGNI)

No proposing interfaces in Phase 3, code mods (recommending interface comments is in scope; writing them is a code mod), running tests/build/lint, numerical scoring, cross-run tracking, perf/security/correctness bugs (→ `/debug`), forcing layers on layerless code (`NOTHING TO REVIEW - no architectural layering detected`, stop), auto-creating ADRs, parallel exploration passes.

## Edge cases

Empty repo → `NOTHING TO REVIEW`. No `docs/` → skip glossary/ADR, note. No pattern signals → default `monolith`, note. Single-file path → 0-1 candidates. No pick → end after report.
