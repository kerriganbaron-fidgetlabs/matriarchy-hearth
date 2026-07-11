# Matriarchy Hearth — Librarian Memory Contract

**Status:** First Draft — v0.1
**Purpose:** Defines the shared memory substrate every agent reads from and writes to, and the rules the Librarian follows in tending it. This is the foundation the Charter, Guardian Rubric, and Researcher KB all rest on. It is the floor.
**Companion docs:** Agents, Structure & Commons Model (v0.1); Contribution & Governance Charter (v0.1); Guardian Rubric v0.2; Researcher KB structure.

**Code basis:** The existing Fidget Labs Librarian (the nine-agent mini-PC suite) is the starting codebase. This contract adapts its proven patterns — the three-layer memory, the two-speed Librarian, the nightly dream, never-delete — to a *forkable, community-governed commons* rather than a solo back office. Where this contract and the existing code disagree, this contract wins, because the requirements changed: what was one person's private memory is now a commons others carry away and run.

---

## A Note on What This Contract Does and Does Not Do

This contract is written to **avoid caging a system that will grow.** The roster is six agents today and will not stay six. Responsibilities will expand. New passes, new file types, new agents, and new coordination needs are expected and welcome.

So the contract draws a hard line between two kinds of rule:

- **Invariants** — the small set of things that must never break, because breaking them either stops forks from being interoperable or lets the values leak. These are stated firmly and are not casually revisable.
- **Conventions** — everything else: the current agent list, the current pass list, the current file taxonomy. These are the *starting* shape. Members extend them freely through the Charter's contribution process, without touching the contract.

**The rule that keeps this uncaged:** memory rules attach to a **role**, not to a named agent. The contract defines two roles — *commons member* and *quarantined witness*. Add an agent later and you simply declare which role it holds; it inherits the correct memory behavior automatically. Six agents or sixteen, this contract does not change.

When in doubt, prefer leaving something as convention. It is easier to harden a convention into an invariant later than to loosen an invariant that turned out to be a cage.

---

## The Two Roles

Every agent that touches memory holds exactly one of two roles. The role determines its memory rights. The role, not the agent's name, is what the rules reference.

**Commons member.**
An agent whose knowledge belongs in the shared commons. It reads the commons freely. It writes to the commons. It is tended by the dream — deduplicated, kept current, and whispered to. Its knowledge compounds with the rest of the circle's.

*Current commons members:* Librarian, Researcher, Weaver, Guardian. *(Convention — the list grows.)*

**Quarantined witness.**
An agent whose output is *consulted* but must not be *integrated* into the commons. It is called, gives testimony, and its output flows to a specific reader (currently the Weaver) through an isolated memory space. It is **never** tended by the dream — never deduplicated into the commons, never whispered to, never nurtured into the collective attention. It stays a cold outside witness by design.

*Current quarantined witnesses:* Strategist (the Patriarchy agent). *(Convention — but adding one is a values decision, not a convenience. See below.)*

**Invariant — the quarantine boundary is absolute.**
A quarantined witness's memory never enters the commons, and the dream never touches it. This is not a performance rule; it is the value rendered in architecture. The commons cares for its members; patriarchal logic is not a member, so the commons does not nurture it. Whichever agents hold each role may change through governance, but *the boundary between the roles never softens.*

**On adding new witnesses.** Declaring an agent a quarantined witness rather than a commons member is a governance decision (per the Charter), because it is a statement that the agent's knowledge is something to metabolize, not something to become. The contract makes the mechanism available; it does not decide which future agents are witnesses. That belongs to the members.

---

## The Three Layers

The shared mind is not one thing. It is three, each matched to a different job. Trying to make one store do all three is how the memory becomes a mess. This split is the decision the whole system rests on.

### Layer 1 — The bulletin board (broadcast)

Events that need announcing to the whole circle, now. An agent posts an event; every agent can see it. Broadcast is powerful and noisy: it says *a thing happened*, not *which agent should act on it*.

- **Invariant:** the bulletin board is **per-instance**. In a multi-fork world there is no single break room. Each fork's circle has its own event stream, and **the event stream does not travel between forks.**
- **Convention:** what counts as a broadcast-worthy event, and the event schema, are extensible. New agents will post new kinds of events.

### Layer 2 — The nervous system (fast structured reflexes)

Operational facts the system checks constantly: which messages are processed, whether a source is healthy, whether a scheduled job ran, draft history. Reflex, not thought. Must be reliable, quick, exact.

- **Invariant:** this layer lives in a **small local database** (SQLite-style: a single file, no server). It stays local and it stays simple. The mini-PC discipline holds — no external queue, no cloud database required to run an instance. This is what keeps a fork cheap enough to stand up.
- **Invariant:** the reflex database is **per-instance** and **does not travel between forks.** A fork starts its own reflexes fresh.
- **Convention:** the tables, the event categories, and what reflexes get tracked are all extensible. The bulletin board's event log lives here too (broadcasting and checking events is the same kind of fast structured work), but that is an implementation convenience, not a rule.

