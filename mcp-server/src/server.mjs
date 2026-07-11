#!/usr/bin/env node
// Read-only MCP server for the Matriarchy Hearth commons.
//
// Scope, from the infrastructure plan (Section 7): this server exposes the
// commons only. It reads the git working tree. It has no database connection,
// so UGC cannot leak through it, structurally. Writes remain PR-only (R12).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const here = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = process.env.HEARTH_REPO_ROOT ?? path.join(here, "..", "..");
const KB_ROOT = path.join(REPO_ROOT, "commons", "kb");
const GOVERNANCE_ROOT = path.join(REPO_ROOT, "governance");

function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return { data: {}, body: raw };
  const body = raw.slice(m[0].length).trim();
  return { yaml: m[1], body };
}

function listEntries() {
  const entries = [];
  if (!fs.existsSync(KB_ROOT)) return entries;
  for (const dir of fs.readdirSync(KB_ROOT)) {
    const full = path.join(KB_ROOT, dir);
    if (!fs.statSync(full).isDirectory()) continue;
    for (const f of fs.readdirSync(full)) {
      if (!f.endsWith(".md") || f === "README.md") continue;
      const raw = fs.readFileSync(path.join(full, f), "utf8");
      const { yaml, body } = parseFrontmatter(raw);
      const get = (key) => yaml?.match(new RegExp(`^${key}:\\s*(.+)$`, "m"))?.[1]?.trim();
      entries.push({
        slug: get("slug") ?? f.replace(/\.md$/, ""),
        title: get("title") ?? f,
        stratum: Number(get("stratum") ?? 0),
        matriarchyStatus: get("matriarchy-status") ?? "unknown",
        confidence: get("confidence") ?? "",
        body,
        yaml: yaml ?? "",
      });
    }
  }
  return entries;
}

const server = new McpServer({
  name: "matriarchy-hearth-commons",
  version: "0.1.0",
});

server.registerTool(
  "commons_list_entries",
  {
    description:
      "List knowledge base entries in the commons. Optionally filter by stratum (1 theory, 2 bridges, 3 evidence, 4 patterns).",
    inputSchema: { stratum: z.number().int().min(1).max(4).optional() },
  },
  async ({ stratum }) => {
    const entries = listEntries()
      .filter((e) => !stratum || e.stratum === stratum)
      .map(({ slug, title, stratum, matriarchyStatus, confidence }) => ({
        slug,
        title,
        stratum,
        matriarchyStatus,
        confidence,
      }));
    return { content: [{ type: "text", text: JSON.stringify(entries, null, 2) }] };
  }
);

server.registerTool(
  "commons_get_entry",
  {
    description: "Get a full knowledge base entry by slug, including classification frontmatter and relations.",
    inputSchema: { slug: z.string() },
  },
  async ({ slug }) => {
    const entry = listEntries().find((e) => e.slug === slug);
    if (!entry) {
      return { content: [{ type: "text", text: `No entry with slug "${slug}".` }], isError: true };
    }
    return {
      content: [{ type: "text", text: `---\n${entry.yaml}\n---\n\n${entry.body}` }],
    };
  }
);

server.registerTool(
  "commons_search",
  {
    description: "Full-text search across commons knowledge base entries. Case-insensitive substring match.",
    inputSchema: { query: z.string() },
  },
  async ({ query }) => {
    const q = query.toLowerCase();
    const hits = listEntries()
      .filter((e) => (e.title + " " + e.body).toLowerCase().includes(q))
      .map(({ slug, title, stratum, matriarchyStatus }) => ({ slug, title, stratum, matriarchyStatus }));
    return { content: [{ type: "text", text: JSON.stringify(hits, null, 2) }] };
  }
);

server.registerTool(
  "governance_list",
  {
    description: "List the governance documents of this Hearth instance (charter, rubric, memory contract, plans).",
    inputSchema: {},
  },
  async () => {
    const docs = fs.existsSync(GOVERNANCE_ROOT)
      ? fs.readdirSync(GOVERNANCE_ROOT).filter((f) => f.endsWith(".md")).map((f) => f.replace(/\.md$/, ""))
      : [];
    return { content: [{ type: "text", text: JSON.stringify(docs, null, 2) }] };
  }
);

server.registerTool(
  "governance_get",
  {
    description: "Get a governance document by slug.",
    inputSchema: { slug: z.string() },
  },
  async ({ slug }) => {
    const safe = path.basename(slug).replace(/\.md$/, "");
    const file = path.join(GOVERNANCE_ROOT, `${safe}.md`);
    if (!fs.existsSync(file)) {
      return { content: [{ type: "text", text: `No governance doc "${safe}".` }], isError: true };
    }
    return { content: [{ type: "text", text: fs.readFileSync(file, "utf8") }] };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
