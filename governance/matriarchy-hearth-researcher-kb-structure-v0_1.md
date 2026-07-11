# Matriarchy Hearth — Researcher Knowledge Base: Structure & Schema

**Status:** First Draft — v0.1
**Purpose:** Defines how the Researcher's knowledge is structured, classified, connected, seeded, and grown — so it is a *deep* source for building matriarchal businesses, not a warehouse of sources. This is the capstone of the foundational stack. Three earlier docs deferred content into this one: the Charter's knowledge-vetting standard, the memory contract's provenance/label requirement, and the rubric's reliance on the matriarchy/matriliny distinction. They are resolved here.
**Companion docs:** Agents, Structure & Commons Model (v0.1); Contribution & Governance Charter (v0.1); Librarian memory contract (v0.1); Guardian Rubric (v0.2).

**Deliberately infrastructure-free.** This document specifies *structure and schema* — what the knowledge is, how it is classified, and how it connects. It does not choose a database, a file format, a vector store, or an ingestion pipeline. It sits as Layer 3 markdown under the Librarian memory contract; *how* that is stored and indexed is an implementation choice made later, above this schema, never in place of it.

---

## The Three Deaths This Schema Is Built to Survive

A knowledge base usually dies one of three deaths. Every design decision below prevents one of them.

1. **Romanticization drift.** Contributors lovingly add sources about matrilineal societies framed as matriarchies until the ground-truth rots into the romanticized nonsense the Researcher's guardrail exists to prevent. *Prevented by the Classification Layer* — every entry carries a required epistemic status, not an optional tag.
2. **The warehouse.** Knowledge accumulates but nothing connects; 400 sources that never tell the Weaver "these three demonstrate the same pattern." A deep source is a *connected* source, not a big one. *Prevented by the Relational Layer* — the KB is a graph, not a list.
3. **Unusable theory.** The KB holds beautiful theory that no founder can act on. An academic library, not a business tool. *Prevented by the Translation Layer* — every principle ladders down to an evaluable business question that maps to the Guardian rubric.

---

## The Core Architecture: Four Strata, Linked Vertically

The KB is organized not by *topic* but by **stratum of abstraction** — the altitude a piece of knowledge flies at. Four strata. What makes the KB *deep* rather than *wide* is that every entry links vertically across them: a pattern carries its theory and its evidence with it.

