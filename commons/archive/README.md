# The Reversible Archive

Everything the dream (or a human tending the commons) sets aside goes here. It is not a graveyard; it is a reversible holding space.

**Invariants (memory contract):**

- Archived content is recoverable. Nothing leaves the system; it only moves aside.
- The archive travels between forks alongside the markdown memory. It is the fork's lineage.
- The dream never deletes anything. Ever. Consolidation supersedes-and-archives.

## Structure

```
archive/
  YYYY-MM-DD-dream/     one folder per dream night that archived anything
    manifest.json        what moved, from where, why (pass name), how to restore
    <original paths preserved beneath>
```

## Recovery

`node dream-runner/src/cli.mjs restore <archive-folder>` restores an archived set in one command. See `dream-runner/README.md`.
