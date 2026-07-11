#!/usr/bin/env node
// OS-portable dream runner CLI. No dependencies beyond Node 20+.
// Usage:
//   node src/cli.mjs run [--commons <path>] [--date YYYY-MM-DD]
//   node src/cli.mjs plan [--commons <path>]        (dry run, mutates nothing)
//   node src/cli.mjs restore <archive-folder>       (single-command recovery)

import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { planDream, runDream, rollbackDream } from "./dream.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const cmd = args[0];

function flag(name, fallback) {
  const i = args.indexOf(`--${name}`);
  return i !== -1 && args[i + 1] ? args[i + 1] : fallback;
}

const commonsRoot = path.resolve(flag("commons", path.join(here, "..", "..", "commons")));
const dateStamp = flag("date", new Date().toISOString().slice(0, 10));

if (cmd === "plan") {
  const { moves, report } = planDream(commonsRoot);
  console.log(JSON.stringify({ dryRun: true, moves, report }, null, 2));
} else if (cmd === "run") {
  const result = runDream(commonsRoot, dateStamp);
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) {
    console.error("dream rejected by grader; the night was rolled back in full.");
    process.exit(2);
  }
} else if (cmd === "restore") {
  const target = args[1];
  if (!target) {
    console.error("usage: restore <archive-folder>");
    process.exit(1);
  }
  const restored = rollbackDream(commonsRoot, path.resolve(target));
  console.log(`restored ${restored} file(s).`);
} else {
  console.log("commands: plan | run [--date YYYY-MM-DD] | restore <archive-folder>  (--commons <path> to point elsewhere)");
  process.exit(cmd ? 1 : 0);
}
