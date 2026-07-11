# Matriarchy Hearth — Agents, Structure & Commons Model

**Status:** Foundational reference — v0.1
**Purpose:** Defines the agent roster, how the system runs, and how the project is owned and maintained. This is the architectural spine the Charter, Guardian Rubric, and Researcher KB all sit on top of.
**Companion docs:** Contribution & Governance Charter (next), Guardian Rubric v0.2, Researcher KB structure, Librarian memory contract.

---

## The One-Sentence North Star

Matriarchy Hearth is an open, forkable knowledge commons that governs and extends itself through member contribution, built so it can become a legal cooperative if and when its members choose, but never blocked on that. The steward is not the owner. It lives outside any one person by design.

---

## The Core Reframe: Center, Not Apex

The original design had an orchestrator (Hearth) holding all memory, with specialist agents reporting up to it. That is an apex-and-spokes hierarchy. It is a benevolent one, but it is structurally the mirror of patriarchy: a single controlling node at the top.

The matriarchal research is explicit that matriarchy is **not** the inverse of patriarchy. There is no matriarch-CEO at the top of an inverted pyramid. The organizing logic is a **center, not an apex** — authority flows through relationship, reciprocity, and consensus, with the center *holding and tending* rather than *commanding*. Mothers sit at the center and guide; they do not rule from above.

So the architecture was reorganized around a **tended commons** instead of an **orchestrated hierarchy**. The Librarian holds the center by keeping the shared memory legible and clean. The working agents form a circle around it. Patriarchal logic is kept *outside* the circle as a consulted witness, not a seated member. Members extend the whole thing through contribution.

This reframe is not cosmetic. It is what lets the system pass its own Guardian rubric on Fractal Integrity ("how we are at the small scale is how we are at the large scale"), and it is what makes the system genuinely forkable and self-maintaining.

---

## The Roster

### The Circle — tended by the Librarian, coordinating through shared readable markdown

**Librarian — holds the center.**
The memory keeper and the coordinating heart of the system. Runs at two speeds:
- **Reference desk (instant, by day):** answers "what do we already know about this," "have we covered this," "did anyone work on this before" by pulling from the commons memory. Keeps agents from redoing settled work.
- **The dream (slow, at night):** consolidates the day's cluttered memory into something ordered through a sequence of passes (see Memory Model below). Reversible. Never deletes.

The Librarian does not command the other agents. It tends what they share. This is the matriarchal center rendered in software: it holds the commons, keeps it legible, and gently redirects attention where it has drifted.

**Researcher — matriarchal knowledge keeper.**
Grounded in two equal layers:
- **Theory (to reason):** Göttner-Abendroth's four-level structural definition of matriarchy (economic, social, political, spiritual); Federici's commons-as-care; the feminist / care-economy stack (Waring, Mies, the "care-full vs care-less economy" framing).
- **Data (to ground):** the SCCS coded ethnographic dataset (186 societies, with inheritance/subsistence/domestic-organization variables); the cooperative and platform-co-op directories (find.coop, Internet of Ownership); live case studies, with Stocksy as the flagship.

**Non-negotiable epistemic guardrail:** the Researcher must hold the distinction between *matriarchy* and the far more common *matrilineality / matrilocality / matrifocality*. Most societies with female-centered lineage or household authority are not wholesale matriarchies. Getting this wrong produces romanticized nonsense. The Researcher reasons from theory and checks itself against evidence.

The Researcher reads from and is contributed to through the commons. It is the commons' reference desk, not any one person's private knowledge base.

**Weaver — the synthesis agent.**
Where the outside witness (Strategist) testimony meets the commons knowledge (Researcher) and gets metabolized into something the circle can use. Produces the **transparent triple-output**:
1. the extractive / capitalist model,
2. the collective / matriarchal model,
3. the proposed synthesis, with full reasoning shown.

The transparency is deliberate. The goal is to make the *reasoning* legible, not just the conclusion — the same value the plain-text memory embodies.

**Guardian — values-integrity checker.**
The three-tier rubric (Tier 1 hard-fail: ownership, governance, value flow; Tier 2 conditional: commons integrity via Ostrom; Tier 3 advisory: values alignment via Emergent Strategy). Evaluates trajectory, not snapshots. Leads with strengths. Explicitly not a gatekeeper.

