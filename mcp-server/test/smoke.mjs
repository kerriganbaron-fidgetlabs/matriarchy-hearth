// Smoke test: spawn the server, run an MCP handshake, list tools, call one.
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const serverPath = path.join(here, "..", "src", "server.mjs");

const proc = spawn(process.execPath, [serverPath], { stdio: ["pipe", "pipe", "inherit"] });

let buffer = "";
const pending = new Map();
proc.stdout.on("data", (chunk) => {
  buffer += chunk.toString();
  let idx;
  while ((idx = buffer.indexOf("\n")) !== -1) {
    const line = buffer.slice(0, idx).trim();
    buffer = buffer.slice(idx + 1);
    if (!line) continue;
    try {
      const msg = JSON.parse(line);
      if (msg.id != null && pending.has(msg.id)) {
        pending.get(msg.id)(msg);
        pending.delete(msg.id);
      }
    } catch {
      /* ignore non-JSON lines */
    }
  }
});

let nextId = 1;
function request(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, resolve);
    proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
    setTimeout(() => reject(new Error(`timeout on ${method}`)), 10000);
  });
}

try {
  const init = await request("initialize", {
    protocolVersion: "2024-11-05",
    capabilities: {},
    clientInfo: { name: "smoke", version: "0" },
  });
  if (!init.result?.serverInfo?.name) throw new Error("initialize failed");
  proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n");

  const tools = await request("tools/list");
  const names = tools.result.tools.map((t) => t.name).sort();
  console.log("tools:", names.join(", "));
  const expected = ["commons_get_entry", "commons_list_entries", "commons_search", "governance_get", "governance_list"];
  for (const e of expected) {
    if (!names.includes(e)) throw new Error(`missing tool ${e}`);
  }

  const patterns = await request("tools/call", {
    name: "commons_list_entries",
    arguments: { stratum: 4 },
  });
  const text = patterns.result.content[0].text;
  const parsed = JSON.parse(text);
  console.log(`stratum 4 entries: ${parsed.length}`);
  if (parsed.length < 5) throw new Error("expected at least 5 pattern entries");

  console.log("SMOKE OK");
  proc.kill();
  process.exit(0);
} catch (e) {
  console.error("SMOKE FAILED:", e.message);
  proc.kill();
  process.exit(1);
}