### Layer 3 — The memory (durable, legible knowledge)

What the system has learned and done, kept. This is the layer that accumulates into knowledge over time.

- **Invariant — plain text.** Durable memory is a **folder of plain markdown files** any agent can read and any human can open. No vector store, no black box, no query language, no service to keep alive as a *requirement* for the memory to function.

  *Why this is an invariant and not a preference:* a vector store cannot be forked; a folder of markdown files travels. For a commons others carry away and run themselves, readable-text memory **is** the thing that makes forking possible. It is also what lets any steward open the mind of the whole system in a text editor and read what it knows. This is load-bearing for both forkability and legibility, which is why it is not casually revisable.

  *What this does not forbid:* an instance may build indexes, caches, embeddings, or search layers *on top of* the markdown for speed, as long as the markdown remains the source of truth and the system still works if the index is thrown away. Optimize freely above the substrate; never replace the substrate.

- **Invariant — what travels between forks is Layer 3 plus the archive.** The markdown memory and the reversible archive (below) are the commons that a fork inherits. Not the event stream, not the reflex database. A fork inherits the readable knowledge and the full lineage of where it came from.

---

## File Kinds

Durable memory is organized by two *kinds* of file. The kinds are invariant; the specific files are convention and grow with the agents.

**Snapshots.** A current-state document its owning agent overwrites fresh each run: what an agent knows *right now*. Prior state is not preserved in the snapshot itself (it is preserved in the archive — nothing is ever truly lost).

**Histories.** Append-only logs, one per agent, where every run leaves a permanent dated record at the bottom and **nothing above ever changes**: what an agent has done, all of it, in order.

- **Invariant:** histories are append-only. Existing history entries are never edited in place. (Consolidation happens through the dream, which archives-and-supersedes rather than editing — see below.)
- **Convention:** which agents keep which snapshots and histories, the naming, the internal structure of an entry, and any additional file kinds a future agent needs, are all extensible. A new agent brings its own snapshot and history without any change to this contract.

