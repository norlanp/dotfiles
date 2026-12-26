---
name: docs
description: Audit and reconcile docs/; use for /docs, broken links, stale docs, missing canonical docs, and doc cleanup
---

# Docs

`/docs [quick|full] [scope]`

Default: `quick docs/`. If arg 1 is not `quick` or `full`, treat it as `scope`.

Routine updates (a `features.md` row for a new capability, a new glossary term) belong in the working change, not a `/docs` run. Use `/docs` for audits, reconciliation, and contradictions.

## Canonical Docs

- `docs/features.md`: capabilities and status: `planned`, `active`, `deprecated`, `removed`, `unscoped`
- `docs/glossary.md`: terms and abbreviations
- `docs/architecture.md`: current system shape, boundaries, and entry points
- `docs/requirements.md`: durable product requirements
- `docs/adr/`: decisions
- `docs/runbooks/`: operations (conditional - only for projects with deployment/ops)

Aliases (auto-detect, propose consolidation - never rename without per-file approval): `terminology.md`/`domain.md` → `glossary.md`, `spec.md` → `requirements.md`, `decisions/` → `adr/`, `architecture-notes.md`/`system.md` → `architecture.md`, `feature-log.md` → `features.md`, `ops/` → `runbooks/`.

Preserve historical docs: `prds/`, `audits/`, `hotfixes/`, release notes, ADRs. Never delete without explicit approval.

## Doc Style

Every doc created or edited must be concise and self-sufficient. The test: a new engineer can act on it without opening another conversation.

- Lead with the fact, rule, or decision. No preamble, no "this document aims to".
- Give the minimum context needed to apply the fact: what it covers, the constraint or rationale behind it, and a pointer to the source (path, PR, issue) when one exists.
- State the alternative rejected or boundary of scope when it would otherwise be guessed.
- Cut restatement, hedging, repetition across docs, and implementation narration. One fact lives in one canonical doc; others link to it.
- Prefer tables and short bullets for enumerable facts; prose for rationale and trade-offs.
- Concrete beats abstract: name paths, commands, values, and dates. A vague sentence is not concise, it is incomplete.
- Length follows content: nothing padded to look complete, nothing dropped that a reader would need.

## Feature Granularity

A `features.md` row is one user-facing capability, sized to map to one drive recipe in the verify skill: one journey, one app state.

Demo test: you can say "a user can <do X>" and demonstrate it in one sitting without switching goals.

- Too granular: routes, buttons, dialogs, components, endpoints, or code modules. "Login form renders" is part of `auth`, not a row.
- Too coarse: a surface or module whose parts have different preconditions or failure modes, e.g. "admin panel" spanning users, billing, and settings.

Split when rows differ in user goal or precondition. Merge when they differ only in widget or step. Typical small app: a handful of rows; a large one: a few dozen. Never one per screen.

`unscoped` is for capabilities known only at area level that still need decomposition into user-facing rows. `planned`, `active`, and `deprecated` rows must name user-facing capabilities.

Single source: `docs/features.md` is the only feature list. `.pi/skills/verify-*/features/<slug>.md` (or the same under `.agents/skills/`) holds one drive recipe per slug, never its own index or status. A provisional `features/README.md` in a repo that had no `docs/` is promoted into `features.md` here and then deleted.

## Check

1. If `docs/` or scoped docs are absent, return `HEALTHY`.
2. Read `README*`, `AGENTS.md`, and last 10 commits.
3. Inventory docs recursively; skip `.git/`, `node_modules/`, lockfiles, caches, generated output.
4. Build `{id, path, type, status, refs_to, refs_from}`.
5. **Structure reconciliation** (MANDATORY): compare actual `docs/` tree against canonical list. Flag:
   - non-canonical docs whose content belongs in a canonical doc → propose consolidation (merge durable facts into canonical, mark source historical or delete with approval)
  - docs that are verbose without adding context, or assert facts without the rationale/source a reader needs to act
   - missing canonical docs where evidence supports creation
   - extra files/dirs outside canonical + historical list → propose removal or reclassification
6. **Accuracy checks**:
   - broken links or unresolved `*.md` refs
   - stale or contradictory canonical docs
   - `AGENTS.md` references to docs that don't exist or were renamed (stale refs)
   - applicable canonical docs missing from `AGENTS.md`
   - orphan docs, excluding indexes and canonical entry points
   - invalid feature status or missing requirement trace
   - glossary/architecture/ADR conflicts
   - durable content stranded in historical docs that belongs in canonical
   - feature granularity drift: rows describing routes/UI elements/endpoints instead of user goals, or rows so coarse a single recipe covers unrelated journeys
  - feature map drift, one direction: recipe slugs absent from `features.md`, `active` rows with no recipe, recipes for `removed` rows, and a leftover provisional `features/README.md` to promote and delete
   - missing or inconsistent dates on PRDs, audits, hotfixes

Severity: High = broken/contradictory/invalid, Medium = missing/stale/orphan/non-canonical, Low = style or metadata. Cap Low at 5. Every finding needs specific evidence (quote or path:line). Drop findings without evidence.

## Full Mode

Use sub-agents only for `/docs full`, and only when the harness offers them; otherwise run the same inventory and checks serially in this session. Sub-agents must not ask questions; assume low-risk ambiguity and state it. Fix agents skip ambiguous writes.

## Handoff from `/verify`

When a feature's intent changed or its docs contradict fixed behaviour, scope `/docs` to that doc and reconcile it before the recipe is re-driven. Never add feature rows the recipe map proposed; features come from evidence, not from the verification skill.

## Reconciliation Flow

When structure doesn't match canonical:
1. **Consolidate** - merge durable facts from non-canonical docs into the matching canonical doc. Preserve source records as historical or delete with explicit per-file approval.
2. **Canonicalize** - propose creating missing canonical docs only when evidence exists. Propose renaming alias files to canonical names with per-file approval.
3. **Sync** - update `AGENTS.md` to reference current canonical docs; remove stale refs to renamed/deleted docs; add refs for newly created canonical docs.
4. **Prune** - propose removal of orphan/extra files only with explicit approval. Never auto-delete.

## Fix Rules

- Ask before edits. End reports with: `Apply fixes now? (recommended: yes for High only after reviewing actions; no for broad doc restructuring) [y/N]`.
- Any doc written or edited follows Doc Style: concise, self-sufficient, sourced.
- Before full-mode fixes, show exact file/action plan.
- Fix only approved actions.
- On conflicting facts, flag High instead of guessing.
- Never delete docs unless explicitly approved.

## Todo handoff

Findings declined or deferred on user request: append to root `todo.txt` in `/todo-next` entry format - one line per finding naming doc path + fix, indented evidence only when needed to act. Do not duplicate existing items.

## Output

```markdown
# Doc Reconciliation
Mode: {quick|full} | Scope: {scope|docs/}
Docs: {count} | Categories: {list}

## Summary
High: {n} | Medium: {n} | Low: {n}

## Structure Match
Canonical present: {list} | Missing: {list} | Non-canonical: {list} | Historical: {list}

## Findings
### High: {title}
- Doc: {path:line}
- Evidence: {quote}
- Fix: {action}

## Doc Map
| ID | Path | Type | Status | Refs Out | Refs In |
|----|------|------|--------|----------|---------|

## Actions
- [ ] ...

## Status
{NEEDS ATTENTION | MINOR | HEALTHY}
```