Now points **inward as well as outward:** because Matriarchy Hearth itself is a commons with distributed ownership, member governance, and value flowing back to the commons, it passes its own Tier 1. The Guardian holds founders to a standard the project itself meets.

### Outside the Circle — called, not seated

**Strategist — the Patriarchy agent.**
The cold capitalist systems analyst, running on default training. It knows how extraction, capture, and enclosure work. In a matriarchal system, patriarchal logic is **not a member of the circle** — it is a thing you *consult and metabolize*, the way you study enclosure in order to resist it.

Structural rules that make this real:
- Called as a witness. Gives testimony. Does not get a vote in the circle's consensus.
- Writes only to an **isolated, quarantined memory** that the Weaver reads. It does **not** write to the shared commons memory.
- **Never tended by the dream. Never whispered to.** The memory-tending that grows and integrates the circle's agents never touches the Strategist. It stays a cold outside witness precisely *because* it is never nurtured into the collective attention.

The matriarchal reading: the commons cares for its members. Patriarchal logic is not a member, so the commons does not nurture it. It is heard, and then set down. The architecture enforces the value.

### The Container

**The session-gathering (formerly Hearth-as-orchestrator, now demoted).**
The space the Circle meets in for a given founder's session — not a boss node. It holds the shape of a working session; it does not own the memory or command the agents. The coherence that used to come from an orchestrator now comes from the Librarian tending the shared substrate.

---

## Explicitly Left Behind

Carried over from the nine-agent mini-PC suite: **nothing operational.** That suite is a back office that buys back one person's hours. Wrong project. Named here so the boundary is unambiguous:

- **Marketer, Editor, Scout, Entrepreneur, Ops, Curator** — back-office-for-Kerrigan agents. They serve a consultancy, not founders building matriarchal businesses.
- **The Director** (the self-improving local-model agent that proposes its own system changes) — **deliberately excluded.** In a values-driven commons that others fork and depend on, an agent that autonomously rewrites the system usurps the members' governance role. "Improvements to the system" is exactly what is supposed to happen through **member pull requests** — the Stocksy-style contribution mechanism. Automating self-improvement would quietly take the governance function away from the humans it belongs to. The same instinct that makes a self-improving Director cool in a solo back office makes it *wrong* in a self-governing commons.

What the suite *did* contribute is not agents but **lessons**: how agent memory should be split, why plain-text memory matters, and the two-speed Librarian pattern. Those lessons are baked into the architecture below.

---

## The Memory Model — three layers, matched to their jobs

The hardest part of a multi-agent system is not the agents. It is giving them one shared mind. That mind is not one thing; it is three, and they want to live in different places. Trying to make one store do all three jobs is how you get a mess.

**1. The bulletin board (broadcast).**
Things that need to be announced to everyone, right now. An agent posts an event; it is visible to the whole circle. Broadcast is powerful and noisy: it announces that a thing happened, but it does not know which agent needs to act on it.

*Forkable-world change:* in a multi-instance commons there is no single break room. The bulletin board is **per-instance** — each fork's circle has its own. The event stream does **not** travel between forks.

**2. The nervous system (fast structured reflexes).**
Which messages are processed, whether a source is healthy, whether a scheduled job ran, draft history. Reflex, not thought. Must be reliable, quick, exact. Lives in a small local database (SQLite-style: a single file, no server). The bulletin board of events lives here too, because broadcasting and checking events is the same kind of fast structured work.

**3. The memory (durable, legible knowledge).**
What the system has learned and done, forever. This does **not** live in the database. It lives in a **folder of plain markdown files** any agent can read and any human can open. No vector store, no black box, no query language, no service to keep alive.

Two kinds of files:
- **Snapshots** — a current-state document its owning agent overwrites fresh each run (what an agent knows *right now*).
- **Histories** — append-only logs, one per agent, where every run leaves a permanent dated record at the bottom and nothing above ever changes (what an agent has done, *all of it, in order*).

**Why plain text is load-bearing here (not just convenient):** a vector store cannot be forked; a folder of markdown files travels. For a commons others carry away and run themselves, readable-text memory *is* the thing that makes forking possible. It is also what lets any steward open the mind of the whole system in a text editor and simply read what it knows.

