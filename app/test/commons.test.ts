import { describe, it, expect } from "vitest";
import {
  getAllEntries,
  getEntry,
  getEntriesByStratum,
  getInboundRelations,
  getGovernanceDocs,
} from "@/lib/commons";

const VALID_STATUSES = [
  "true-matriarchy",
  "matrilineal",
  "matrilocal",
  "matrifocal",
  "matriarchal-structure-modern",
  "theory",
  "contested",
];

describe("the commons knowledge base", () => {
  it("holds the full seed set", () => {
    const entries = getAllEntries();
    expect(entries.length).toBeGreaterThanOrEqual(23);
  });

  it("every entry carries the required classification (inadmissible otherwise)", () => {
    for (const e of getAllEntries()) {
      expect(e.slug, `${e.slug} slug`).toBeTruthy();
      expect([1, 2, 3, 4], `${e.slug} stratum`).toContain(e.stratum);
      expect(VALID_STATUSES, `${e.slug} status`).toContain(e.status);
      expect(e.provenance.producedBy, `${e.slug} provenance`).not.toBe("unknown");
      expect(e.confidence, `${e.slug} confidence`).toBeTruthy();
    }
  });

  it("every relation resolves to a real entry (no warehouse orphan links)", () => {
    const slugs = new Set(getAllEntries().map((e) => e.slug));
    for (const e of getAllEntries()) {
      for (const [kind, targets] of Object.entries(e.relations)) {
        for (const t of targets) {
          expect(slugs.has(t), `${e.slug} -> ${kind} -> ${t}`).toBe(true);
        }
      }
    }
  });

  it("every entry connects to at least one other entry", () => {
    for (const e of getAllEntries()) {
      const outbound = Object.values(e.relations).flat().length;
      const inbound = getInboundRelations(e.slug).length;
      expect(outbound + inbound, `${e.slug} is a warehouse entry`).toBeGreaterThan(0);
    }
  });

  it("holds the anti-romanticization guardrail on the seed societies", () => {
    // Matrilineal societies are labeled as such, never presented up.
    for (const slug of ["minangkabau", "khasi", "haudenosaunee", "bribri"]) {
      expect(getEntry(slug)?.status, slug).toBe("matrilineal");
    }
    // Genuine scholarly disagreement is recorded, not resolved by fiat.
    expect(getEntry("mosuo")?.status).toBe("contested");
    // Nothing in the seed claims the strictest category.
    expect(getAllEntries().every((e) => e.status !== "true-matriarchy")).toBe(true);
  });

  it("patterns (stratum 4) each ground in theory and carry evidence", () => {
    for (const p of getEntriesByStratum(4)) {
      expect(p.relations["grounded-in"].length, `${p.slug} grounding`).toBeGreaterThan(0);
      expect(p.relations["proven-by"].length, `${p.slug} evidence`).toBeGreaterThan(0);
    }
  });

  it("the Hearth is its own first case study, honestly classified", () => {
    const self = getEntry("matriarchy-hearth-itself");
    expect(self?.status).toBe("matriarchal-structure-modern");
    expect(self?.stratum).toBe(3);
  });

  it("serves the governance documents", () => {
    const docs = getGovernanceDocs();
    const slugs = docs.map((d) => d.slug);
    expect(slugs).toContain("matriarchy-hearth-charter-v0_1");
    expect(slugs).toContain("INFRASTRUCTURE-PLAN-v0_3");
    expect(docs.length).toBeGreaterThanOrEqual(6);
  });
});
