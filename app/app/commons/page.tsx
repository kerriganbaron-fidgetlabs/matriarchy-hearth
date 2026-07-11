import Link from "next/link";
import type { Metadata } from "next";
import { STRATA, getEntriesByStratum, STATUS_LABELS } from "@/lib/commons";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "The Commons",
  description:
    "The shared knowledge base: matriarchal theory, bridging frameworks, living evidence, and applied business patterns.",
};

// Patterns first: it is the stratum founders actually use.
const DISPLAY_ORDER = [4, 3, 2, 1];

export default function CommonsPage() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold">The Commons</h1>
      <p className="mt-4 text-muted leading-relaxed">
        Everything here is plain text in a public repository. Fork it, read it, carry
        it away. Every entry is classified honestly: a matrilineal society is labeled
        matrilineal, never dressed up as matriarchy. Depth comes from connection. Each
        pattern carries its theory and its evidence with it.
      </p>

      {DISPLAY_ORDER.map((n) => {
        const stratum = STRATA.find((s) => s.n === n)!;
        const entries = getEntriesByStratum(n);
        return (
          <section key={n} aria-labelledby={`stratum-${n}`} className="mt-10">
            <h2 id={`stratum-${n}`} className="text-xl font-bold">
              {stratum.name}
            </h2>
            <p className="text-muted mt-1">{stratum.tagline}</p>
            <ul className="mt-4 grid gap-3">
              {entries.map((e) => (
                <li key={e.slug}>
                  <Link
                    href={`/commons/k/${e.slug}`}
                    className="block rounded-lg border border-line bg-surface p-4 hover:border-ember"
                  >
                    <span className="font-medium">{e.title}</span>
                    <span className="block mt-1 text-sm text-muted">
                      {STATUS_LABELS[e.status]}
                      {e.fourLevelTags.length > 0 && <> · {e.fourLevelTags.join(", ")}</>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