### Stratum 1 — Foundational Theory (to reason *from*)
The *why*. The structural definitions and philosophy of matriarchy and the commons.
- Göttner-Abendroth's four-level structural definition (economic, social, political, spiritual/cultural).
- Federici's commons-as-care and the enclosure critique.
- The feminist / care-economy stack (Waring, Mies, Goodwin's "core economy," the care-full vs. care-less framing).

### Stratum 2 — Bridging Frameworks (to translate *with*)
The *how-it-generalizes*. The connective tissue between ancient/indigenous structures and how one builds now. This stratum is what lets four-level theory become a modern business pattern.
- Gift & reciprocity theory (Mauss's *The Gift*, generalized reciprocity, total prestation).
- Mutual aid (Kropotkin) as the cooperation-over-competition foundation.
- Ostrom's Eight Design Principles (and the Mozilla / Ada Lovelace / SustainOSS translations to digital/data commons).
- ICA Seven Cooperative Principles.
- CopyFair / Peer Production License logic (open, reciprocal, capture-resistant).

### Stratum 3 — Living Evidence (to ground *in*)
The *proof it's real*. The empirical record — societies and organizations that actually did or do this.
- The coded ethnographic record (SCCS: 186 societies with inheritance/subsistence/domestic-organization variables) — for grounding claims about how non-patriarchal economic structures actually functioned.
- The ethnographic societies: Minangkabau, Mosuo, Khasi, Haudenosaunee, Bribri — the living matriarchies and matrilineal societies, *correctly distinguished*.
- The modern cooperative record: Stocksy (flagship), find.coop, the Internet of Ownership directory, the platform-co-op corpus.

### Stratum 4 — Applied Patterns (to build *with*)
The *what-a-founder-actually-does*. Extracted, reusable, named business patterns. This is the stratum the Weaver reaches for first and the Guardian's criteria map onto directly.
- e.g., "use-rights not ownership," "wealth-leveling by circulation," "patronage dividend," "delegate who carries but does not decide," "affinity group / siblings-by-choice membership," "visiting-guest contributor (in the circle vs. consulted witness)."
- Each pattern is a distilled, buildable move — the thing a founder session can actually apply.

### The vertical link is the whole point
Strata are not silos. **Every entry links up and down.** A Stratum 4 pattern names its Stratum 1–2 grounding and its Stratum 3 proof:

> **Pattern (S4):** "Delegate who carries but does not decide" — a representative communicates the group's decision outward but holds no independent authority to make it.
> **Grounded in (S1):** Göttner-Abendroth, political level — consensus by councils; speakers move between clan and regional council but "do not make decisions themselves."
> **Proven by (S3):** Haudenosaunee council structure; the Mosuo/Khasi delegate role.
> **Bridged by (S2):** Ostrom Principle 3 (those affected by the rules make them).
> **Living echo:** Matriarchy Hearth's own Charter — "no steward veto; speakers communicate the clan's decision."

When a founder brings a governance question, the Weaver pulls the *pattern* — and the pattern arrives carrying its theory, its evidence, and its modern precedent. That is a deep source. A warehouse hands you a document; a deep source hands you a pattern that explains and proves itself.

---

## The Classification Layer (Required — the Anti-Romanticization Core)

This is the layer the Charter's vetting standard and the memory contract's provenance requirement both pointed to. **Every entry carries a required classification. It is not optional metadata; an entry without it is not admissible.**

### The Matriarchy Status field (required, controlled vocabulary)

The Researcher's non-negotiable epistemic guardrail — *matriarchy* is not *matrilineality / matrilocality / matrifocality* — is enforced here as a required field with a fixed vocabulary. Every entry concerning a society or organization is classified as exactly one of:

- **`true-matriarchy`** — meets Göttner-Abendroth's four-level structural test (economic reciprocity/gift-circulation; social matrilineal-horizontal clan; political consensus-by-council; spiritual/cultural sacred-maternal). The strictest category. Applied sparingly and defensibly.
- **`matrilineal`** — descent/inheritance through the female line, but not a wholesale four-level matriarchy.
- **`matrilocal`** — residence pattern centering the mother's household, absent full matriarchy.
- **`matrifocal`** — mother-centered household authority, absent full matriarchy. (Note: even the Maternal Gift Economy literature states plainly that "matrifocal societies were not matriarchal." The guardrail holds inside sympathetic sources, not just hostile ones.)
- **`matriarchal-structure-modern`** — a contemporary organization (co-op, commons, platform) that embodies matriarchal *structural values* (distributed ownership, consensus, value-circulation, care-as-infrastructure) without claiming to be an anthropological matriarchy. Stocksy lives here.
- **`theory`** — a conceptual/philosophical source, not a society or org (Federici, Mauss, Ostrom, Kropotkin).
- **`contested`** — scholars genuinely disagree on classification. The disagreement itself is recorded, not resolved by fiat.

**The acceptance rule (the vetting standard, in full):**
- A source about a `matrilineal` / `matrilocal` / `matrifocal` society **must be labeled as such** and **must not be presented as matriarchy.** Mislabeling is the capture-by-dilution failure; the classification field is the gate that catches it.
- Promotion to `true-matriarchy` requires meeting the four-level test on the evidence, not enthusiasm. When in doubt, classify down (to `matrilineal`/`contested`), never up.
- `contested` is a legitimate, honorable answer. A KB that can hold genuine scholarly disagreement is more trustworthy than one that forces false certainty.

### Other required classification fields

- **Stratum** — which of the four (1–4). An entry may be primarily one stratum; its links reach the others.
- **Four-Level Tags** (where applicable) — which of Göttner-Abendroth's levels the entry speaks to (economic / social / political / spiritual-cultural). This is what lets the KB answer "show me everything about matriarchal *economic* structure" across all strata at once.
- **Provenance** — origin of the entry: which agent or member produced it, when, and the underlying source. (Fulfills the memory contract's provenance convention, hardened here into a requirement for knowledge entries specifically.)
- **Confidence / Evidence strength** — how well-supported the claim is (e.g., primary ethnography vs. secondary synthesis vs. contested interpretation). The Weaver and Guardian weight by this.

---

## The Relational Layer (the Anti-Warehouse Core)

The KB is a **graph**, not a list. Depth comes from connection. The schema defines a small set of relationship kinds an entry can hold to other entries:

- **`grounds` / `grounded-in`** — vertical link between a pattern (S4) and its theory (S1–2). The load-bearing relationship.
- **`proves` / `proven-by`** — vertical link between a claim and its living evidence (S3).
- **`adapts`** — a modern org (S3 `matriarchal-structure-modern`) adapts an ancient pattern (S4) to contemporary conditions.
- **`contrasts-with`** — an extractive/patriarchal counter-pattern (useful to the Weaver's triple-output: the extractive model needs its own reference points).
- **`tension-with`** — two matriarchal principles that can pull against each other in practice (e.g., "accessibility" vs. "anti-capture"). Recording tensions is a *feature* — it is how the KB stays honest about hard tradeoffs rather than pretending the values never conflict.
- **`supersedes` / `refines`** — a newer entry updates an older understanding (works with the memory contract's never-delete: the old entry is archived, the link records why it was refined).

**Why `tension-with` matters specifically.** A shallow KB presents matriarchal values as a frictionless list. A deep one knows that accessibility-over-gatekeeping and protection-from-capture are in genuine tension (the exact tension the Charter's two-doors design resolves). When the Weaver faces a founder's real tradeoff, the KB should hand it the *tension*, not a false harmony. This is what makes the source usable on hard problems instead of only easy ones.

---

## The Translation Layer (the Anti-Unusable-Theory Core)

Every Stratum 1–2 principle must ladder down to a **Stratum 4 evaluable business question** that maps to the Guardian rubric. This is the layer that makes the KB a *building tool*, not a reading list. The pattern of the ladder:

> **Theory (S1):** Göttner-Abendroth, economic level — "no private property; usage rights on the land; parcels worked communally; wealth leveled by circulation of gifts."
> **Bridge (S2):** Ostrom — commons as use-rights under collective governance; Mauss — circulation creates the bond.
> **Business question (S4):** "Does your model grant *use-rights* to those who create value, or extract *ownership* to those who hold capital? Does surplus *circulate* back, or *concentrate* upward?"
> **Maps to:** Guardian Tier 1.1 (Ownership) and 1.3 (Value Flow).

Every foundational principle in the KB owes this ladder. A theory entry without a translation link is incomplete — it is knowledge the Researcher can recite but the Weaver cannot use. The translation layer is the contract between "what we know" and "what a founder does with it."

---

## The Initial Seed Set (the Baseline the Commons Grows From)

The foundation ships with a defensible baseline across all four strata. This is the "solid core" the Charter's foundation-first sequence requires *before* knowledge contribution opens. It is deliberately small, correct, and deep rather than large and shallow.

**Stratum 1 — Foundational Theory:**
- Göttner-Abendroth, *Matriarchal Societies* (2013) — the four-level structural definition. The spine.
- Federici, *Caliban and the Witch* / *Re-enchanting the World* — enclosure and commons-as-care.
- Waring, *If Women Counted*; Mies; Goodwin's "core economy" — the care-economy stack.

**Stratum 2 — Bridging Frameworks:**
- Mauss, *The Gift* — reciprocity, total prestation, circulation-as-bond.
- Kropotkin, *Mutual Aid* — cooperation as an evolutionary/social foundation.
- Ostrom, *Governing the Commons* + the Mozilla/Ada Lovelace/SustainOSS digital-commons translations.
- ICA Seven Cooperative Principles.
- CopyFair / Peer Production License.

**Stratum 3 — Living Evidence:**
- SCCS coded dataset (186 societies) — the empirical backbone.
- Ethnographic societies, each correctly classified: Minangkabau (`matrilineal`, uses "matriarchaat" for economic-not-political meaning — a *teaching example* of the distinction), Mosuo, Khasi, Haudenosaunee, Bribri.
- Modern cooperatives: Stocksy (`matriarchal-structure-modern`, flagship), find.coop, Internet of Ownership.

**Stratum 4 — Applied Patterns (seeded from the above):**
- Use-rights not ownership; wealth-leveling by circulation; patronage dividend (from Stocksy/ICA); delegate-who-carries-not-decides; affinity group / siblings-by-choice membership; the consulted-witness-vs-seated-member boundary (from the Hearth's own Strategist quarantine).

**The Hearth as its own first case study.** Matriarchy Hearth itself — its center-not-apex architecture, no-steward-veto governance, forkable commons, Strategist quarantine — is entered as a Stratum 3 `matriarchal-structure-modern` case, linked to the patterns it embodies. The system that evaluates founders is itself in the evidence base, honestly classified. (This is the Fractal Integrity criterion made literal: the KB contains the KB's own parent.)

---

## How the Librarian Grows and Tends the KB

The KB is not static and is not maintained by hand. It lives as Layer 3 markdown under the memory contract, and the Librarian's dream tends it — with KB-specific behavior layered on the general passes.

- **Reference desk (day).** When the Researcher or Weaver asks "what do we know about matriarchal governance structures," the Librarian answers from the KB across all four strata at once, following the vertical links so the answer arrives as connected patterns, not scattered sources.
- **Deduplication (dream).** Two contributors add the same source; the dream collapses to the richer entry, archives the other (never deletes). Prevents the warehouse-by-repetition death the source system saw (~75% duplication).
- **Staleness (dream).** A modern-cooperative case that folded, or a dataset superseded by a better one, gets moved aside (archived, recoverable) so current knowledge stays findable.
- **Pattern (dream).** The dream notices a Stratum with thin coverage — e.g., lots of theory (S1) and evidence (S3) but few extracted patterns (S4) — and flags the gap in the circle's attention. A KB that is theory-heavy and pattern-light is exactly the "unusable theory" death; the pattern pass is the early warning.
- **Whisper (dream).** The dream hands the Researcher the single richest under-attended topic for its next run — e.g., "spiritual-level sources are thin; the KB overweights economic and political." *(Scope invariant from the memory contract holds: the whisper reaches the Researcher, a commons member. It never reaches the Strategist.)*

**A KB-specific dream pass, proposed:** a **Classification-integrity pass** that flags entries whose `matriarchy-status` looks inconsistent with their content (e.g., a source classified `true-matriarchy` that the text describes as merely matrilineal). This is the automated companion to the human vetting standard — it does not decide, it *flags for review*, surfacing likely romanticization drift before it sets. (Per the memory contract's meta-invariant, any new pass respects dream scope and the two safeguards; this one does.)

---

## How Contribution Enters the KB (per the Charter)

Knowledge contribution is a high-trust surface, equal in weight to code, opening latest, gated by the vetting standard now defined above. The flow:

1. A member proposes a source (Charter Surface 2).
2. It is classified against the required Classification Layer — stratum, matriarchy-status, four-level tags, provenance, confidence.
3. It is reviewed against the acceptance rule: correctly labeled, not presented-up, links established to existing entries (a source that connects to nothing is a warehouse entry — the review asks "what does this ground, prove, adapt, or contrast?").
4. On acceptance it enters the graph; the Librarian tends it thereafter.
5. Approval authority for this surface sits with steward + early circle until the Handoff, then distributes to the membership (per the Charter).

**The review standard is the KB's immune system.** Not "is this real" but "is this correctly classified, honestly labeled on the matriarchy/matriliny distinction, and connected into the graph." That is what keeps the deep source deep and keeps it from being loved to death by well-meaning contributors.

---

## What Stays Open (Convention, Not Cage)

Following the memory contract's discipline — fix only what must be fixed:

- **The four strata are structural** (they are how depth works) but the **taxonomy within each stratum grows freely.** New pattern types, new framework families, new evidence categories are member contributions.
- **The Classification Layer's required fields are near-invariant** (they are the anti-drift core) but the **controlled vocabulary can be extended** — if the community discovers a status the six categories don't capture, adding one is a governed change (with the anti-erosion caution: loosening the matriarchy/matriliny distinction faces the steepest scrutiny, exactly like Tier 1 of the rubric).
- **The relationship kinds are a starting set;** new link types (member-proposed) are welcome, provided the vertical `grounds`/`proves` spine is preserved.
- **Infrastructure is entirely unspecified and deliberately so.** Storage, indexing, embeddings-for-search, ingestion — all chosen later, above this schema. The schema survives any implementation and every fork.

---

## How This Doc Closes the Foundation

The four foundational documents now interlock:

- **Memory contract** — the substrate the KB is stored on (Layer 3 markdown, never-delete, forkable). The KB's provenance requirement is that contract's convention, hardened here.
- **Charter** — how KB knowledge is contributed and governed. The vetting standard the Charter parked is the Classification Layer's acceptance rule, defined here in full.
- **Guardian Rubric** — what the KB's translation layer maps onto. Every business question the KB generates lands on a rubric criterion; the rubric's reliance on the matriarchy/matriliny distinction is enforced by the KB's required classification.
- **Agents & structure** — the Researcher owns and reads this KB; the Weaver pulls patterns from it; the Librarian tends it; the Strategist is *not* in it (its quarantined memory is outside the commons, and outside this KB).

Then code.

---

## Open Questions Parked for Later

- **SCCS ingestion shape.** The coded dataset is genuinely structured (variables per society) in a way the rest of the KB is not. Whether it lives as structured records the Researcher queries, or as digested markdown entries, is an implementation choice — parked, but flagged because it is the one seed source that is natively tabular.
- **Pattern extraction discipline.** How a new Stratum 4 pattern gets distilled from theory+evidence (member-proposed? Weaver-proposed and human-reviewed?) needs a light process, developed alongside first use.
- **Depth-vs-accessibility of language.** The KB must be rigorous (holds the distinction) *and* legible to a non-academic founder (accessibility is the point). Whether patterns carry two registers — a rigorous statement and a plain-language one — is worth deciding early. Leaning yes.
- **The classification-integrity pass threshold.** Like the dream-grader standard and the whisper/pattern thresholds, an empirical tuning question for real use.

---

*This document is a living artifact and should embody the principles it describes: a deep source, honestly classified, connected rather than piled, rigorous about the matriarchy/matriliny distinction, and usable by the founders it serves. It fixes the anti-drift, anti-warehouse, and anti-unusable-theory cores, and leaves the rest open to grow. Until the Handoff it is stewarded; after it, the classification standard belongs to the membership to revise — carefully, because the depth of the source depends on it.*
