# Matriarchy Hearth — Infrastructure Plan v0.3

**Status:** Third draft, supersedes v0.2. Incorporates INFRASTRUCTURE-HANDOFF-v0_3 in full and delivers its seven asks.
**Date:** 2026-07-11
**Method:** Two research passes. Pass 1 verified the current facts under every open decision (Supabase, forum field, email, safety tooling). Pass 2 adversarially checked the auth choice, the build-vs-integrate math, and the rendering-strategy assumptions. Section 12 records what each pass decided, including one honest correction to the handoff's own framing.
**Budget:** $100/month ceiling. Foundation ~$1.50. Service-with-community: ~$45-60 honest estimate (Section 10).
**Carried forward:** R1-R12 (v0.1), git-as-substrate, dream-as-graded-git-branch, two regimes, GitHub canonical, model-adapter auth split, Next.js locked, graph view deferred with frontmatter relations preserved.

---

## 0. The reframe, accepted

The product is a community application for non-technical founders, not a content site. That means the Hearth has **two durable stores with different natures**, and this plan stops pretending otherwise:

| | The Commons | The Community (UGC) |
|---|---|---|
| Contents | Distilled knowledge: KB, patterns, rubric, histories | Accounts, profiles, forum threads, session records, reactions, moderation state |
| Shape | Plain markdown in git | Relational database (Postgres) |
| Writes | Low-frequency, curated, via PR (R12) | High-frequency, per-user, mutable |
| Deletion | Never-delete, supersede-and-archive | Deletable on request; GDPR erasure applies |
| Visibility | World-readable, anonymous | Access-controlled, personal |
| Travels to forks | Yes, with full archive (R2) | **Never** |
| Invariants R1/R2/never-delete | Apply in full | **Explicitly do not apply** |

This boundary is stated with the same force as the witness-quarantine boundary: **the plain-text/git invariants protect the commons and are wrong for UGC.** You cannot honor a deletion request in an append-only history that travels to every fork, so personal data must never be in one.

---

## 1. The two-store architecture (Deliverable 1)

### 1.1 The UGC store: Supabase (managed Postgres + Auth + RLS)

**Decision: managed Supabase, not self-hosted Postgres, not a forum product's bundled store.**

