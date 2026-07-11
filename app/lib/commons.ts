import fs from "fs";
import path from "path";
import matter from "gray-matter";

// The commons is the git working tree. The app is a read view of it.
// UGC never lives here; this module has no database access by design.

const REPO_ROOT = path.join(process.cwd(), "..");
const KB_ROOT = path.join(REPO_ROOT, "commons", "kb");
const GOVERNANCE_ROOT = path.join(REPO_ROOT, "governance");

export const STRATA = [
  { n: 1, dir: "s1-theory", name: "Theory", tagline: "The why. Structural definitions and philosophy to reason from." },
  { n: 2, dir: "s2-bridges", name: "Bridges", tagline: "The how-it-generalizes. Frameworks that translate theory into modern practice." },
  { n: 3, dir: "s3-evidence", name: "Evidence", tagline: "The proof it's real. Societies and organizations that did or do this." },
  { n: 4, dir: "s4-patterns", name: "Patterns", tagline: "What a founder actually does. Distilled, buildable moves." },
] as const;

export type MatriarchyStatus =
  | "true-matriarchy"
  | "matrilineal"
  | "matrilocal"
  | "matrifocal"
  | "matriarchal-structure-modern"
  | "theory"
  | "contested";

export interface KbRelations {
  grounds: string[];
  "grounded-in": string[];
  proves: string[];
  "proven-by": string[];
  adapts: string[];
  "contrasts-with": string[];
  "tension-with": string[];
  supersedes: string[];
  refines: string[];
}

export interface KbEntry {
  title: string;
  slug: string;
  stratum: 1 | 2 | 3 | 4;
  status: MatriarchyStatus;
  fourLevelTags: string[];
  provenance: { producedBy: string; date: string; source: string };
  confidence: string;
  relations: KbRelations;
  body: string;
}

const REL_KEYS: (keyof KbRelations)[] = [
  "grounds", "grounded-in", "proves", "proven-by", "adapts",
  "contrasts-with", "tension-with", "supersedes", "refines",
];

function emptyRelations(): KbRelations {
  return {
    grounds: [], "grounded-in": [], proves: [], "proven-by": [], adapts: [],
    "contrasts-with": [], "tension-with": [], supersedes: [], refines: [],
  };
}

function parseEntry(filePath: string): KbEntry | null {
  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  if (!data.slug || !data.stratum || !data["matriarchy-status"]) return null;
  const relations = emptyRelations();
  const rel = (data.relations ?? {}) as Record<string, unknown>;
  for (const key of REL_KEYS) {
    const v = rel[key];
    if (Array.isArray(v)) relations[key] = v.map(String);
  }
  const prov = (data.provenance ?? {}) as Record<string, string>;
  return {
    title: String(data.title ?? data.slug),
    slug: String(data.slug),
    stratum: Number(data.stratum) as KbEntry["stratum"],
    status: String(data["matriarchy-status"]) as MatriarchyStatus,
    fourLevelTags: Array.isArray(data["four-level-tags"]) ? data["four-level-tags"].map(String) : [],
    provenance: {
      producedBy: String(prov["produced-by"] ?? "unknown"),
      date: String(prov["date"] ?? ""),
      source: String(prov["source"] ?? ""),
    },
    confidence: String(data.confidence ?? ""),
    relations,
    body: content,
  };
}

let cache: KbEntry[] | null = null;

export function getAllEntries(): KbEntry[] {
  if (cache) return cache;
  const entries: KbEntry[] = [];
  for (const s of STRATA) {
    const dir = path.join(KB_ROOT, s.dir);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith(".md") || f === "README.md") continue;
      const entry = parseEntry(path.join(dir, f));
      if (entry) entries.push(entry);
    }
  }
  entries.sort((a, b) => a.stratum - b.stratum || a.title.localeCompare(b.title));
  cache = entries;
  return entries;
}

export function getEntry(slug: string): KbEntry | undefined {
  return getAllEntries().find((e) => e.slug === slug);
}

export function getEntriesByStratum(n: number): KbEntry[] {
  return getAllEntries().filter((e) => e.stratum === n);
}

/** Inbound links: entries whose relations point at this slug. */
export function getInboundRelations(slug: string): { from: KbEntry; kind: string }[] {
  const inbound: { from: KbEntry; kind: string }[] = [];
  for (const e of getAllEntries()) {
    for (const key of REL_KEYS) {
      if (e.relations[key].includes(slug)) inbound.push({ from: e, kind: key });
    }
  }
  return inbound;
}

export interface GovernanceDoc {
  slug: string;
  title: string;
  body: string;
}

const GOV_TITLES: Record<string, string> = {
  "matriarchy-hearth-charter-v0_1": "Contribution and Governance Charter",
  "matriarchy-hearth-agents-and-structure-v0_1": "Agents, Structure and Commons Model",
  "matriarchy-hearth-guardian-rubric-v0_2": "Guardian Rubric v0.2",
  "matriarchy-hearth-librarian-memory-contract-v0_1": "Librarian Memory Contract",
  "matriarchy-hearth-researcher-kb-structure-v0_1": "Researcher KB Structure",
  "INFRASTRUCTURE-PLAN-v0_3": "Infrastructure Plan v0.3",
};

export function getGovernanceDocs(): GovernanceDoc[] {
  if (!fs.existsSync(GOVERNANCE_ROOT)) return [];
  return fs
    .readdirSync(GOVERNANCE_ROOT)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const slug = f.replace(/\.md$/, "");
      const body = fs.readFileSync(path.join(GOVERNANCE_ROOT, f), "utf8");
      const heading = body.match(/^#\s+(.+)$/m);
      return { slug, title: GOV_TITLES[slug] ?? heading?.[1] ?? slug, body };
    })
    .sort((a, b) => a.title.localeCompare(b.title));
}

export function getGovernanceDoc(slug: string): GovernanceDoc | undefined {
  return getGovernanceDocs().find((d) => d.slug === slug);
}

export const STATUS_LABELS: Record<MatriarchyStatus, string> = {
  "true-matriarchy": "True matriarchy",
  matrilineal: "Matrilineal",
  matrilocal: "Matrilocal",
  matrifocal: "Matrifocal",
  "matriarchal-structure-modern": "Matriarchal structure (modern)",
  theory: "Theory",
  contested: "Contested",
};
