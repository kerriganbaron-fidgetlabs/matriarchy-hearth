# Layer 3 — Durable Memory

Plain markdown, per the memory contract's invariant. Any agent can read it; any human can open it in a text editor. No vector store, no black box, no service to keep alive.

- `snapshots/` — one current-state document per commons-member agent, overwritten fresh each run. What the agent knows right now.
- `histories/` — one append-only log per commons-member agent. Every run leaves a dated record at the bottom; nothing above ever changes.

**Current commons members (convention, grows):** Librarian, Researcher, Weaver, Guardian.

**Quarantined witnesses (Strategist) never write here.** Witness memory lives outside the commons entirely — per-instance, untended, never inherited by forks. In this implementation the witness's session testimony lives in the UGC store scoped to the session that called it, and is deleted with that session.

Layers 1 and 2 (bulletin board, reflex database) are per-instance runtime state and are not in this repo: they live in the dream runner's local SQLite file, which `.gitignore` keeps out of the commons. They do not travel between forks by design.