- It is already Kerrigan's stack (Markwright runs on it) and the Builder agent's known territory.
- One managed service covers the four net-new needs at once: Postgres, auth, row-level security, and storage. For a solo chronically-ill steward, every one of those self-hosted is ops hours and security exposure; RLS gives database-level isolation as defense-in-depth when app code has bugs, which matters more than average for this population.
- Pass 1 verified the current terms: free tier pauses after 7 days of inactivity (fine before launch; unacceptable after), Pro is $25/month per org with daily backups, 100k MAUs, 8 GB database. The honest rule: **flip to Pro the day the Service Door opens, not before.**
- **Exit path, on the record (Pass 1 verified):** `pg_dump` moves schema, data, and RLS policies to any Postgres. Auth, storage, and realtime need re-implementation on exit; mitigate by keeping app logic behind a thin data-access layer and treating Supabase extras as replaceable modules. Supabase is also open source and self-hostable as a last resort, though heavy for one person.
- **Deployment shape (answering handoff 5's narrowing):** Service regime = **small Hetzner VPS for the dream runner + commons tooling, managed Supabase for UGC, Vercel for the app.** Three managed/scripted pieces, each swappable, none of them Kerrigan's 3am problem. One-VPS-running-everything was rejected: self-hosting the database and auth for a vulnerable population is exactly the ops and risk load the Care-as-Infrastructure criterion says not to carry solo.

Alternatives weighed: **Neon** (nice serverless Postgres, but database-only; auth/storage/realtime become extra moving parts). **Self-hosted Postgres on the VPS** (cheapest, highest ops and highest breach blast radius). **Forum product with its own store** (see Section 2).

### 1.2 Auth: Supabase Auth

Pass 2 compared Supabase Auth, Auth.js/NextAuth, and Better Auth for a solo dev with account-takeover-sensitive users:

- **Supabase Auth wins on the threat model:** managed patching, native RLS integration (`auth.uid()` in policies), magic links + social OAuth + anonymous sign-in built in, MFA available. Auth.js is solid but puts more security correctness (RBAC, recovery flows, MFA wiring) on the solo maintainer. Better Auth is younger with a thinner audit trail; wrong place to be an early adopter.
- **Posture for this population:** magic-link-first sign-in (no passwords to phish), optional TOTP MFA offered prominently, MFA required for moderator/steward actions, httpOnly Secure cookies, short sessions, aggressive rate limits on auth endpoints, pseudonyms welcome (legal names never required), account deletion self-serve.
- Known Supabase footgun already in house memory: `redirectTo` silently falls back to the Site URL if the allow-list does not match. Goes in the build BRIEF.

### 1.3 Email: Resend

Transactional email becomes required the moment auth exists. **Resend**: permanent 3k emails/month free tier, first-class Next.js/Vercel fit, and it plugs into Supabase Auth as custom SMTP so auth emails and app notifications run through one provider with one reputation to manage. Upgrade path $20/month at ~50k emails. **Postmark** ($15/month) is the named alternative if magic-link deliverability ever becomes a real incident category, since sign-in depends on email arriving.

### 1.4 The distillation membrane: how community becomes commons (Deliverable 1, the interesting part)

The community analog of session distillation, designed as a one-directional, curated flow:

1. **Mark.** A steward (later: any vouched member) marks a thread, exchange, or session outcome as distill-worthy.
2. **Draft.** The Weaver (or a human) drafts a KB entry from it: classification frontmatter, stratum, relations, plain-language register.
3. **Anonymize, by checklist, enforced at review.** No usernames or handles. No identifying details (business specifics that fingerprint a person, locations, timelines). No direct quotes without the author's explicit consent. The entry must read as pattern, not as story about a person.
4. **PR.** The draft enters the commons the only way anything does: a reviewed pull request against the vetting standard (R12).
5. **Merge.** Now it is commons: world-readable, never-deleted, fork-inherited.

**Never automatic. No sync. No pipeline.** Crossing the membrane is a deliberate, reviewed act, and the anonymization checklist is the load-bearing step: truly anonymized knowledge is outside GDPR scope, which is the only reason never-delete and erasure rights can coexist in one project.

**Break-glass procedure, documented because prevention can fail:** if identifying personal data is ever found to have crossed into the commons despite review, the response is an emergency redaction: rewrite the affected history (`git filter-repo`), force-push, post a signed notice explaining what was redacted and why, and notify known forks. This is the single, narrow, honest exception to never-delete, reserved for personal-data contamination only. Writing it down now is what keeps it narrow later.

The **founder-facing mirror** of the membrane: session outputs are private by default; a founder can opt to share their story to the Showcase (Surface 4) or offer their case for distillation. Consent is a feature, not a checkbox.

---

## 2. Forum: build natively in Next + Supabase (Deliverable 2)

**Decision: Option A, native, deliberately minimal.** With the honest numbers on the record.

**What Pass 1 found:** NodeBB does now support Postgres in core (the handoff's MongoDB objection is stale), Flarum is the lowest-ops product of the field (PHP/MySQL, healthy project, 2.0 imminent), Discourse remains the moderation gold standard and the heaviest to run. There are **no credible maintained Next.js forum starter kits** with moderation included; a custom minimal forum is realistically **60-120 hours to build** plus ongoing attention.

**Why native still wins here:**

1. **The safety tooling is custom either way.** The mechanisms this community needs (vouch/invite trust levels, query-level block and mute, graded moderation queue, slow mode, private-by-default profiles, identity-based private spaces) are data-model-level features. Generic forum products give generic versions; tuning them for this population is real work inside someone else's PHP or Rails codebase. Building them natively puts the effort where the values are.
2. **One system, one auth, one design language.** Option B means a second application, second store, SSO reconciliation, and a UX seam, permanently, for a solo steward. The Care-as-Infrastructure math favors more build once (which the Builder agent absorbs in overnight runs) over more ops forever (which only Kerrigan absorbs).
3. **Scope control is the mitigation for the 60-120h estimate.** Launch scope: spaces, threads, replies, reactions, reporting, moderation queue, block/mute, slow mode. **Explicitly not at launch: direct messages** (the highest abuse vector and a large build item; revisit only with member demand and moderation capacity), no realtime-everything (SSR + refresh is fine at small scale), no gamification.
4. Supabase's own maintained Next.js reference implementations (auth, RLS patterns, comments-with-moderation) are the mining source; Pass 2 confirmed no audited community-platform clone is worth adopting wholesale.

**If this lands as a toss-up for Kerrigan** (Section 13): the fallback is **Flarum on its own small VPS**, not NodeBB or Discourse, chosen for lowest solo-ops of the product field. The cost is the second system and the UX seam.

**Rendering strategy, safety-corrected (Pass 2):** the handoff frames ISR as the feature that earns Next. True for the commons browser and showcase; **wrong for the forum.** ISR's stale cache can keep serving harmful content after a moderator removes it. So: ISR for commons/marketing/showcase surfaces, **dynamic SSR for forum threads, profiles, and all moderation surfaces**, so removal is instant. Next still earns its place (one framework does both), but the ISR-for-UGC claim is corrected on the record.

---

## 3. Safety and moderation posture (Deliverable 3)

This population is a higher-than-average harassment target; safety is a launch requirement, not a phase-4 item. The posture, mapped to the Charter's values (graduated response, conversation before consequences, Ostrom P4/5):

**Perimeter (all free):**
- Cloudflare Turnstile (GA, free, no Cloudflare proxy required) on sign-up, sign-in, and first-post flows.
- Honeypot fields on public forms.
- Rate limiting via Upstash Redis free tier (500k commands/month is ample): tight on auth endpoints, moderate on posting, per-IP and per-account, with progressive cooldowns.

**Trust levels (the Charter's two-doors logic as mechanism):**
- **New** accounts: rate-limited, first N posts held for review, no links/images, no space creation.
- **Member** (time + participation): normal posting.
- **Vouched** (vouched by existing members, the Charter's stewardship-door pattern applied socially): can flag with weight, invite, propose distillation.
- **Steward circle**: moderation queue, graduated actions, MFA required.
- Reading is open (accessibility = access to be served). Posting requires an account and earns trust progressively. This is friction for attackers, not gatekeeping of the served.

**Response ladder (graduated, logged):**
1. Conversation (a note from a steward, the Charter's stated first move)
2. Content hidden pending review
3. Cooldown / slow mode (per-thread and per-user)
4. Temporary silence
5. Ban (reserved, documented, appealable through one channel)

**Tooling:**
- Report button on every post and profile; reports land in a moderation queue table with context and classifier scores.
- **Classifier-assisted triage, human-decided:** every new post scored by a moderation model; high scores auto-hide pending review, borderline just queues. Start with the model adapter (a constrained moderation prompt with this community's specific context: reclaimed language must not auto-flag, dog-whistles and ableism must) plus **self-hosted Detoxify** as the second signal, running on the existing Service VPS (small model, CPU inference is fine at launch volume, and no community content leaves the instance). Google Perspective is off the table: the API is shutting down at end of 2026 and is closed to new signups. Auto-action is limited to *hiding*; only humans delete or sanction. Celadon/ToxicCommons noted as a later alternative classifier specifically tuned for identity-based harm.
- Block and mute enforced at the query level (feeds, notifications, mentions, search), not cosmetically.
- Profiles private by default; discoverability opt-in; pronouns optional; identity-based private spaces (e.g., trans founders) invite-only and unindexed.
- Short trauma-informed community guidelines naming the specific harms (transphobia, anti-Black racism, ableism, misogyny, doxxing) plus a published moderation policy: what gets hidden vs banned, how appeals work, one channel, bounded frequency (steward burnout is a safety failure too).
- Data minimization as safety: no legal names, no address collection, minimal PII, so a breach has little to leak.

---

## 4. Information architecture (Deliverable 4)

First-class deliverable, first draft. Every surface is a view; the two stores are the only sources of truth.

```
matriarchyhearth.org
├── /                      Landing: what the Hearth is, who it serves, in plain
│                          language. Static (ISR). The Service Door.
├── /hearth                THE PRODUCT: the session-gathering. Auth required.
│   ├── /hearth/new        Start a session (guided flow, Section 5)
│   ├── /hearth/sessions   My sessions (private history, Section 6)
│   └── /hearth/s/[id]     A session in progress / completed
├── /commons               Public KB browser. Read view of the git commons. ISR.
│   ├── /commons/patterns  Stratum 4 first (what founders actually use)
│   ├── /commons/evidence  Stratum 3, /theory (S1), /bridges (S2)
│   └── /commons/k/[slug]  Entry page: content + relations + classification
├── /community             The forum. Dynamic SSR. Auth to post, open to read.
│   ├── /community/[space] Spaces incl. invite-only identity spaces (unindexed)
│   ├── /community/t/[id]  Thread view
│   └── /community/mod     Moderation queue (steward circle, MFA)
├── /showcase              Founder stories, consent-based (Surface 4). ISR.
├── /governance            Charter, rubric, memory contract, this plan —
│                          rendered from the repo. The transparency surface.
├── /account               Profile, privacy controls, MFA, data export, delete.
└── /registry              (later phase) fork directory, static render.
```

API surfaces beside the pages: the reference-desk read API (commons queries) and the **read-only MCP server** (Section 7), both Service-regime, both commons-only.

---

## 5. The session-gathering UX (Deliverable 4, flagged)

The actual product, and no document has designed it. This plan gives the shape and **formally flags it for its own design pass** before the Service Door opens.

**The shape: a guided, staged flow. Not a chat window.** A blank chat box transfers the burden of knowing what to ask onto the person the project exists to serve. The circle's own structure is the interface, five acts with progressive disclosure:

1. **Bring your idea.** Structured, warm prompts in plain language (what are you building, who is it for, where does money come in, what worries you). No jargon, no assumed co-op literacy.
2. **Grounding.** The Researcher connects the idea to patterns and evidence, rendered as short cards ("others have done this shape; here is how") with expandable depth, never a wall of citations.
3. **The witness.** The Strategist's testimony, explicitly framed in the UI for what it is: "here is how the extractive version of your idea works, so you can see it coming." The framing is a feature; founders should know this voice is consulted, not seated.
4. **The weave.** The triple-output as three side-by-side cards: extractive model, collective model, proposed synthesis, with "show the reasoning" expandable per card. The transparency is the UI.
5. **The Guardian's read.** Strengths first, always, and visually first. Then the trajectory read in plain language. Tier detail behind progressive disclosure; "Hard Fail" never renders as a wall, it renders as "here is the one structural thing to change, and the path."

Session end: save (private), download, optionally offer to the Showcase or for distillation (consent flow). Accessibility bar: WCAG 2.2 AA, keyboard-complete, screen-reader-sensible stage transitions, no time pressure, save-and-resume at every stage (concussion- and spoon-friendly pacing is a design requirement, not a nicety).

**Cost honesty:** each session is a real multi-call model workload (five acts, maybe 5-15 reasoning calls). Section 10 budgets it; R7 discipline (deterministic orchestration, model only for thinking) applies to the session flow exactly as it does to the dream.

---

## 6. Founder continuity: sessions are durable, private, and deletable (Deliverable 5)

**Decision (recommended, surfaced to Kerrigan as product intent):** a returning founder picks up where they left off. Sessions persist as per-user records in the UGC store.

**The reinterpretation that resolves the ambiguity:** the Constitution's "sessions are ephemeral" was always about the *commons*: sessions are never auto-absorbed, only distilled learnings cross over. It was never a promise that founders lose their own work. So:

- Session history lives in Postgres, private to the founder, RLS-enforced.
- Founder can delete any session at any time (real deletion; GDPR-clean because it never touched the commons).
- Nothing from a session reaches the commons except through the membrane (Section 1.4), with anonymization and consent.
- A multi-week founder journey (the realistic shape of building a business) is therefore supported without touching a single Constitutional invariant.

Truly one-shot sessions were rejected: they would punish exactly the under-resourced founders the project serves, who work in fragments of time.

---

## 7. MCP server and forks: commons-only, reconfirmed (Deliverable 7)

- The read-only MCP server (v0.2 7.3) exposes **the commons only**: KB entries, patterns, classification, relations, governance docs. It has no database connection. Structurally, it reads the git working tree, so UGC *cannot* leak through it. Read-only; writes remain PR-only (R12).
- The reference-desk read API: same rule, same scope.
- **Forks inherit the commons, not the community.** A fork gets the markdown and the archive. It does not get accounts, sessions, or forum content, ever, and the architecture makes this the default physics rather than a policy: UGC lives in one instance's database, outside the repo that forking copies.
- Each instance runs its own community under its own accountability. Stated with the same force as the memory contract's "what travels between forks."

---

## 8. What stays locked (from the handoff, built on, not relitigated)

GitHub canonical; two regimes (all of Sections 1-7's UGC architecture is **Service-regime**; Foundation remains repo + memory substrate + dream runner + licenses + DCO on the gaming PC at ~$0); Hetzner default for the dream/commons VPS; model adapter auth split (subscription solo on the gaming PC, API key the moment founders are served, now doubly correct); markdown/git invariants for the commons only; Next.js; graph view deferred with frontmatter relations canonical.

---

## 9. Foundation regime: unchanged and unblocked

Nothing in this handoff round gates the Foundation build. Deliverables now: repo, memory substrate with classification + relations frontmatter, OS-portable dream runner with two-OS CI, licenses, DCO, and the seed KB. The UGC architecture is designed (this document) but not built until the Service trigger.

---

## 10. Honest Service-with-community budget (Deliverable 6)

Monthly, at community launch (prices verified 2026-07, re-verify at provisioning):

| Item | Cost |
|---|---|
| Hetzner CX22 + backups (dream runner, read API, MCP) | ~€6.50 (~$7) |
| Supabase Pro (UGC: Postgres, auth, RLS, backups) | $25 |
| Vercel Pro (app hosting) | $0 incremental (owned; watch function usage as forum SSR grows) |
| Resend (auth + notification email) | $0 to start (3k/mo free); $20 tier at growth |
| Upstash (rate limiting), Turnstile, Detoxify (self-hosted on the VPS) | $0 |
| Domain | ~$1.50 |
| Anthropic API: founder sessions + dream + moderation assist | ~$10-25 (scales with session volume; R7 keeps the floor low) |
| **Total at launch** | **~$45-60/month** |

Pre-launch (Foundation): ~$1.50/month, unchanged. The v0.2 "~$15/month Service" number is retired; it described a product that no longer exists. Headroom to the $100 ceiling: ~$40-55, still holding its three earmarks (model-policy turbulence, second instance, moderation/hosting surge), plus the new realistic first call on it: the Resend tier and Supabase overages as the community grows.

---

## 11. Risks, updated

| Risk | Read | Mitigation |
|---|---|---|
| Targeted harassment of the community | High likelihood for this population; high harm | Section 3 posture at launch, not later: trust levels, pre-moderated first posts, graded ladder, block/mute at query level, no DMs at launch, private-by-default. |
| Solo-moderator burnout | The Care-as-Infrastructure failure mode, now with a queue | Classifier triage so the queue is ranked; auto-hide (not auto-delete) buys response time; bounded appeal channel; recruit 1-3 trusted stewards early (pairs with the early-circle open question). |
| Personal data crossing into the commons | Low frequency, severe if unhandled | The membrane checklist as prevention; the documented break-glass redaction as cure (Section 1.4). |
| Supabase lock-in / price change | Moderate | pg_dump exit for data + RLS; thin data-access layer; self-host option exists; $25 is 25% of ceiling with headroom. |
| Custom forum build overruns | Real (60-120h honest estimate) | Ruthless launch scope (Section 2); Builder-agent overnight capacity; Flarum fallback named with its cost (second system) stated. |
| ISR serving removed harmful content | Certain if ISR used on UGC | Rendering rule in Section 2: ISR never on forum/moderation surfaces. |
| Anthropic policy movement | Ongoing | Adapter absorbs it; Service regime is API-metered by design already. |
| Vercel dependency for the app | Soft, acceptable | The commons never depends on Vercel; a Next app self-hosts on Node if a fork needs it (handoff 1's distinction, preserved). |

---

## 12. What the two passes decided (method transparency)

**Pass 1 (verify the facts under each open decision):**
1. Supabase current terms verified (7-day free-tier pause, $25 Pro, auth capabilities, RLS maturity, pg_dump exit path with auth/storage/realtime caveats). Grounded the flip-to-Pro-at-trigger rule and the exit-path documentation.
2. Forum field surveyed: NodeBB's MongoDB objection is stale (Postgres in core), Flarum is the low-ops product pick, Discourse the heavy gold standard, Apache Answer is Q&A-shaped, no maintained Next.js forum starters exist, and the honest custom-build number is 60-120 hours plus ongoing attention. This *stressed* the handoff's Option A lean rather than confirming it cheaply; Section 2 records why native still wins and names the Flarum fallback.
3. Resend confirmed as the stack-native email default (3k/month permanent free tier, Supabase SMTP integration); Postmark named for deliverability-critical escalation.
4. Safety stack current state: Turnstile free and GA, Upstash free tier ample, Discourse-style trust levels and graded queues as the proven pattern, plus population-specific classifier caveats (reclaimed language). Became Section 3. *(Corrected post-review by Kerrigan: Pass 1 research surfaced Google Perspective as a free second signal, but Perspective is shutting down at end of 2026 and closed to new signups. Replaced with self-hosted Detoxify on the Service VPS.)*

**Pass 2 (adversarial):**
1. Auth bake-off under an account-takeover threat model with no security team: Supabase Auth over Auth.js (more DIY security correctness) and Better Auth (younger, thinner audit trail). Locked 1.2.
2. Code-reuse check: no audited open-source Next community platform worth adopting; mine Supabase's maintained reference implementations instead. Confirmed the build math in Section 2.
3. **Corrected the handoff's own framing:** ISR is the wrong rendering mode for UGC because stale cache can re-serve moderated-away harmful content. ISR stays for commons/showcase surfaces; the forum is dynamic SSR. Next.js remains the right call; the reason shifted from "ISR for UGC" to "one framework for both rendering modes plus auth plus the app surface."
4. Upstash free-tier limits verified (500k commands/month) as sufficient for launch-scale rate limiting.

---

## 13. Open questions for Kerrigan (none block Foundation)

1. **Forum call, with the real numbers:** native Next + Supabase (60-120 build hours, largely Builder-absorbed; one system forever) vs Flarum (working forum in days; a second stack, second auth, UX seam, and PHP ops forever). This plan says native. Confirm or overrule.
2. **Founder continuity:** this plan recommends durable, private, deletable session history. It is a product-intent call; confirm the reinterpretation of "ephemeral" in Section 6.
3. **DMs deliberately excluded at launch** (abuse vector + build cost). Confirm comfort with "no private messages at first" as a stated community norm.
4. **Domain name** (still open; the only Foundation purchase).
5. **Early circle / second merge-rights holder** (still open, and now doing double duty: the same trusted people are the first moderation stewards).

Foundation starts now at ~$0, unchanged. The community architecture above is what the Service Door opens onto, and per the Charter's sequence the forum is the first surface after it, so this design is the one that needed to exist before any door opens. It now does.

---

*This plan is a living artifact, checked twice against the handoff's questions and the Constitution's invariants. It adds one boundary the Constitution needed but did not yet have (commons vs community), one membrane (distillation, consent-first), and one honest exception (break-glass redaction), each stated as plainly as the invariants they protect. Until the Handoff it is stewarded; after it, it belongs to the membership to revise.*