**A light provenance convention (recommended, not mandated).** Because knowledge in the commons will eventually be contributed by many members and carried across forks, entries benefit from carrying their origin: which agent or member produced it, when, and — for knowledge sources — whether the source concerns a true matriarchy or a matrilineal/matrilocal/matrifocal society (the Researcher's core distinction). This is convention now; the Researcher KB doc may harden parts of it into a requirement for knowledge entries specifically.

---

## The Librarian's Two Speeds

The Librarian holds the center. It does not command the other agents; it tends what they share. It runs at two speeds.

**Reference desk (instant, by day).**
Answers, on the spot, from the commons memory: what do we already know about this, have we covered this, did anyone work on this before. This keeps agents from redoing settled work — before an agent starts something, the memory can tell it whether the work is already done.

- **Invariant:** the reference desk reads the commons only. It never surfaces quarantined-witness memory as if it were commons knowledge.
- **Convention:** how it answers, what it indexes for speed, and how agents query it are all extensible.

**The dream (slow, at night).**
Nightly consolidation of the day's cluttered memory into something ordered. Covered in its own section.

---

## The Dream — Nightly Consolidation

Every night, when nothing else is running, the Librarian gathers the day's memory and consolidates it. Named "the dream" because it does for the system's memory roughly what sleep does for a mind: takes a cluttered day and orders it.

### Scope — an invariant

**The dream operates over the commons only.**
- **Inside the dream** (tended, consolidated, whispered-to): every agent holding the *commons member* role.
- **Outside the dream** (never touched): every agent holding the *quarantined witness* role.

This is the same quarantine boundary stated once more where it bites hardest. The dream is the mechanism that grows and integrates the circle's shared attention. It must never reach a quarantined witness, because nurturing patriarchal logic into the collective attention is the exact contamination the quarantine exists to prevent. Scope is not a tuning parameter. It is the value.

### The passes — convention, extensible

The dream runs a sequence of passes, each doing a specific kind of tidying. **The current passes are the starting set; members will add more.** The contract does not fix the list.

Current passes:
- **Deduplication** — collapses entries saying the same thing down to the most recent version. Does the heaviest lifting. (In the source system, ~75% of what the agents generated was duplication; the dream is why the clean core stayed findable instead of drowning.)
- **Staleness** — moves aged-out or long-uncited information out of the way so it stops cluttering what is current.
- **Pattern** — hunts for topics the circle clearly cares about that a relevant agent has gone quiet on. A gap in collective attention.
- **Whisper** — the anti-silo. Finds the single richest topic a *specific* commons-member agent has been neglecting and hands it to them for the next run. Where the bulletin board shouts one thing at everyone, the whisper says one thing to one agent.
  - **Invariant within the convention:** the whisper obeys dream scope. It reaches commons members only and **never** a quarantined witness. Nudging the Strategist to "pay more attention" would feed it into the collective attention — the contamination the quarantine forbids. A future author adding passes inherits this: *no pass may target a quarantined witness.*

**Rule for adding passes (the meta-invariant):** any new pass must (a) respect dream scope — commons only, never a witness — and (b) obey the two safeguards below. Within those bounds, invent freely.

### The two safeguards — invariants

**The grader and rollback.** A grader scores every dream against a quality standard. If the dream fails, **the whole night rolls back** — every change undone, a note posted that the dream was rejected. The memory would rather change nothing than change badly.
- *Invariant:* every dream is graded, and a failing dream rolls back atomically. All-or-nothing; no half-applied night.
- *Convention:* the concrete quality standard the grader uses is developed alongside this contract and is tunable. (Parked open question — see below.)

**Never delete.** The dream **never deletes anything. Ever.** Everything it clears away is **archived, not destroyed**, and recoverable with a single command.
- *Invariant, and one of the most load-bearing in the whole system:* consolidation supersedes-and-archives; it never erases. In a commons others fork, a fork inherits the archive — so "we never destroy, only set aside" means no fork ever loses the reasoning trail of its own lineage. The lineage of a fork stays legible. A memory system that can permanently erase its own contents on an automated schedule while unattended is one bad night away from catastrophe. This one cannot.

---

## The Reversible Archive

The archive is where everything the dream sets aside goes. It is not a graveyard; it is a reversible holding space.

- **Invariant:** archived content is recoverable. Nothing leaves the system; it only moves aside.
- **Invariant:** the archive **travels between forks** alongside the markdown memory. It is part of what a fork inherits, because it is the fork's lineage.
- **Convention:** the archive's internal structure, retention organization, and recovery ergonomics are extensible.

---

## What Travels Between Forks — Stated Once, Plainly

Because this is the rule most easily gotten wrong, it is collected here in one place.

**Travels (the commons a fork inherits):**
- Layer 3 durable markdown memory (commons members' snapshots and histories).
- The reversible archive (the lineage).

**Does not travel (each fork starts these fresh):**
- Layer 1 bulletin board / event stream.
- Layer 2 reflex database.
- Any quarantined-witness memory. A witness is consulted per-instance; its quarantined testimony is not part of the inheritable commons.

A fork is its own circle: its own bulletin board, its own reflexes, its own witness sessions — inheriting the readable knowledge and full archive of where it came from, and layering its own local knowledge on top (Ostrom Principle 2: rules match local conditions).

---

## Model-Cost Discipline (carried from the source system)

Not a memory rule, but it shapes memory access, so it is stated. A model is called only when reasoning is actually required. Data fetching, routing, checking, and moving files are plain code with no model involved. The reference desk's lookups, the dream's file operations, and the reflex layer are mostly deterministic code; the model fires only where there is genuine thinking to be done. This is most of why an instance is affordable to run, and it is what keeps a fork cheap enough that a small community can maintain one.

---

## How This Contract Serves the Layers Above It

- **The Charter** writes to and governs this substrate. Its four contribution surfaces (code, knowledge, forums, propagation) all ultimately land as changes to the commons memory or the code that tends it. The Charter's never-delete and forkability commitments are *this contract's* invariants, referenced from above.
- **The Guardian Rubric** is evaluated by an agent holding the commons-member role, reading commons memory. Its inward-pointing fractal-integrity check is satisfied partly *here*: a memory that never deletes, stays legible, and distributes to forks is itself a small enactment of the values.
- **The Researcher KB** is stored as Layer 3 markdown under this contract, contributed to per the Charter, and may harden the provenance convention into a requirement for knowledge entries (the matriarchy/matriliny label).

---

## Open Questions Parked for Later

- **The dream-grader quality standard.** The concrete rubric the grader scores each night against. Developed alongside this contract; deliberately not fixed here.
- **Whisper and pattern tuning.** In the source system's first 25 nights, staleness and pattern passes never fired — the conditions had not arrived. Real thresholds for a multi-member, multi-fork commons are an empirical question, tuned in use.
- **Concurrency across contributors.** The source system had one writer (the suite) on one box. A commons with many members contributing may need a defined merge/write discipline for the markdown layer. Likely resolved with the Charter's contribution mechanics and ordinary version control, but named here so it is not forgotten.
- **Registry-level memory.** Whether the cross-fork registry (from the structure doc) holds any memory of its own, or is purely a directory. Leaning purely a directory; parked.

---

*This contract is a living document and should embody the principles it describes: legible, durable, reversible, and forkable. It fixes only what must be fixed and leaves the rest open, so the system can grow in agents and responsibilities without a rewrite. Until the Handoff it is stewarded; after it, the invariants belong to the membership to revise — carefully, because forks depend on them.*
