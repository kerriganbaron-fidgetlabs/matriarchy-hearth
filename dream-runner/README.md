# The Dream Runner

The Librarian's slow speed: nightly consolidation of the commons memory. Zero dependencies, OS-portable (CI runs it on Linux and Windows), and bound by the memory contract's invariants:

- **Scope.** The dream operates over the commons only. Anything matching a quarantined-witness marker is excluded before any pass runs, and no pass may target a witness. The whisper cannot reach the Strategist, structurally.
- **Never delete.** Everything cleared away moves to `commons/archive/<date>-dream/` with a manifest. Nothing is ever destroyed.
- **Graded, atomic.** A grader scores every dream (never-delete honored, file conservation, quarantine untouched, archive restorable). A failing dream rolls back in full.

## Commands

```
node src/cli.mjs plan                    # dry run, mutates nothing
node src/cli.mjs run                     # run the night
node src/cli.mjs restore <archive-dir>   # single-command recovery
```

## Passes (convention, extensible)

1. **Deduplication** — identical content or duplicate slugs collapse to the newest file; older copies archive.
2. **Staleness** — observation only until citation data exists from live use.
3. **Pattern** — reports strata coverage gaps (theory-heavy, pattern-light is the unusable-theory death).
4. **Whisper** — hands one under-attended topic to one commons-member agent. Never a witness.

Any new pass must respect dream scope and the two safeguards. Within those bounds, invent freely.

## Model-cost discipline

Every v1 pass is deterministic code. No model call runs in the dream tonight; the hook for model-assisted passes exists only where genuine reasoning would improve one (R7).
