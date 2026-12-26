---
name: change
description: Default day-to-day loop for small refactors, bug fixes, feature slices, and new features. Use for any normal code change; escalate only when blocked.
---

# Change

One loop. Size it to the task. Escalate only when blocked.

## Loop

1. **Read the path end to end** (entry point to effect). Before editing:
   - fix: reproduce, or name the broken state and the expected state
   - refactor: name the invariant that must hold
   - feature or slice: name the capability, its entry point, and where it lives
2. **Smallest change at the highest level that holds.** Delete the old path; no second way. No speculative abstraction, no `shared` module with one consumer. Update durable facts in the same change: glossary term for a new term, `docs/features.md` row when a user-facing capability changes.
3. **Prove it.** Run the repo's check command (tests, lint, build). User-facing change: drive the feature's existing recipe, or the real path (command, browser, curl), and observe expected state plus side effects. Meaningful logic gets a failing test first; a user-facing fix is not done until the recipe re-drives clean.
4. **Commit.** One cause per commit. Docs, commit text, and comments follow `/unslop`.

## By task

- **Bug fix** - steps 1-4; if the cause is not obvious or the first fix fails, `/rootcause`.
- **Small refactor** - invariant first, tests prove behaviour unchanged, no feature change.
- **Feature slice** - extend the owning slice; keep imports one way; extend the recipe if a user step was added.
- **New feature** - full loop; row in `docs/features.md`; recipe if the repo has a verify skill.

## Escalate

| Trigger | Skill |
|---|---|
| Cause unknown or first fix failed | `/rootcause` |
| Friction is structural, or same area twice | `/improve-code` |
| Same mistake repeated by a session | `/correct` |
| Cannot prove behaviour live, or building a harness | `/verify` |
| Docs contradict code, or docs audit | `/docs` |

Never rewrite a recipe or test to match broken behaviour.
