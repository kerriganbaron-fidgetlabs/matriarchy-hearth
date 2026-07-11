import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  planDream,
  runDream,
  rollbackDream,
  isQuarantined,
  parseFrontmatter,
} from "../src/dream.mjs";

function makeCommons() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "hearth-dream-"));
  fs.mkdirSync(path.join(root, "kb", "s1-theory"), { recursive: true });
  fs.mkdirSync(path.join(root, "kb", "s4-patterns"), { recursive: true });
  fs.mkdirSync(path.join(root, "archive"), { recursive: true });
  return root;
}

function writeEntry(root, dir, name, slug, stratum, body = "content") {
  fs.writeFileSync(
    path.join(root, "kb", dir, name),
    `---\ntitle: ${slug}\nslug: ${slug}\nstratum: ${stratum}\n---\n\n${body}\n`
  );
}

test("frontmatter parses", () => {
  const fm = parseFrontmatter("---\nslug: hello\nstratum: 4\n---\n\nbody");
  assert.equal(fm.slug, "hello");
  assert.equal(fm.stratum, "4");
});

test("quarantine marker detection", () => {
  assert.ok(isQuarantined("commons/kb/strategist-notes.md"));
  assert.ok(isQuarantined("witness_testimony.md"));
  assert.ok(!isQuarantined("commons/kb/s1-theory/federici.md"));
});

test("an empty, clean commons dreams without changes", () => {
  const root = makeCommons();
  writeEntry(root, "s1-theory", "a.md", "a", 1, "unique a");
  writeEntry(root, "s4-patterns", "b.md", "b", 4, "unique b");
  const { moves } = planDream(root);
  assert.equal(moves.length, 0);
});

test("deduplication archives the older duplicate, never deletes", () => {
  const root = makeCommons();
  writeEntry(root, "s1-theory", "a.md", "same-slug", 1, "one body");
  writeEntry(root, "s4-patterns", "b.md", "same-slug", 4, "different body");
  const result = runDream(root, "2026-07-11");
  assert.equal(result.ok, true);
  assert.equal(result.plan.moves.length, 1);
  // The archived file still exists, under the archive, restorable.
  const manifest = JSON.parse(
    fs.readFileSync(path.join(result.archiveDir, "manifest.json"), "utf8")
  );
  assert.equal(manifest.moves.length, 1);
  const archivedFile = path.join(result.archiveDir, manifest.moves[0].path);
  assert.ok(fs.existsSync(archivedFile));
});

test("restore brings a dream's files back in one command", () => {
  const root = makeCommons();
  writeEntry(root, "s1-theory", "a.md", "dup", 1, "same");
  writeEntry(root, "s4-patterns", "b.md", "dup", 4, "same");
  const result = runDream(root, "2026-07-11");
  assert.equal(result.ok, true);
  const before = fs.existsSync(path.join(root, "kb", "s1-theory", "a.md"));
  const restored = rollbackDream(root, result.archiveDir);
  assert.equal(restored, 1);
  const after =
    fs.existsSync(path.join(root, "kb", "s1-theory", "a.md")) &&
    fs.existsSync(path.join(root, "kb", "s4-patterns", "b.md"));
  assert.ok(!before || after, "all files exist again after restore");
  assert.ok(after);
});

test("pattern pass reports strata gaps", () => {
  const root = makeCommons();
  writeEntry(root, "s1-theory", "t1.md", "t1", 1);
  writeEntry(root, "s1-theory", "t2.md", "t2", 1);
  const { report } = planDream(root);
  assert.ok(report.passes.pattern.gaps.length > 0);
});

test("whisper never targets a quarantined witness", () => {
  const root = makeCommons();
  writeEntry(root, "s1-theory", "a.md", "a", 1);
  const { report } = planDream(root);
  assert.ok(!isQuarantined(report.passes.whisper.to));
});

test("quarantined files are excluded from every pass", () => {
  const root = makeCommons();
  writeEntry(root, "s1-theory", "a.md", "dup", 1, "same");
  // A witness file with the same slug and content must not be tended.
  fs.writeFileSync(
    path.join(root, "kb", "s1-theory", "strategist-echo.md"),
    `---\ntitle: dup\nslug: dup\nstratum: 1\n---\n\nsame\n`
  );
  const { moves } = planDream(root);
  for (const m of moves) {
    assert.ok(!isQuarantined(m.from), "no quarantined file is ever moved by the dream");
  }
  // And the witness file is still exactly where it was.
  assert.ok(fs.existsSync(path.join(root, "kb", "s1-theory", "strategist-echo.md")));
});
