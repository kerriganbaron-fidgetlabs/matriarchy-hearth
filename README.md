# Matriarchy Hearth

An open, forkable knowledge commons that helps founders from marginalized communities build matriarchal businesses. It governs and extends itself through member contribution. The steward is not the owner. It lives outside any one person by design.

## The two stores

This project has two durable stores with different natures. Confusing them is how a values-commons fails its people.

| | The Commons (this repo) | The Community (UGC) |
|---|---|---|
| Contents | Distilled knowledge, patterns, rubric, governance, histories | Accounts, profiles, forum threads, session records |
| Shape | Plain markdown in git | Postgres (Supabase), RLS-enforced |
| Deletion | Never-delete, supersede-and-archive | Deletable on request; GDPR erasure applies |
| Travels to forks | Yes, with full archive | Never |

Personal data never enters the commons. Knowledge crosses from community to commons only through the distillation membrane: marked, drafted, anonymized by checklist, reviewed as a pull request, merged. Never automatic.

## Layout

- `governance/` — the Charter, Constitution documents, Guardian Rubric, memory contract, KB structure, and infrastructure plan. The transparency surface.
- `commons/kb/` — the Researcher knowledge base. Four strata: theory, bridges, evidence, patterns. Every entry carries required classification frontmatter.
- `commons/memory/` — agent snapshots and append-only histories (Layer 3 durable memory).
- `commons/archive/` — the reversible archive. Nothing is ever deleted; it is set aside here, recoverable.
- `app/` — the Next.js application: landing, commons browser, community forum, the session-gathering, showcase, governance surfaces.
- `dream-runner/` — the Librarian's nightly consolidation. OS-portable, graded, atomic rollback, never deletes.
- `mcp-server/` — read-only MCP server exposing the commons only. No database connection, structurally.
- `supabase/` — UGC store migrations and row-level security policies. The community lives here; it never travels to forks.

## Forking

Forking is a first-class right, not an escape hatch. A fork inherits this repo: the markdown commons and the full reversible archive. It does not inherit accounts, sessions, or forum content, ever. Each fork is its own circle with its own community under its own accountability.

## Licenses

- Commons content (`commons/`, `governance/`): Peer Production License direction. See `LICENSE-COMMONS.md`.
- Code (`app/`, `dream-runner/`, `mcp-server/`, `supabase/`): AGPL-3.0-or-later. See `LICENSE`.

Both are provisional stewardship choices in the stated CopyFair direction: open, reciprocal, capture-resistant. The final license is a member decision after the Handoff, per the Charter.

## Contributing

See `CONTRIBUTING.md`. All contribution surfaces begin closed and open in sequence per the Charter. Contributions require DCO sign-off (`DCO.md`).