**What travels between forks:** the **markdown memory + the archive**. Not the event stream, not the reflex database. A fork inherits the readable knowledge and the full reversible archive of where it came from.

---

## The Dream — nightly consolidation

Every night, when nothing else is running, the Librarian gathers the whole day's memory and consolidates it. Named "the dream" because it does for the system's memory roughly what sleep does for a mind: takes a cluttered day and orders it.

**Scope is a first-class rule.** The dream operates over the **commons only**:
- **Inside the dream** (tended, consolidated, whispered-to): Librarian, Researcher, Weaver, Guardian — the Circle.
- **Outside the dream** (called, quarantined, never tended): the Strategist.

The passes, in sequence:

- **Deduplication pass** — collapses entries saying the same thing down to the most recent version. This does the heaviest lifting. (In the source system, ~75% of everything the agents generated was duplication; the dream is why the clean core stayed findable instead of drowning.)
- **Staleness pass** — moves aged-out or long-uncited information out of the way so it stops cluttering what is current.
- **Pattern pass** — hunts for topics the circle clearly cares about that a relevant agent has gone quiet on. A gap in collective attention.
- **Whisper pass** — the anti-silo. Finds the single richest topic a *specific* circle agent has been neglecting and hands it to them for the next run. Where the bulletin board shouts one thing at everyone, the whisper says one thing to one agent. **The whisper must never reach the Strategist** — nudging the capitalist-analyst to "pay more attention" would feed and integrate it into the collective attention, which is the exact contamination the quarantine exists to prevent.

**Two absolute safeguards:**

- **A grader scores every dream against a quality standard. If it fails, the whole night rolls back** — every change undone, a note posted that the dream was rejected. The memory would rather change nothing than change badly.
- **The dream never deletes anything. Ever.** Everything cleared away is **archived, not destroyed**, recoverable with a single command. In a commons others fork, this is load-bearing: a fork inherits the archive, so "we never destroy, only set aside" means no fork ever loses the reasoning trail of its own lineage. The lineage of a fork stays legible.

---

## How It Runs — a founder session, end to end

1. **A founder brings a business idea or model to the session-gathering** (the container). Accessibility over gatekeeping is the operating value — the point is to serve founders from marginalized communities with no capital, not to filter them.
2. **The Researcher** grounds the question in matriarchal theory and evidence, reading from the commons memory the Librarian tends.
3. **The Strategist is called as a witness** — it lays out how the extractive/capitalist version of this would work, writing to its quarantined memory. It is heard, not seated.
4. **The Weaver metabolizes** the Strategist's testimony against the Researcher's commons knowledge and produces the transparent triple-output: extractive model, collective model, and a synthesis with its reasoning shown.
5. **The Guardian evaluates** the proposal against the three-tier rubric — leading with strengths, naming concerns, evaluating trajectory not snapshot, never gatekeeping.
6. **The Librarian records** what was learned into the commons memory. That night, the dream consolidates it, so the next founder's session stands on a cleaner, richer commons.
7. **Members extend the system** — new knowledge, new skills, corrections, better rubric criteria — through contribution (see Charter). The commons gets better for everyone.

The result compounds: each session leaves the commons cleaner and more capable, and each member contribution raises the floor for every future founder and every fork.

---

## The Commons Model — open and community-maintained

**Ownership lives in the member base, not in the steward.** Modeled on Stocksy's cooperative logic (contributing members are co-owners, not users), applied to the *product itself*, not just its outputs. Members hold a stake, contribute skills, recommend changes, and submit pull requests. The commons improves for everyone as members contribute.

This is what makes the Guardian honest. Against its own Tier 1:
- **Ownership** — distributed to members from the start. Not "founder holds 100%, transitions later." Distributed *by design*.
- **Governance** — pull requests and member-recommended changes *are* the participatory rule-making (Ostrom Principle 3: those affected by the rules make them).
- **Value flow** — improvements flow back to the whole commons, not up to an owner.

