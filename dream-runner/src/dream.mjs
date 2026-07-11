// The dream — nightly consolidation of the commons memory.
// Invariants enforced here, from the Librarian memory contract:
//   1. Scope: the dream operates over the commons only. Quarantined-witness
//      material is never read, written, tended, or whispered to.
//   2. Never delete: everything cleared away is archived, recoverable.
//   3. Graded, atomic: a grader scores every dream; a failing dream rolls
//      back in full. No half-applied night.
// Model-cost discipline (R7): every pass below is deterministic code. A model
// hook exists only where genuine reasoning would improve a pass, and none of
// the v1 passes need one.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export const QUARANTINE_MARKERS = ["strategist", "witness"];

export function isQuarantined(filePath) {
  const lower = filePath.toLowerCase();
  return QUARANTINE_MARKERS.some((m) => lower.includes(m));
}

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, item.name);
    if (item.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function sha256(text) {
  return crypto.createHash("sha256").update(text).digest("hex");
}

export function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([a-z0-9-]+):\s*(.*)$/i);
    if (kv) fm[kv[1]] = kv[2];
  }
  return fm;
}

/**
 * Plan the night's work. Pure: reads the commons, mutates nothing.
 * Returns { moves: [{from, reason, pass}], report: {...} }.
 */
export function planDream(commonsRoot) {
  const kbRoot = path.join(commonsRoot, "kb");
  const files = walk(kbRoot).filter(
    (f) => f.endsWith(".md") && path.basename(f) !== "README.md"
  );

  // Scope invariant: quarantined material is excluded before any pass runs.
  const commons = files.filter((f) => !isQuarantined(f));

  const moves = [];
  const report = { passes: {}, scannedFiles: commons.length };

  // --- Deduplication pass: identical content, or duplicate slugs. Keep the
  // newest file; archive the rest.
  const byHash = new Map();
  const bySlug = new Map();
  for (const f of commons) {
    const raw = fs.readFileSync(f, "utf8");
    const hash = sha256(raw.replace(/\r\n/g, "\n").trim());
    const slug = parseFrontmatter(raw).slug ?? path.basename(f, ".md");
    if (!byHash.has(hash)) byHash.set(hash, []);
    byHash.get(hash).push(f);
    if (!bySlug.has(slug)) bySlug.set(slug, []);
    bySlug.get(slug).push(f);
  }
  const dupTargets = new Set();
  for (const group of [...byHash.values(), ...bySlug.values()]) {
    if (group.length < 2) continue;
    const sorted = [...group].sort(
      (a, b) => fs.statSync(b.path ?? b).mtimeMs - fs.statSync(a.path ?? a).mtimeMs
    );
    for (const older of sorted.slice(1)) dupTargets.add(older);
  }
  for (const f of dupTargets) {
    moves.push({ from: f, reason: "duplicate content or slug", pass: "deduplication" });
  }
  report.passes.deduplication = { archived: dupTargets.size };

  // --- Staleness pass: v1 observes and reports only. Real staleness needs
  // citation tracking that arrives with live use. (In the source system this
  // pass did not fire in the first 25 nights either.)
  report.passes.staleness = { archived: 0, note: "observation only until citation data exists" };

  // --- Pattern pass: coverage gaps across strata. Reports, never moves.
  const strataCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
  for (const f of commons) {
    const stratum = Number(parseFrontmatter(fs.readFileSync(f, "utf8")).stratum);
    if (strataCounts[stratum] !== undefined) strataCounts[stratum] += 1;
  }
  const gaps = [];
  if (strataCounts[4] < strataCounts[1] + strataCounts[2]) {
    gaps.push("patterns (S4) trail theory (S1+S2): risk of the unusable-theory death");
  }
  if (strataCounts[3] === 0) gaps.push("no living evidence (S3)");
  report.passes.pattern = { strataCounts, gaps };

  // --- Whisper pass: one topic, one commons-member agent. Never a witness.
  const whisper = gaps.length
    ? { to: "researcher", topic: gaps[0] }
    : { to: "researcher", topic: "spiritual-cultural level coverage is thinnest; consider it next run" };
  if (isQuarantined(whisper.to)) {
    throw new Error("invariant violation: whisper targeted a quarantined witness");
  }
  report.passes.whisper = whisper;

  return { moves, report };
}

