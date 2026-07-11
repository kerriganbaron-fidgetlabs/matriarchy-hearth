import type { MetadataRoute } from "next";
import { getAllEntries, getGovernanceDocs } from "@/lib/commons";

const BASE = "https://matriarchy-hearth.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = ["", "/commons", "/governance", "/showcase", "/community", "/community/guidelines"].map(
    (p) => ({ url: `${BASE}${p}`, changeFrequency: "weekly" as const })
  );
  const entries = getAllEntries().map((e) => ({
    url: `${BASE}/commons/k/${e.slug}`,
    changeFrequency: "monthly" as const,
  }));
  const docs = getGovernanceDocs().map((d) => ({
    url: `${BASE}/governance/${d.slug}`,
    changeFrequency: "monthly" as const,
  }));
  return [...staticPages, ...entries, ...docs];
}