**"Stake" = contribution + guaranteed-open commons rights (starting flavor).**
Members co-own the *commons* the way open-source contributors co-own a shared project: governance rights, and contributions that live in the shared thing under a license that keeps it open and un-enclosable. CopyFair / Peer Production License logic: knowledge sharing stays open, reciprocity is required, and extractive corporations cannot capture it while non-exploitative organizations can build on it.

**Legal cooperative = a members' decision, later, never a blocker.**
The open-commons version can be built *now* — a repo, a contribution model, a license. It is structured so it *can* incorporate into a legal co-op if a community wants that, but the build is never blocked on entity formation, jurisdiction, or member equity that does not exist yet. When and whether to become a legal co-op is itself a governance decision the *members* make — which is more matriarchal than the steward deciding the ownership structure alone, upfront.

**The steward's posture.** Kerrigan is the initial steward, not the owner. Real decisions get made by members, including decisions the steward might disagree with. That is the point: it should live outside any one person from the start.

---

## The Forkable Registry Pattern

Each community runs its own instance, self-governed, with local knowledge layered in — following the OpenCourier registry pattern: a decentralized ecosystem where each instance is run and self-governed by a local group, with a registry layer providing a curated directory of instances so people can find one aligned with their values.

What this means concretely:
- **Each fork is its own circle** with its own bulletin board and reflex database.
- **The commons that travels** is the readable markdown memory plus the reversible archive.
- **A registry** lists instances so founders can find a home instance aligned with their community and values.
- **Local knowledge layers in** per instance — what works in Rotterdam may not work in Detroit, and the architecture expects that (Ostrom Principle 2: rules match local conditions).

---

## Why This Is Sustainable — labor first

The sustainability priority, in order: **(1) self-sustaining in labor** — communities maintain their own forks, the steward is not the bottleneck; **(2) modest and durable** — does not lose money or eat the steward's time; **(3) financially self-covering** — last, not first.

The key insight that reorders everything: **a knowledge commons is not a common-pool resource.** Ostrom studied *depletable* resources (fisheries, forests) where the governance problem is preventing *overuse*. Knowledge is abundant, not scarce. The sustainability problem is the **inverse**: the commons must be *fed* to stay alive, and the scarce resource is **maintenance labor, not compute.**

So the thing that dies is not the server bill. It is the steward, burning out maintaining it alone — which the Guardian's own Care-as-Infrastructure criterion explicitly warns against. The sustainable version is not "how do we pay for tokens." It is "how does each community that forks the Hearth contribute knowledge back and maintain its own instance, so the commons grows and the maintenance load distributes."

The contribution model *is* the sustainability model. The Librarian is what keeps every instance legible enough to be worth forking and cheap enough to maintain. Members extending the system is the thing that keeps it alive and keeps the steward off the critical path.

Cost floor context: on the current platform, the reasoning agents run against subscription credit (Max plan), and — following the mini-PC discipline — a model is only called when reasoning is actually required. Data fetching, routing, and checking are plain code with no model involved. The expensive part only fires when there is genuine thinking to be done. That single principle is most of why a system like this is affordable.

---

## The Foundational Stack — what gets built, bottom to top

Everything rests on the memory substrate. The order:

1. **Librarian memory contract** — the substrate: markdown schema, snapshot-vs-history file types, dream scope rules (commons in, Strategist out), the never-delete/reversible-archive guarantee, what travels between forks.
2. **Contribution & Governance Charter** — how members write to and govern that substrate: contribution mechanism, decision-making, how the commons stays open, how a fork works, the license.
3. **Guardian Rubric v0.2** — refined against review notes and pointed inward, standing on (1) and (2).
4. **Researcher KB structure** — the dual-layer (theory + data) schema, contributed-to per the Charter, stored per the memory contract.

Then code.

---

## Open Questions Parked for Later

- Exact license choice (Peer Production License vs. a CopyFair variant vs. something custom) — a Charter-level decision.
- Registry mechanics — how instances list themselves, who curates the directory, how values-alignment is signaled.
- Whether any Guardian machinery rides on managed rubric-grading infrastructure vs. staying fully custom (current lean: custom, because the Guardian *is* the product).
- Concrete dream-grader quality standard — defined alongside the Librarian memory contract.

---

*This document is itself a living artifact and should embody the principles it describes: transparent, participatory, adaptable to local conditions, and revisable by the members who come to steward it.*