/**
 * Grade a completed dream. Returns { pass: boolean, checks: [...] }.
 * The memory would rather change nothing than change badly.
 */
export function gradeDream(commonsRoot, archiveDir, plan, preCount) {
  const checks = [];

  // 1. Nothing deleted: every planned move exists in the archive.
  let allArchived = true;
  for (const m of plan.moves) {
    const rel = path.relative(commonsRoot, m.from);
    if (!fs.existsSync(path.join(archiveDir, rel))) allArchived = false;
  }
  checks.push({ name: "never-delete: all cleared files exist in archive", pass: allArchived });

  // 2. File conservation: files before = files remaining + files archived.
  const remaining = walk(path.join(commonsRoot, "kb")).filter(
    (f) => f.endsWith(".md") && path.basename(f) !== "README.md"
  ).length;
  const archived = plan.moves.length;
  checks.push({
    name: "conservation: no file vanished",
    pass: remaining + archived === preCount,
  });

  // 3. Quarantine: the archive contains no witness material.
  const witnessTouched = walk(archiveDir).some((f) => isQuarantined(path.relative(archiveDir, f)));
  checks.push({ name: "quarantine: no witness material touched", pass: !witnessTouched });

  // 4. Manifest present and readable.
  let manifestOk = false;
  try {
    const manifest = JSON.parse(fs.readFileSync(path.join(archiveDir, "manifest.json"), "utf8"));
    manifestOk = Array.isArray(manifest.moves);
  } catch {
    manifestOk = plan.moves.length === 0; // an empty dream needs no manifest
  }
  checks.push({ name: "manifest: archive is restorable", pass: manifestOk });

  return { pass: checks.every((c) => c.pass), checks };
}

/** Apply the plan: move files into a dated archive folder with a manifest. */
export function applyDream(commonsRoot, plan, dateStamp) {
  const archiveDir = path.join(commonsRoot, "archive", `${dateStamp}-dream`);
  if (plan.moves.length > 0) {
    fs.mkdirSync(archiveDir, { recursive: true });
    const manifest = { date: dateStamp, moves: [] };
    for (const m of plan.moves) {
      const rel = path.relative(commonsRoot, m.from);
      const dest = path.join(archiveDir, rel);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.renameSync(m.from, dest);
      manifest.moves.push({ path: rel, reason: m.reason, pass: m.pass });
    }
    fs.writeFileSync(path.join(archiveDir, "manifest.json"), JSON.stringify(manifest, null, 2));
  }
  return archiveDir;
}

/** Roll a dream back: restore every archived file to its original place. */
export function rollbackDream(commonsRoot, archiveDir) {
  const manifestPath = path.join(archiveDir, "manifest.json");
  if (!fs.existsSync(manifestPath)) return 0;
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  let restored = 0;
  for (const m of manifest.moves) {
    const src = path.join(archiveDir, m.path);
    const dest = path.join(commonsRoot, m.path);
    if (fs.existsSync(src)) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.renameSync(src, dest);
      restored += 1;
    }
  }
  fs.rmSync(archiveDir, { recursive: true, force: true });
  return restored;
}

/** The full night: plan, apply, grade, roll back on failure. Atomic. */
export function runDream(commonsRoot, dateStamp) {
  const preCount = walk(path.join(commonsRoot, "kb")).filter(
    (f) => f.endsWith(".md") && path.basename(f) !== "README.md"
  ).length;

  const plan = planDream(commonsRoot);
  const archiveDir = applyDream(commonsRoot, plan, dateStamp);
  const grade = gradeDream(commonsRoot, archiveDir, plan, preCount);

  if (!grade.pass) {
    const restored = rollbackDream(commonsRoot, archiveDir);
    return { ok: false, plan, grade, rolledBack: true, restored };
  }
  return { ok: true, plan, grade, archiveDir, rolledBack: false };
}
